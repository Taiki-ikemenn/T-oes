/* ===================== 注文一覧（テーブルの状況・本日の注文） ===================== */
const LV = {tab:'tables', sel:'', orders:[], tables:[], info:null};
function startList(store){
  Object.assign(LV, {orders:[], tables:[]});
  if (!dbInit()){ listDraw(); return; }
  dbWatchStore(store, d => { LV.info = d; listDraw(); });
  dbWatchOrdersDay(store, l => { LV.orders = l; listDraw(); });
  dbWatchTables(store, l => { LV.tables = l; listDraw(); });
  listDraw();
}
function tState(t){
  if (!t) return ['free', '空席'];
  if (t.bill && !t.bill.paid) return ['bill', 'お会計待ち'];
  if (t.call) return ['call', '呼び出し中'];
  if (t.session) return ['use', 'ご利用中'];
  return ['free', '空席'];
}
function listDraw(){
  if (ROUTE.page !== 'l') return;
  const n = Math.max(1, Math.min(99, (LV.info && LV.info.tables) || DEF_STORE.tables)), ids = Array.from({length:n}, (_, i) => tno(i + 1));
  LV.tables.forEach(t => { if (!ids.includes(t.id)) ids.push(t.id); });
  const tdoc = id => LV.tables.find(t => t.id === id), tOrders = id => { const t = tdoc(id); return t && t.session ? LV.orders.filter(o => o.table === id && o.session === t.session) : []; };
  const sum = l => l.filter(o => o.status !== 'cancel').reduce((s, o) => s + o.total, 0);
  const day = LV.orders.filter(o => o.status !== 'cancel');
  let body;
  if (LV.tab === 'tables'){
    const sel = LV.sel && tdoc(LV.sel) !== undefined || LV.sel ? LV.sel : '';
    const st = sel ? tState(tdoc(sel)) : null, so = sel ? tOrders(sel) : [];
    body = `<div class="lwrap"><div class="ltables">${ids.map(id => { const [k, nm] = tState(tdoc(id)), l = tOrders(id); return `<button class="ltile ${k} ${LV.sel === id ? 'sel' : ''}" data-lsel="${id}"><b>${esc(id)}</b><em>${IC[{free:'table', use:'fork', call:'bell', bill:'yen'}[k]]()}${nm}</em>${l.length ? `<span>${l.length}件　${yen(sum(l))}</span>` : '<span>　</span>'}</button>`; }).join('')}</div>
      <div class="ldet">${sel ? `<div class="ldh"><b>テーブル ${esc(sel)}</b><em class="ls ${st[0]}">${st[1]}</em></div>
        ${(() => { const t = tdoc(sel) || {}; return `${t.call ? `<div class="kcall">${IC.bell()}<span>お呼びです（${elapsed(t.call.at)}）</span><button data-lcall>${IC.check()}対応しました</button></div>` : ''}${t.bill && !t.bill.paid ? `<div class="kbill">${IC.yen()}<span>お会計待ち　番号 <b>${esc(t.bill.code)}</b>　${yen(t.bill.total)}</span></div>` : ''}`; })()}
        ${so.length ? so.slice().reverse().map(o => `<div class="lo ${o.status}"><div class="loh"><span>${hhmm(o.at)}</span><em class="st ${o.status}">${IC[ST_IC[o.status]]()}${ST_NAME[o.status]}</em><b>${yen(o.total)}</b>${o.status !== 'cancel' ? `<button class="kcan" data-lcan="${o.id}">${IC.ban()}取消</button>` : ''}</div>${o.items.map(l => `<div class="hl"><span>${esc(l.name)}${(l.opts || []).length ? `<small>${esc(optLine(l))}</small>` : ''}</span><em>×${l.q}</em><b>${yen(l.unit * l.q)}</b></div>`).join('')}</div>`).join('') : '<p class="none">ご注文はありません</p>'}
        <div class="htot"><span>合計</span><b>${yen(sum(so))}</b></div>
        <div class="lbtns">${(tdoc(sel) || {}).bill && !(tdoc(sel) || {}).bill.paid ? `<button class="btn pay" data-lpaid>${IC.check()}お会計済みにする</button>` : ''}<button class="btn gray" data-lreset>${IC.refresh()}テーブルを片付ける</button></div>` : `<p class="none big">${IC.table('big')}<span>テーブルを選択してください</span></p>`}</div></div>`;
  } else {
    const items = {}; day.forEach(o => o.items.forEach(l => { items[l.name] = (items[l.name] || 0) + l.q; }));
    body = `<div class="lday"><div class="lsum"><div><small>本日の注文</small><b>${day.length}件</b></div><div><small>売上（注文の合計）</small><b>${yen(sum(day))}</b></div><div><small>お会計済み</small><b>${LV.tables.filter(t => t.bill && t.bill.paid && dayKey(t.bill.paidAt) === dayKey()).length}組</b></div></div>
      <div class="lgrid"><div class="lcard"><h3>${IC.list()}本日の注文</h3>${LV.orders.slice().reverse().map(o => `<div class="lrow ${o.status}"><span>${hhmm(o.at)}</span><b>テーブル ${esc(o.table)}</b><small>${esc(o.items.map(l => l.name + '×' + l.q).join('、'))}</small><em class="st ${o.status}">${ST_NAME[o.status]}</em><b>${yen(o.total)}</b></div>`).join('') || '<p class="none">まだありません</p>'}</div>
      <div class="lcard"><h3>${IC.crown()}よく出ている料理</h3>${Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([nm, q], i) => `<div class="lrank"><em>${i + 1}</em><span>${esc(nm)}</span><b>${q}</b></div>`).join('') || '<p class="none">まだありません</p>'}</div></div></div>`;
  }
  $('#app').innerHTML = `<div class="lst"><header class="khead">${IC.table()}<b>注文一覧</b><small>${esc((LV.info && LV.info.name) || '')}</small><span class="netinfo">${netDot()}</span><a class="hbtn" href="#/k/${encodeURIComponent(ROUTE.store)}">${IC.chef()}オーダー受付</a><a class="hbtn" href="#/">${IC.home()}</a></header>
    <nav class="ktabs"><button class="${LV.tab === 'tables' ? 'on' : ''}" data-ltab="tables">${IC.table()}<span>テーブル</span></button><button class="${LV.tab === 'day' ? 'on' : ''}" data-ltab="day">${IC.chart()}<span>本日の注文</span></button></nav>${body}</div>`;
}
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'l') return;
  const t = e.target, st = ROUTE.store;
  const tb = t.closest('[data-ltab]'); if (tb){ SFX.tap(); LV.tab = tb.dataset.ltab; listDraw(); return; }
  const s = t.closest('[data-lsel]'); if (s){ SFX.tap(); LV.sel = s.dataset.lsel; listDraw(); return; }
  if (t.closest('[data-lcall]')){ SFX.ok(); dbSetTable(st, LV.sel, {call:null}); return; }
  const c = t.closest('[data-lcan]'); if (c){ if (await ask('この注文を取り消しますか？', '取り消す', 'もどる')) dbSetOrder(st, c.dataset.lcan, {status:'cancel'}); return; }
  if (t.closest('[data-lpaid]')){ const td = LV.tables.find(x => x.id === LV.sel); if (!td || !td.bill) return; if (await ask('お会計済みにしますか？', 'お会計済みにする', 'もどる', 'レジでお支払いが終わっている場合に使います')){ busPub('st/bill-' + td.bill.code, Object.assign({}, td.bill.data, {paid:true, kind:'手動'}), true); dbSetTable(st, LV.sel, {bill:Object.assign({}, td.bill, {paid:true, paidAt:Date.now()}), session:'', call:null, lastPaid:Date.now()}); } return; }
  if (t.closest('[data-lreset]')){ if (await ask(`テーブル ${LV.sel} を片付けて、空席にしますか？`, '空席にする', 'もどる', 'ご注文の履歴は「本日の注文」に残ります')){ const td = LV.tables.find(x => x.id === LV.sel); if (td && td.bill && !td.bill.paid) busPub('st/bill-' + td.bill.code, Object.assign({}, td.bill.data, {canceled:true}), true); dbSetTable(st, LV.sel, {session:'', call:null, bill:null}); } }
});
