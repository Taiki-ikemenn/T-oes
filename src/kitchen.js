/* ===================== オーダー受付（厨房） ===================== */
const KV = {tab:'new', orders:[], tables:[], seen:null, info:null, done:{}};
function startKitchen(store){
  Object.assign(KV, {orders:[], tables:[], seen:null});
  if (!dbInit()){ kitDraw(); return; }
  dbWatchStore(store, d => { KV.info = d; kitDraw(); });
  dbWatchOrdersDay(store, l => {
    const fresh = KV.seen ? l.filter(o => !KV.seen.has(o.id) && o.status === 'new') : [];
    KV.seen = new Set(l.map(o => o.id)); KV.orders = l; kitDraw();
    if (fresh.length){ SFX.order(); say(fresh.map(o => `テーブル${+o.table}番、ご注文です`).join('。')); }
  });
  dbWatchTables(store, l => { const before = KV.tables; KV.tables = l; l.forEach(t => { const b = before.find(x => x.id === t.id); if (t.call && (!b || !b.call || b.call.at !== t.call.at) && before.length){ SFX.bell(); say(`テーブル${+t.id}番で、お呼びです`); } }); kitDraw(); });
  kitDraw();
}
const KTABS = [['new', '新しい注文', 'bell'], ['cooking', '調理中', 'flame'], ['done', 'できあがり', 'tray'], ['all', 'すべて', 'list']];
const elapsed = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'たった今' : m + '分前'; };
function kitDraw(){
  if (ROUTE.page !== 'k') return;
  const cnt = k => KV.orders.filter(o => o.status === k).length;
  const list = KV.orders.filter(o => KV.tab === 'all' ? true : o.status === KV.tab).slice().sort((a, b) => KV.tab === 'all' ? b.at - a.at : a.at - b.at);
  const calls = KV.tables.filter(t => t.call), bills = KV.tables.filter(t => t.bill && !t.bill.paid);
  const next = {new:['cooking', '調理を開始', 'flame'], cooking:['done', 'できあがり', 'tray'], done:['served', 'お届けしました', 'check']};
  $('#app').innerHTML = `<div class="kit"><header class="khead">${IC.chef()}<b>オーダー受付</b><small>${esc((KV.info && KV.info.name) || '')}</small><span class="kclock" id="kclock">${hhmm(Date.now())}</span><span class="netinfo">${netDot()}</span><a class="hbtn" href="#/l/${encodeURIComponent(ROUTE.store)}">${IC.table()}注文一覧</a><a class="hbtn" href="#/">${IC.home()}</a></header>
    ${calls.length || bills.length ? `<div class="kalert">${calls.map(t => `<div class="kcall">${IC.bell()}<b>テーブル ${esc(t.id)}</b><span>お呼びです（${elapsed(t.call.at)}）</span><button data-kcallok="${t.id}">${IC.check()}対応しました</button></div>`).join('')}${bills.map(t => `<div class="kbill">${IC.yen()}<b>テーブル ${esc(t.id)}</b><span>お会計待ち ${yen(t.bill.total)}（番号 ${esc(t.bill.code)}）</span></div>`).join('')}</div>` : ''}
    <nav class="ktabs">${KTABS.map(([k, n, ic]) => `<button class="${KV.tab === k ? 'on' : ''}" data-ktab="${k}">${IC[ic]()}<span>${n}</span>${k !== 'all' && cnt(k) ? `<i>${cnt(k)}</i>` : ''}</button>`).join('')}</nav>
    <main class="kgrid">${list.length ? list.map(o => `<div class="kt ${o.status}"><div class="kth"><b>${esc(o.table)}</b><div><small>テーブル</small><span>${hhmm(o.at)}　${elapsed(o.at)}</span></div><em class="st ${o.status}">${IC[ST_IC[o.status]]()}${ST_NAME[o.status]}</em></div>
      <div class="ktb">${o.items.map((l, i) => { const k = o.id + i; return `<button class="kl ${KV.done[k] ? 'ck' : ''}" data-kck="${k}"><em>${l.q}</em><span>${esc(l.name)}${(l.opts || []).length ? `<small>${esc(l.opts.map(x => x.n).join('・'))}</small>` : ''}</span></button>`; }).join('')}</div>
      <div class="ktf"><small>${o.from === 'mobile' ? IC.phone() + 'スマートフォン' : IC.tablet() + 'タブレット'}</small>${next[o.status] ? `<button class="btn ${o.status}" data-kgo="${o.id}:${next[o.status][0]}">${IC[next[o.status][2]]()}${next[o.status][1]}</button>` : ''}${o.status !== 'cancel' && o.status !== 'served' ? `<button class="kcan" data-kcan="${o.id}">${IC.ban()}</button>` : ''}</div></div>`).join('') : `<p class="none big">${IC.chef('big')}<span>${KV.tab === 'new' ? '新しい注文はありません' : '注文はありません'}</span></p>`}</main></div>`;
}
setInterval(() => { if (ROUTE.page === 'k'){ const c = $('#kclock'); if (c) c.textContent = hhmm(Date.now()); } }, 20000);
setInterval(() => { if (ROUTE.page === 'k' && !$('#ov').classList.contains('on')) kitDraw(); }, 60000);
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'k') return;
  const t = e.target;
  const tb = t.closest('[data-ktab]'); if (tb){ SFX.tap(); KV.tab = tb.dataset.ktab; kitDraw(); return; }
  const g = t.closest('[data-kgo]'); if (g){ const [id, st] = g.dataset.kgo.split(':'); SFX.ok(); dbSetOrder(ROUTE.store, id, {status:st, [st + 'At']:Date.now()}); return; }
  const ck = t.closest('[data-kck]'); if (ck){ SFX.tap(); KV.done[ck.dataset.kck] = !KV.done[ck.dataset.kck]; ck.classList.toggle('ck'); return; }
  const cn = t.closest('[data-kcan]'); if (cn){ if (await ask('この注文を取り消しますか？', '取り消す', 'もどる')) dbSetOrder(ROUTE.store, cn.dataset.kcan, {status:'cancel'}); return; }
  const co = t.closest('[data-kcallok]'); if (co){ SFX.ok(); dbSetTable(ROUTE.store, co.dataset.kcallok, {call:null}); }
});
