/* ===================== 注文の共通処理（タブレット・モバイル） ===================== */
const S = {store:'', t:'', from:'tablet', info:null, items:[], tdoc:null, orders:[], cart:[], draw:null, billSub:''};
const ST_NAME = {new:'受付済み', cooking:'調理中', done:'お届け準備完了', served:'お届け済み', cancel:'取消'};
const ST_IC = {new:'check', cooking:'flame', done:'tray', served:'check', cancel:'ban'};
const catsOf = () => (S.info && S.info.cats) || DEF_STORE.cats;
const itemsOf = (cat, sub) => S.items.filter(it => cat === 'rec' ? it.rec : it.cat === cat && (!sub || it.sub === sub));
const optLine = l => (l.opts || []).map(o => o.n + (o.p ? `（${o.p > 0 ? '+' : ''}${yen(o.p).replace('¥-', '-¥')}）` : '')).join('・');
const noMenu = () => `<div class="nomenu">${IC.fork('big')}<h2>メニューを準備中です</h2><p>管理画面（メニュー・設定）からメニューを追加してください</p></div>`;
const cartTotal = () => S.cart.reduce((s, l) => s + l.unit * l.q, 0);
const cartCount = () => S.cart.reduce((s, l) => s + l.q, 0);
const sessOrders = () => S.tdoc && S.tdoc.session ? S.orders.filter(o => o.session === S.tdoc.session) : [];
const sessTotal = () => sessOrders().filter(o => o.status !== 'cancel').reduce((s, o) => s + o.total, 0);
const billPending = () => S.tdoc && S.tdoc.bill && !S.tdoc.bill.paid;
function startOrder(store, table, from, draw){
  Object.assign(S, {store, t:tno(table), from, draw, info:null, items:[], tdoc:null, orders:[], cart:LS.get(`toes:cart:${store}:${tno(table)}:${from}`, [])});
  if (!dbInit()){ draw(); return; }
  dbEnsure(store);
  dbWatchStore(store, d => { S.info = d; draw(); });
  dbWatchItems(store, l => { S.items = l; S.cart = S.cart.filter(c => l.some(it => it.id === c.id)); draw(); });
  dbWatchTable(store, S.t, d => { const was = billPending(); S.tdoc = d; billWatch(); if (was && S.tdoc && S.tdoc.bill && S.tdoc.bill.paid) S.justPaid = Date.now(); draw(); });
  dbWatchOrdersTable(store, S.t, l => { const prev = S.orders; S.orders = l; prev.forEach(o => { const n = l.find(x => x.id === o.id); if (n && n.status !== o.status && n.session === (S.tdoc && S.tdoc.session) && n.status === 'done') toast(`ご注文の料理ができあがりました。まもなくお届けします`, 3500); }); draw(); });
  draw();
}
const saveCart = () => LS.set(`toes:cart:${S.store}:${S.t}:${S.from}`, S.cart);
function cartAdd(it, opts, q){
  const unit = it.price + opts.reduce((s, o) => s + o.p, 0), key = it.id + '|' + opts.map(o => o.g + ':' + o.n).join(',');
  const l = S.cart.find(x => x.key === key);
  if (l) l.q = Math.min(20, l.q + q); else S.cart.push({key, id:it.id, name:it.name, unit, q, opts});
  saveCart(); SFX.add();
}
function cartQty(i, d){ const l = S.cart[i]; if (!l) return; l.q += d; if (l.q <= 0){ S.cart.splice(i, 1); SFX.del(); } else SFX.tap(); if (l.q > 20) l.q = 20; saveCart(); }
function cartClear(){ S.cart = []; saveCart(); }
/* ---------- 商品の詳細とオプション ---------- */
function itemDlg(id, ui){
  const it = S.items.find(x => x.id === id); if (!it) return;
  if (it.soldout){ SFX.err(); toast('申し訳ございません。こちらの商品は売り切れです'); return; }
  const sel = {}; (it.opts || []).forEach(g => { sel[g.id] = g.type === 'one' && g.req && g.ch.length ? [Math.max(0, g.ch.findIndex(c => !c.p))] : []; });
  let q = 1;
  const price = () => it.price + (it.opts || []).reduce((s, g) => s + sel[g.id].reduce((a, i) => a + (g.ch[i] ? g.ch[i].p : 0), 0), 0);
  const draw = () => {
    const d = dialog(`<div class="idlg ${ui}"><button class="dx" data-d="x">${IC.x()}</button><div class="ipic">${itemPic(it)}</div>
      <div class="iinfo"><h2>${esc(it.name)}</h2><p>${esc(it.desc || '')}</p>${it.note ? `<p class="inote">${IC.info()}<span>${esc(it.note)}</span></p>` : ''}${(it.allergy || []).length ? `<div class="alg"><b>${IC.info()}アレルギー</b>${it.allergy.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}<b class="iprice">${yen(it.price)}<small>（税込）</small></b></div>
      ${(it.opts || []).map(g => `<div class="ogrp"><div class="oh">${IC.list()}<b>${esc(g.name)}</b><small class="${g.req ? 'req' : ''}">${g.type === 'one' ? (g.req ? '1つお選びください' : '1つまで') : 'いくつでも'}</small></div>
        <div class="ochs">${g.ch.map((c, i) => `<button class="och ${sel[g.id].includes(i) ? 'on' : ''}" data-d="o:${g.id}:${i}"><i>${sel[g.id].includes(i) ? IC.check() : ''}</i><span>${esc(c.n)}</span>${c.p ? `<small>${c.p > 0 ? '+' : '-'}${yen(Math.abs(c.p))}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
      <div class="ifoot"><div class="qbox"><button data-d="q-">${IC.minus()}</button><b>${q}</b><button data-d="q+">${IC.plus()}</button></div>
      <button class="btn main big" data-d="add">${IC.cart()}<span>${ui === 'tab' ? 'リストに追加' : 'カートに追加'}</span><em>${yen(price() * q)}</em></button></div></div>`, onD, ui === 'mob' ? 'sheet' : '');
  };
  const onD = d => {
    if (d === 'x'){ SFX.tap(); closeDlg(); return; }
    if (d === 'q-'){ q = Math.max(1, q - 1); SFX.tap(); draw(); return; }
    if (d === 'q+'){ q = Math.min(20, q + 1); SFX.tap(); draw(); return; }
    if (d.startsWith('o:')){
      const [, gid, si] = d.split(':'), g = it.opts.find(x => x.id === gid), i = +si, a = sel[gid];
      if (g.type === 'one'){ sel[gid] = a.includes(i) && !g.req ? [] : [i]; } else { sel[gid] = a.includes(i) ? a.filter(x => x !== i) : a.concat(i); }
      SFX.tap(); draw(); return;
    }
    if (d === 'add'){
      const miss = (it.opts || []).find(g => g.req && !sel[g.id].length);
      if (miss){ SFX.err(); toast(`「${miss.name}」をお選びください`); return; }
      const opts = []; (it.opts || []).forEach(g => sel[g.id].forEach(i => { const c = g.ch[i]; if (c) opts.push({g:g.name, n:c.n, p:c.p}); }));
      cartAdd(it, opts, q); closeDlg(); toast(`${it.name} を${ui === 'tab' ? 'リスト' : 'カート'}に追加しました`); S.draw();
    }
  };
  SFX.tap(); draw();
}
/* ---------- 注文送信 ---------- */
async function sendOrder(ui, skip){
  if (!S.cart.length){ SFX.err(); toast(ui === 'tab' ? 'リストに商品がありません' : 'カートに商品がありません'); return; }
  if (billPending()){ SFX.err(); toast('お会計の手続き中です'); return; }
  const ok = skip || await new Promise(r => dialog(`<div class="cdlg ${ui}"><h2>${IC.send()}ご注文の確認</h2><div class="clist">${S.cart.map(l => `<div class="cl"><span>${esc(l.name)}${l.opts.length ? `<small>${esc(optLine(l))}</small>` : ''}</span><em>×${l.q}</em><b>${yen(l.unit * l.q)}</b></div>`).join('')}</div>
    <div class="ctot"><span>合計 ${cartCount()}点</span><b>${yen(cartTotal())}</b></div><p class="cnote">こちらの内容でご注文を送信します。よろしいですか？</p>
    <div class="btns"><button class="btn gray" data-d="n">${IC.back()}もどる</button><button class="btn main" data-d="y">${IC.send()}注文を送信する</button></div></div>`, d => { closeDlg(); r(d === 'y'); }, ui === 'mob' ? 'sheet' : ''));
  if (!ok) return;
  let session = S.tdoc && S.tdoc.session;
  try {
    if (!session){ session = uid(8); await dbSetTable(S.store, S.t, {session, start:Date.now(), call:null, bill:null}); }
    const items = S.cart.map(l => ({id:l.id, name:l.name, unit:l.unit, q:l.q, opts:l.opts}));
    await dbAddOrder(S.store, {table:S.t, session, items, total:cartTotal(), count:cartCount(), at:Date.now(), day:dayKey(), status:'new', from:S.from});
  } catch(e){ dbErr(e); SFX.err(); toast('注文を送信できませんでした。もう一度お試しください', 3500); return; }
  cartClear(); SFX.send(); say('ご注文ありがとうございます');
  dialog(`<div class="thanks ${ui}">${IC.check('big')}<h2>ご注文を承りました</h2><p>お料理ができあがるまで、少々お待ちください</p><button class="btn main" data-d="x">閉じる</button></div>`, () => closeDlg(), ui === 'mob' ? 'sheet' : '');
  setTimeout(() => { if ($('.thanks')) closeDlg(); }, 4000);
  S.draw();
}
/* ---------- 店員呼び出し ---------- */
async function callStaff(){
  const ok = await ask('店員をお呼びしますか？', '呼び出す', 'やめる');
  if (!ok) return;
  await dbSetTable(S.store, S.t, {call:{at:Date.now(), from:S.from}}); SFX.bell(); say('店員をお呼びしました。少々お待ちください'); toast('店員をお呼びしました。少々お待ちください', 3000);
}
/* ---------- お会計（なかよしレジ） ---------- */
function billItems(){
  const m = {};
  sessOrders().filter(o => o.status !== 'cancel').forEach(o => o.items.forEach(l => { const nm = l.name + ((l.opts || []).length ? '（' + l.opts.map(x => x.n).join('・') + '）' : ''), k = nm + '|' + l.unit; m[k] = m[k] || {name:nm, price:l.unit, q:0}; m[k].q += l.q; }));
  return Object.values(m);
}
async function startBill(){
  const orders = sessOrders().filter(o => o.status !== 'cancel');
  if (!orders.length){ SFX.err(); toast('まだご注文がありません'); return; }
  if (S.cart.length && !(await ask('リストに送信していない商品があります。このままお会計に進みますか？', 'お会計に進む', 'もどる'))) return;
  if (!(await ask(`お会計 ${yen(sessTotal())}`, 'お会計する', 'もどる', 'お会計はレジで行います。この後に表示される「お会計番号」をレジでお伝えください'))) return;
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const data = {t:'bill', code, store:S.store, storeName:(S.info && S.info.name) || '', table:S.t, session:S.tdoc.session, items:billItems(), total:sessTotal(), at:Date.now(), paid:false};
  await dbSetTable(S.store, S.t, {bill:{code, total:data.total, at:data.at, paid:false, data}});
  busReady(6000).then(() => busPub('st/bill-' + code, data, true));
  SFX.ok(); say('お会計番号をレジでお伝えください');
}
async function cancelBill(){
  const b = S.tdoc && S.tdoc.bill; if (!b) return;
  if (!(await ask('お会計を取り消して、ご注文にもどりますか？', '取り消す', 'もどる'))) return;
  busPub('st/bill-' + b.code, Object.assign({}, b.data, {canceled:true}), true); dbSetTable(S.store, S.t, {bill:null});
}
function billWatch(){
  const b = S.tdoc && S.tdoc.bill;
  if (!b || b.paid){ if (S.billSub){ busUnsub(S.billSub); S.billSub = ''; } return; }
  const tp = 'st/bill-' + b.code; if (S.billSub === tp) return;
  if (S.billSub) busUnsub(S.billSub); S.billSub = tp;
  busSub(tp, m => { if (m && m.paid && m.code === b.code) billPaid(b, m); });
}
function billPaid(b, m){
  if (!S.tdoc || !S.tdoc.bill || S.tdoc.bill.code !== b.code || S.tdoc.bill.paid) return;
  dbSetTable(S.store, S.t, {bill:Object.assign({}, b, {paid:true, paidAt:Date.now(), kind:m.kind || ''}), session:'', call:null, lastPaid:Date.now()});
  SFX.ok(); say('ありがとうございました');
}
function billCodeHTML(ui){
  const b = S.tdoc.bill;
  return `<div class="billcode ${ui}"><h2>${IC.receipt()}お会計番号</h2><div class="bcnum">${b.code.split('').map(c => `<b>${c}</b>`).join('')}</div>
    <div class="bcqr">${qrSVG('NKTOES:' + b.code)}</div><div class="bctot"><span>お会計金額</span><b>${yen(b.total)}</b></div>
    <p>レジで「お会計番号」をお伝えいただくか、このQRコードをかざしてください。<br>お支払いが終わると、自動で画面が切り替わります</p>
    <button class="btn gray" data-bcancel>${IC.back()}お会計を取り消す</button></div>`;
}
function thanksHTML(ui){ return `<div class="paid ${ui}">${IC.check('big')}<h2>ありがとうございました</h2><p>お支払いが完了しました。<br>またのご来店を、心よりお待ちしております</p></div>`; }
const justPaid = () => S.tdoc && S.tdoc.lastPaid && Date.now() - S.tdoc.lastPaid < 15000 && !S.tdoc.session;
function histHTML(ui){
  const l = sessOrders().slice().reverse();
  return `<div class="hist ${ui}"><h2>${IC.clock()}ご注文の履歴</h2>${l.length ? l.map(o => `<div class="ho ${o.status}"><div class="hoh"><span>${hhmm(o.at)}</span><em class="st ${o.status}">${IC[ST_IC[o.status] || 'check']()}${ST_NAME[o.status] || ''}</em><small>${o.from === 'mobile' ? IC.phone() + 'スマートフォン' : IC.tablet() + 'タブレット'}</small></div>
    ${o.items.map(l => `<div class="hl"><span>${esc(l.name)}${(l.opts || []).length ? `<small>${esc(optLine(l))}</small>` : ''}</span><em>×${l.q}</em><b>${yen(l.unit * l.q)}</b></div>`).join('')}</div>`).join('') : `<p class="none">まだご注文はありません</p>`}
    <div class="htot"><span>ご注文の合計</span><b>${yen(sessTotal())}</b></div></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-bcancel]')){ SFX.tap(); cancelBill(); } });
setInterval(() => { if (S.draw && S.tdoc && S.tdoc.lastPaid && !S.tdoc.session && Date.now() - S.tdoc.lastPaid < 17000) S.draw(); }, 5000);
