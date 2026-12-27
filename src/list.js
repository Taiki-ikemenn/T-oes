/* ===================== 注文一覧（テーブルの状況・順番待ち・本日の注文・アンケート） ===================== */
const LV = {tab:'tables', sel:'', orders:[], tables:[], waits:[], surveys:[], info:null};
function startList(store){
  Object.assign(LV, {orders:[], tables:[], waits:[], surveys:[]});
  if (!dbInit()){ listDraw(); return; }
  dbWatchStore(store, d => { LV.info = d; listDraw(); });
  dbWatchOrdersDay(store, l => { LV.orders = l; listDraw(); });
  dbWatchTables(store, l => { LV.tables = l; listDraw(); });
  dbWatch(sref(store).collection('waits').where('day', '==', dayKey()), l => { LV.waits = l.sort((a, b) => a.no - b.no); listDraw(); }, true);
  dbWatch(sref(store).collection('surveys'), l => { LV.surveys = l.sort((a, b) => b.at - a.at); listDraw(); }, true);
  listDraw();
}
function tState(t){
  if (!t) return ['free', '空席'];
  if (t.bill && !t.bill.paid) return ['bill', 'お会計待ち'];
  if (t.call) return ['call', '呼び出し中'];
  if (t.session) return ['use', 'ご利用中'];
  return ['free', '空席'];
}
const lIds = () => { const n = Math.max(1, Math.min(99, (LV.info && LV.info.tables) || DEF_STORE.tables)), ids = Array.from({length:n}, (_, i) => tno(i + 1)); LV.tables.forEach(t => { if (!ids.includes(t.id)) ids.push(t.id); }); return ids; };
const lTdoc = id => LV.tables.find(t => t.id === id);
const lOrders = id => { const t = lTdoc(id); return t && t.session ? LV.orders.filter(o => o.table === id && o.session === t.session) : []; };
const lSum = l => l.filter(o => o.status !== 'cancel').reduce((s, o) => s + o.total, 0);
const pplText = t => t && t.people ? `大人${t.people.a || 0}名${t.people.c ? `・子${t.people.c}名` : ''}` : '';
function listDraw(){
  if (ROUTE.page !== 'l') return;
  const ids = lIds(), day = LV.orders.filter(o => o.status !== 'cancel');
  const waitN = LV.waits.filter(w => w.st === 'wait' || w.st === 'call').length;
  let body;
  if (LV.tab === 'tables'){
    const sel = LV.sel, td = sel ? lTdoc(sel) || {} : null, st = sel ? tState(lTdoc(sel)) : null, so = sel ? lOrders(sel) : [];
    body = `<div class="lwrap"><div class="ltables">${ids.map(id => { const t = lTdoc(id), [k, nm] = tState(t), l = lOrders(id); return `<button class="ltile ${k} ${LV.sel === id ? 'sel' : ''}" data-lsel="${id}"><b>${esc(id)}</b><em>${IC[{free:'table', use:'fork', call:'bell', bill:'yen'}[k]]()}${nm}</em>${t && t.session ? `<small>${pplText(t)}　${t.start ? elapsed(t.start).replace('前', '') : ''}</small>` : ''}${l.length ? `<span>${l.filter(o => o.kind !== 'plan').length}件　${yen(lSum(l))}</span>` : '<span>　</span>'}${t && t.plan && t.plan.end > Date.now() ? `<i class="lplan">${IC.clock()}残り${Math.ceil((t.plan.end - Date.now()) / 60000)}分</i>` : ''}</button>`; }).join('')}</div>
      <div class="ldet">${sel ? `<div class="ldh"><b>テーブル ${esc(sel)}</b><em class="ls ${st[0]}">${st[1]}</em><small>${pplText(td)}</small></div>
        ${td.call ? `<div class="kcall">${IC.bell()}<span>${esc(td.call.why || 'お呼びです')}（${elapsed(td.call.at)}）</span><button data-lcall>${IC.check()}対応しました</button></div>` : ''}${td.bill && !td.bill.paid ? `<div class="kbill">${IC.yen()}<span>お会計待ち　番号 <b>${esc(td.bill.code)}</b>　${yen(td.bill.total)}</span></div>` : ''}
        ${(td.coupons || []).length && td.session ? `<div class="lcpn">${IC.ticket()}クーポン：${td.coupons.map(c => esc(c.name)).join('、')}</div>` : ''}
        ${so.length ? so.slice().reverse().map(o => `<div class="lo ${o.status}"><div class="loh"><span>${hhmm(o.at)}</span><em class="st ${o.status}">${o.kind === 'plan' ? IC.clock() + 'プラン' : IC[ST_IC[o.status]]() + ST_NAME[o.status]}</em><b>${yen(o.total)}</b>${o.status !== 'cancel' ? `<button class="kcan" data-lcan="${o.id}">${IC.ban()}取消</button>` : ''}</div>${o.items.map(l => `<div class="hl"><span>${esc(l.name)}${(l.opts || []).length ? `<small>${esc(optLine(l))}</small>` : ''}</span><em>×${l.q}</em><b>${yen(l.unit * l.q)}</b></div>`).join('')}</div>`).join('') : '<p class="none">ご注文はありません</p>'}
        <div class="htot"><span>合計</span><b>${yen(lSum(so))}</b></div>
        <div class="lbtns">${td.session && !(td.bill && !td.bill.paid) ? `<button class="btn gray" data-lmove>${IC.next()}テーブル移動</button><button class="btn gray" data-lmerge>${IC.plus()}合算</button>` : ''}${td.bill && !td.bill.paid ? `<button class="btn pay" data-lpaid>${IC.check()}お会計済みにする</button>` : ''}<button class="btn gray" data-lreset>${IC.refresh()}テーブルを片付ける</button></div>` : `<p class="none big">${IC.table('big')}<span>テーブルを選択してください</span></p>`}</div></div>`;
  } else if (LV.tab === 'wait'){
    const act = LV.waits.filter(w => w.st === 'wait' || w.st === 'call'), done = LV.waits.filter(w => w.st === 'seat' || w.st === 'cancel').slice(-10).reverse();
    body = `<div class="lday"><div class="lsum"><div><small>お待ちの組数</small><b>${act.length}組</b></div><div><small>お待ちの人数</small><b>${act.reduce((s, w) => s + w.a + w.c, 0)}名</b></div><div><small>空席</small><b>${ids.filter(id => tState(lTdoc(id))[0] === 'free').length}卓</b></div></div>
      <div class="lcard"><h3>${IC.people()}順番待ち</h3>${act.length ? act.map(w => `<div class="wrow ${w.st}"><b>${w.no}</b><span>大人${w.a}名${w.c ? `・子${w.c}名` : ''}</span><small>${hhmm(w.at)}受付　${elapsed(w.at)}</small>${w.st === 'call' ? `<em class="st done">${IC.bell()}呼び出し中</em>` : ''}<button class="btn gray sm" data-wcall="${w.id}">${IC.bell()}呼び出す</button><button class="btn main sm" data-wseat="${w.id}">${IC.table()}席へ案内</button><button class="kcan" data-wcan="${w.id}">${IC.ban()}</button></div>`).join('') : '<p class="none">お待ちのお客さまはいません</p>'}
      ${done.length ? `<h3>${IC.clock()}ご案内済み</h3>${done.map(w => `<div class="wrow done"><b>${w.no}</b><span>大人${w.a}名${w.c ? `・子${w.c}名` : ''}</span><small>${w.st === 'seat' ? `テーブル ${esc(w.table)} にご案内` : '取消'}</small></div>`).join('')}` : ''}</div>
      <p class="ahelp">入口の受付機：<a href="#/w/${esc(ROUTE.store)}">受付機の画面を開く</a></p></div>`;
  } else if (LV.tab === 'survey'){
    const n = LV.surveys.length, avg = k => n ? (LV.surveys.reduce((s, x) => s + ((x.ans || {})[k] || 0), 0) / n).toFixed(1) : '-';
    body = `<div class="lday"><div class="lsum">${SURVEY.map(([k, q]) => `<div><small>${q.replace('？', '')}</small><b>${IC.star()}${avg(k)}</b></div>`).join('')}</div>
      <div class="lcard"><h3>${IC.list()}アンケートの回答（${n}件）</h3>${LV.surveys.slice(0, 50).map(x => `<div class="lrow"><span>${hhmm(x.at)}</span><b>テーブル ${esc(x.table)}</b><small>${SURVEY.map(([k]) => '★'.repeat((x.ans || {})[k] || 0)).join('　')}</small><em></em><b></b></div>`).join('') || '<p class="none">まだありません</p>'}</div></div>`;
  } else {
    const items = {}; day.filter(o => o.kind !== 'plan').forEach(o => o.items.forEach(l => { items[l.name] = (items[l.name] || 0) + l.q; }));
    body = `<div class="lday"><div class="lsum"><div><small>本日の注文</small><b>${day.filter(o => o.kind !== 'plan').length}件</b></div><div><small>売上（注文の合計）</small><b>${yen(lSum(day))}</b></div><div><small>お会計済み</small><b>${LV.tables.filter(t => t.bill && t.bill.paid && dayKey(t.bill.paidAt) === dayKey()).length}組</b></div></div>
      <div class="lgrid"><div class="lcard"><h3>${IC.list()}本日の注文</h3>${LV.orders.slice().reverse().map(o => `<div class="lrow ${o.status}"><span>${hhmm(o.at)}</span><b>テーブル ${esc(o.table)}</b><small>${esc(o.items.map(l => l.name + '×' + l.q).join('、'))}</small><em class="st ${o.status}">${o.kind === 'plan' ? 'プラン' : ST_NAME[o.status]}</em><b>${yen(o.total)}</b></div>`).join('') || '<p class="none">まだありません</p>'}</div>
      <div class="lcard"><h3>${IC.crown()}よく出ている料理</h3>${Object.entries(items).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([nm, q], i) => `<div class="lrank"><em>${i + 1}</em><span>${esc(nm)}</span><b>${q}</b></div>`).join('') || '<p class="none">まだありません</p>'}</div></div></div>`;
  }
  const lo = LV.info && LV.info.loNow;
  $('#app').innerHTML = `<div class="lst"><header class="khead">${IC.table()}<b>注文一覧</b><small>${esc((LV.info && LV.info.name) || '')}</small><span class="netinfo">${netDot()}</span><button class="hbtn ${lo ? 'red' : ''}" data-llo>${IC.clock()}${lo ? 'ラストオーダー中（解除）' : 'ラストオーダーにする'}</button><a class="hbtn" href="#/k/${encodeURIComponent(ROUTE.store)}">${IC.chef()}オーダー受付</a><a class="hbtn" href="#/">${IC.home()}</a></header>
    <nav class="ktabs"><button class="${LV.tab === 'tables' ? 'on' : ''}" data-ltab="tables">${IC.table()}<span>テーブル</span></button><button class="${LV.tab === 'wait' ? 'on' : ''}" data-ltab="wait">${IC.people()}<span>順番待ち</span>${waitN ? `<i>${waitN}</i>` : ''}</button><button class="${LV.tab === 'day' ? 'on' : ''}" data-ltab="day">${IC.chart()}<span>本日の注文</span></button><button class="${LV.tab === 'survey' ? 'on' : ''}" data-ltab="survey">${IC.star()}<span>アンケート</span></button></nav>${body}</div>`;
}
function pickTable(title, filter){
  return new Promise(r => { const ids = lIds().filter(filter); dialog(`<h2>${IC.table()}${title}</h2>${ids.length ? `<div class="tpick">${ids.map(id => `<button data-d="${id}">${esc(id)}<small>${tState(lTdoc(id))[1]}</small></button>`).join('')}</div>` : '<p class="none">選べるテーブルがありません</p>'}<div class="btns"><button class="btn gray" data-d="x">やめる</button></div>`, d => { closeDlg(); r(d === 'x' ? '' : d); }); });
}
async function tableMove(from){
  const to = await pickTable(`テーブル ${from} の移動先`, id => id !== from && tState(lTdoc(id))[0] === 'free'); if (!to) return;
  const s = ROUTE.store, td = lTdoc(from); if (!td || !td.session) return;
  await dbSetTable(s, to, {session:td.session, start:td.start || Date.now(), people:td.people || null, plan:td.plan || null, coupons:td.coupons || [], call:null, bill:null});
  await Promise.all(LV.orders.filter(o => o.session === td.session).map(o => dbSetOrder(s, o.id, {table:to})));
  await dbSetTable(s, from, {session:'', call:null, bill:null, plan:null, coupons:[]});
  LV.sel = to; SFX.ok(); toast(`テーブル ${from} から ${to} へ移動しました`);
}
async function tableMerge(into){
  const fromId = await pickTable(`テーブル ${into} に合算するテーブル`, id => id !== into && lTdoc(id) && lTdoc(id).session && !(lTdoc(id).bill && !lTdoc(id).bill.paid)); if (!fromId) return;
  if (!(await ask(`テーブル ${fromId} のご注文を、テーブル ${into} にまとめますか？`, 'まとめる', 'もどる', 'お会計は、まとめた先のテーブルで行います'))) return;
  const s = ROUTE.store, a = lTdoc(into), b = lTdoc(fromId);
  await Promise.all(LV.orders.filter(o => o.session === b.session).map(o => dbSetOrder(s, o.id, {table:into, session:a.session})));
  const pa = a.people || {a:0, c:0}, pb = b.people || {a:0, c:0};
  await dbSetTable(s, into, {people:{a:(pa.a || 0) + (pb.a || 0), c:(pa.c || 0) + (pb.c || 0)}});
  await dbSetTable(s, fromId, {session:'', call:null, bill:null, plan:null, coupons:[]});
  SFX.ok(); toast(`テーブル ${fromId} をテーブル ${into} に合算しました`);
}
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'l') return;
  const t = e.target, st = ROUTE.store;
  const tb = t.closest('[data-ltab]'); if (tb){ SFX.tap(); LV.tab = tb.dataset.ltab; listDraw(); return; }
  const s = t.closest('[data-lsel]'); if (s){ SFX.tap(); LV.sel = s.dataset.lsel; listDraw(); return; }
  if (t.closest('[data-llo]')){ const on = !(LV.info && LV.info.loNow); if (await ask(on ? 'ラストオーダーにして、ご注文を締め切りますか？' : 'ラストオーダーを解除しますか？', on ? '締め切る' : '解除する', 'もどる')){ dbSaveStore(st, {loNow:on}); SFX.ok(); } return; }
  if (t.closest('[data-lcall]')){ SFX.ok(); dbSetTable(st, LV.sel, {call:null}); return; }
  if (t.closest('[data-lmove]')){ tableMove(LV.sel); return; }
  if (t.closest('[data-lmerge]')){ tableMerge(LV.sel); return; }
  const c = t.closest('[data-lcan]'); if (c){ if (await ask('この注文を取り消しますか？', '取り消す', 'もどる')) dbSetOrder(st, c.dataset.lcan, {status:'cancel'}); return; }
  if (t.closest('[data-lpaid]')){ const td = lTdoc(LV.sel); if (!td || !td.bill) return; if (await ask('お会計済みにしますか？', 'お会計済みにする', 'もどる', 'レジでお支払いが終わっている場合に使います')){ busPub('st/bill-' + td.bill.code, Object.assign({}, td.bill.data, {paid:true, kind:'手動'}), true); dbSetTable(st, LV.sel, {bill:Object.assign({}, td.bill, {paid:true, paidAt:Date.now()}), session:'', call:null, plan:null, coupons:[], lastPaid:Date.now()}); } return; }
  if (t.closest('[data-lreset]')){ if (await ask(`テーブル ${LV.sel} を片付けて、空席にしますか？`, '空席にする', 'もどる', 'ご注文の履歴は「本日の注文」に残ります')){ const td = lTdoc(LV.sel); if (td && td.bill && !td.bill.paid) busPub('st/bill-' + td.bill.code, Object.assign({}, td.bill.data, {canceled:true}), true); dbSetTable(st, LV.sel, {session:'', call:null, bill:null, plan:null, coupons:[]}); } return; }
  /* 順番待ち */
  const wc = t.closest('[data-wcall]'); if (wc){ const w = LV.waits.find(x => x.id === wc.dataset.wcall); if (!w) return; SFX.bell(); sref(st).collection('waits').doc(w.id).set({st:'call', callAt:Date.now()}, {merge:true}).catch(dbErr); return; }
  const ws = t.closest('[data-wseat]'); if (ws){ const w = LV.waits.find(x => x.id === ws.dataset.wseat); if (!w) return; const to = await pickTable(`${w.no}番のお客さまのテーブル`, id => tState(lTdoc(id))[0] === 'free'); if (!to) return;
    await dbSetTable(st, to, {session:uid(8), start:Date.now(), people:{a:w.a, c:w.c}, call:null, bill:null, plan:null, coupons:[]}); await sref(st).collection('waits').doc(w.id).set({st:'seat', table:to, seatAt:Date.now()}, {merge:true}).catch(dbErr); SFX.ok(); toast(`${w.no}番のお客さまを、テーブル ${to} にご案内しました`); return; }
  const wx = t.closest('[data-wcan]'); if (wx){ if (await ask('この受付を取り消しますか？', '取り消す', 'もどる')) sref(st).collection('waits').doc(wx.dataset.wcan).set({st:'cancel'}, {merge:true}).catch(dbErr); }
});
