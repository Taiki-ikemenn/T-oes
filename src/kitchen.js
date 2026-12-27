/* ===================== オーダー受付（厨房） ===================== */
const KV = {tab:'new', orders:[], tables:[], seen:null, info:null, st:LS.get('toes:station', 'all')};
const STATIONS = [['all', 'すべて', 'list'], ['f', '料理', 'chef'], ['d', 'ドリンク', 'cup']];
function startKitchen(store){
  Object.assign(KV, {orders:[], tables:[], seen:null});
  if (!dbInit()){ kitDraw(); return; }
  dbWatchStore(store, d => { KV.info = d; kitDraw(); });
  dbWatchOrdersDay(store, l => {
    l = l.filter(o => o.kind !== 'plan');
    const fresh = KV.seen ? l.filter(o => !KV.seen.has(o.id) && o.status === 'new' && kLines(o).length) : [];
    KV.seen = new Set(l.map(o => o.id)); KV.orders = l; kitDraw();
    if (fresh.length){ SFX.order(); say(fresh.map(o => `テーブル${+o.table}番、${KV.st === 'd' ? 'ドリンクの' : ''}ご注文です`).join('。')); }
  });
  dbWatchTables(store, l => { const before = KV.tables; KV.tables = l; l.forEach(t => { const b = before.find(x => x.id === t.id); if (t.call && (!b || !b.call || b.call.at !== t.call.at) && before.length){ SFX.bell(); say(`テーブル${+t.id}番で、お呼びです。${t.call.why || ''}`); } }); kitDraw(); });
  kitDraw();
}
/* この端末で受け持つ品目（料理・ドリンク） */
const kLines = o => o.items.map((l, i) => Object.assign({i}, l)).filter(l => KV.st === 'all' || (l.k || 'f') === KV.st);
function kStatus(o){
  if (o.status === 'cancel' || o.status === 'served') return o.status;
  const ls = kLines(o); if (!ls.length) return o.status;
  if (ls.every(l => l.sv)) return 'served';
  if (ls.every(l => l.done)) return 'done';
  return o.status === 'new' && !ls.some(l => l.done) ? 'new' : 'cooking';
}
const KTABS = [['new', '新しい注文', 'bell'], ['cooking', '調理中', 'flame'], ['done', 'できあがり', 'tray'], ['all', 'すべて', 'list']];
const elapsed = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'たった今' : m + '分前'; };
function kitDraw(){
  if (ROUTE.page !== 'k') return;
  const mine = KV.orders.filter(o => kLines(o).length);
  const cnt = k => mine.filter(o => kStatus(o) === k).length;
  const list = mine.filter(o => KV.tab === 'all' ? true : kStatus(o) === KV.tab).slice().sort((a, b) => KV.tab === 'all' ? b.at - a.at : a.at - b.at);
  const calls = KV.tables.filter(t => t.call), bills = KV.tables.filter(t => t.bill && !t.bill.paid);
  const ppl = id => { const t = KV.tables.find(x => x.id === id); return t && t.people ? `大人${t.people.a || 0}・子${t.people.c || 0}` : ''; };
  $('#app').innerHTML = `<div class="kit"><header class="khead">${IC.chef()}<b>オーダー受付</b><small>${esc((KV.info && KV.info.name) || '')}</small><div class="kst">${STATIONS.map(([k, n, ic]) => `<button class="${KV.st === k ? 'on' : ''}" data-kst="${k}">${IC[ic]()}${n}</button>`).join('')}</div><span class="kclock" id="kclock">${hhmm(Date.now())}</span><span class="netinfo">${netDot()}</span><a class="hbtn" href="#/l/${encodeURIComponent(ROUTE.store)}">${IC.table()}注文一覧</a><a class="hbtn" href="#/">${IC.home()}</a></header>
    ${calls.length || bills.length ? `<div class="kalert">${calls.map(t => `<div class="kcall">${IC.bell()}<b>テーブル ${esc(t.id)}</b><span>${esc(t.call.why || 'お呼びです')}（${elapsed(t.call.at)}）</span><button data-kcallok="${t.id}">${IC.check()}対応しました</button></div>`).join('')}${bills.map(t => `<div class="kbill">${IC.yen()}<b>テーブル ${esc(t.id)}</b><span>お会計待ち ${yen(t.bill.total)}（番号 ${esc(t.bill.code)}）</span></div>`).join('')}</div>` : ''}
    <nav class="ktabs">${KTABS.map(([k, n, ic]) => `<button class="${KV.tab === k ? 'on' : ''}" data-ktab="${k}">${IC[ic]()}<span>${n}</span>${k !== 'all' && cnt(k) ? `<i>${cnt(k)}</i>` : ''}</button>`).join('')}</nav>
    <main class="kgrid">${list.length ? list.map(o => { const st = kStatus(o), ls = kLines(o), late = st !== 'done' && st !== 'served' && st !== 'cancel' && Date.now() - o.at > 15 * 60e3; return `<div class="kt ${st} ${late ? 'late' : ''}"><div class="kth"><b>${esc(o.table)}</b><div><small>テーブル　${ppl(o.table)}</small><span>${hhmm(o.at)}　${elapsed(o.at)}</span></div><em class="st ${st}">${IC[ST_IC[st]]()}${ST_NAME[st]}</em></div>
      <div class="ktb">${ls.map(l => `<button class="kl ${l.done ? 'ck' : ''}" data-kln="${o.id}:${l.i}" ${st === 'cancel' || st === 'served' ? 'disabled' : ''}><em>${l.q}</em><span>${esc(l.name)}${(l.opts || []).length ? `<small>${esc(l.opts.map(x => x.n).join('・'))}</small>` : ''}</span><i class="klk">${l.k === 'd' ? IC.cup() : IC.chef()}</i><u>${l.done ? IC.check() + 'できあがり' : 'タッチで完成'}</u></button>`).join('')}</div>
      <div class="ktf"><small>${o.from === 'mobile' ? IC.phone() + 'スマートフォン' : IC.tablet() + 'タブレット'}</small>${st === 'new' ? `<button class="btn new" data-kgo="${o.id}:cook">${IC.flame()}調理を開始</button>` : st === 'cooking' ? `<button class="btn cooking" data-kgo="${o.id}:done">${IC.tray()}すべてできあがり</button>` : st === 'done' ? `<button class="btn done" data-kgo="${o.id}:serve">${IC.check()}お届けしました</button>` : ''}${st !== 'cancel' && st !== 'served' ? `<button class="kcan" data-kcan="${o.id}">${IC.ban()}</button>` : ''}</div></div>`; }).join('') : `<p class="none big">${IC.chef('big')}<span>${KV.tab === 'new' ? '新しい注文はありません' : '注文はありません'}</span></p>`}</main></div>`;
}
function kSave(o, items){
  const all = items.every(l => l.done), any = items.some(l => l.done);
  const status = o.status === 'served' || o.status === 'cancel' ? o.status : all ? 'done' : any || o.status === 'cooking' ? 'cooking' : 'new';
  dbSetOrder(ROUTE.store, o.id, Object.assign({items, status}, status === 'done' && o.status !== 'done' ? {doneAt:Date.now()} : {}));
}
setInterval(() => { if (ROUTE.page === 'k'){ const c = $('#kclock'); if (c) c.textContent = hhmm(Date.now()); } }, 20000);
setInterval(() => { if (ROUTE.page === 'k' && !$('#ov').classList.contains('on')) kitDraw(); }, 60000);
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'k') return;
  const t = e.target;
  const tb = t.closest('[data-ktab]'); if (tb){ SFX.tap(); KV.tab = tb.dataset.ktab; kitDraw(); return; }
  const ks = t.closest('[data-kst]'); if (ks){ SFX.tap(); KV.st = ks.dataset.kst; LS.set('toes:station', KV.st); kitDraw(); return; }
  const ln = t.closest('[data-kln]'); if (ln){ const [id, i] = ln.dataset.kln.split(':'), o = KV.orders.find(x => x.id === id); if (!o) return; const items = o.items.map(x => Object.assign({}, x)); items[+i].done = items[+i].done ? 0 : Date.now(); SFX.tap(); kSave(o, items); return; }
  const g = t.closest('[data-kgo]'); if (g){
    const [id, a] = g.dataset.kgo.split(':'), o = KV.orders.find(x => x.id === id); if (!o) return; SFX.ok();
    if (a === 'cook') dbSetOrder(ROUTE.store, id, {status:'cooking', cookAt:Date.now()});
    else if (a === 'done'){ const mine = new Set(kLines(o).map(l => l.i)), items = o.items.map((x, i) => Object.assign({}, x, mine.has(i) && !x.done ? {done:Date.now()} : {})); kSave(o, items); }
    else if (a === 'serve'){ const mine = new Set(kLines(o).map(l => l.i)), items = o.items.map((x, i) => mine.has(i) ? Object.assign({}, x, {sv:Date.now(), done:x.done || Date.now()}) : x), all = items.every(x => x.sv); dbSetOrder(ROUTE.store, id, Object.assign({items, status:all ? 'served' : items.every(x => x.done) ? 'done' : 'cooking'}, all ? {servedAt:Date.now()} : {})); }
    return;
  }
  const cn = t.closest('[data-kcan]'); if (cn){ if (await ask('この注文を取り消しますか？', '取り消す', 'もどる')) dbSetOrder(ROUTE.store, cn.dataset.kcan, {status:'cancel'}); return; }
  const co = t.closest('[data-kcallok]'); if (co){ SFX.ok(); dbSetTable(ROUTE.store, co.dataset.kcallok, {call:null}); }
});
