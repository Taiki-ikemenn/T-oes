/* ===================== 注文の共通処理（タブレット・モバイル） ===================== */
const S = {store:'', t:'', from:'tablet', info:null, items:[], tdoc:null, orders:[], cart:[], draw:null, billSub:'', pa:2, pc:0, split:0, sv:{}, svDone:0, planEndNote:0};
const ST_NAME = {new:'受付済み', cooking:'調理中', done:'お届け準備完了', served:'お届け済み', cancel:'取消'};
const ST_IC = {new:'check', cooking:'flame', done:'tray', served:'check', cancel:'ban'};
const catsOf = () => (S.info && S.info.cats) || DEF_STORE.cats;
const catKind = (cats, cid) => { const c = (cats || []).find(x => x.id === cid); return c && (c.drink || (c.drink == null && cid === 'drink')) ? 'd' : 'f'; };
const itemsOf = (cat, sub) => S.items.filter(it => cat === 'rec' ? it.rec : it.cat === cat && (!sub || it.sub === sub));
const optLine = l => (l.opts || []).map(o => o.n + (o.p ? `（${o.p > 0 ? '+' : ''}${yen(o.p).replace('¥-', '-¥')}）` : '')).join('・');
const noMenu = () => `<div class="nomenu">${IC.fork('big')}<h2>メニューを準備中です</h2><p>管理画面（メニュー・設定）からメニューを追加してください</p></div>`;
/* ---------- 食べ放題・飲み放題プラン ---------- */
const planNow = () => { const p = S.tdoc && S.tdoc.plan; return p && S.tdoc.session && Date.now() < p.end ? p : null; };
const planCovers = it => { const p = planNow(); return !!(p && it && (p.cats || []).includes(it.cat)); };
const basePrice = it => planCovers(it) ? 0 : it.price;
const planLeft = () => { const p = planNow(); return p ? Math.max(0, Math.ceil((p.end - Date.now()) / 60000)) : 0; };
const planChip = () => { const p = planNow(); return p ? `<span class="planchip">${IC.clock()}<span>${esc(p.name)}</span><b>残り ${planLeft()}分</b></span>` : ''; };
/* ---------- ラストオーダー ---------- */
function loState(){
  const i = S.info || {}; if (i.loNow) return 'closed';
  if (!i.loTime || !/^\d{1,2}:\d{2}$/.test(i.loTime)) return 'open';
  const [h, m] = i.loTime.split(':').map(Number), d = new Date(); d.setHours(h, m, 0, 0);
  const left = d - Date.now(); return left <= 0 ? 'closed' : left <= 15 * 60e3 ? 'soon' : 'open';
}
const loBanner = () => { const s = loState(); return s === 'open' ? '' : `<div class="lobar ${s}">${IC.clock()}<span>${s === 'soon' ? `まもなくラストオーダーです（${esc(S.info.loTime)}）` : 'ラストオーダーの時間を過ぎました。ご注文は締め切りました'}</span></div>`; };
/* ---------- カート ---------- */
const lineUnit = l => { const it = S.items.find(x => x.id === l.id); return (it ? basePrice(it) : l.unit) + (l.opts || []).reduce((s, o) => s + o.p, 0); };
const cartTotal = () => S.cart.reduce((s, l) => s + lineUnit(l) * l.q, 0);
const cartCount = () => S.cart.reduce((s, l) => s + l.q, 0);
const sessOrders = () => S.tdoc && S.tdoc.session ? S.orders.filter(o => o.session === S.tdoc.session) : [];
const sessSub = () => sessOrders().filter(o => o.status !== 'cancel').reduce((s, o) => s + o.total, 0);
const sessTotal = () => { const sub = sessSub(); return sub - couponOff(sub); };
const billPending = () => S.tdoc && S.tdoc.bill && !S.tdoc.bill.paid;
const people = () => { const p = S.tdoc && S.tdoc.people; return p ? (p.a || 0) + (p.c || 0) : 0; };
function startOrder(store, table, from, draw){
  Object.assign(S, {store, t:tno(table), from, draw, info:null, items:[], tdoc:null, orders:[], split:0, cart:LS.get(`toes:cart:${store}:${tno(table)}:${from}`, [])});
  if (!dbInit()){ draw(); return; }
  dbEnsure(store);
  dbWatchStore(store, d => { S.info = d; draw(); });
  dbWatchItems(store, l => { S.items = l; S.cart = S.cart.filter(c => l.some(it => it.id === c.id)); draw(); });
  dbWatchTable(store, S.t, d => {
    const had = S.tdoc && S.tdoc.session; S.tdoc = d; billWatch();
    if (had && !(d && d.session)){ setLang('ja'); S.split = 0; cartClear(); }
    draw();
  });
  dbWatchOrdersTable(store, S.t, l => {
    const prev = S.orders, ses = S.tdoc && S.tdoc.session, ready = [];
    if (prev.length || S.ordersLoaded) l.forEach(o => { if (o.session !== ses || o.kind === 'plan') return; const p = prev.find(x => x.id === o.id); o.items.forEach((it, i) => { if (it.done && !(p && p.items[i] && p.items[i].done)) ready.push(it.name); }); });
    S.orders = l; S.ordersLoaded = true; draw(); if (ready.length) deliverNotice(ready);
  });
  draw();
}
const saveCart = () => LS.set(`toes:cart:${S.store}:${S.t}:${S.from}`, S.cart);
function cartAdd(it, opts, q){
  const key = it.id + '|' + opts.map(o => o.g + ':' + o.n).join(',');
  const l = S.cart.find(x => x.key === key);
  if (l) l.q = Math.min(20, l.q + q); else S.cart.push({key, id:it.id, name:it.name, unit:it.price + opts.reduce((s, o) => s + o.p, 0), q, opts});
  saveCart(); SFX.add();
}
function cartQty(i, d){ const l = S.cart[i]; if (!l) return; l.q += d; if (l.q <= 0){ S.cart.splice(i, 1); SFX.del(); } else SFX.tap(); if (l.q > 20) l.q = 20; saveCart(); }
function cartClear(){ S.cart = []; saveCart(); }
/* ---------- ご来店人数 ---------- */
function peopleHTML(ui){
  return `<div class="ppl ${ui}"><small>いらっしゃいませ</small><h2>${IC.people()}ご来店の人数をお選びください</h2>
    <div class="pplrow"><div class="pplc"><b>${IC.people()}大人</b><div class="qbox"><button data-pp="a:-1">${IC.minus()}</button><b>${S.pa}</b><button data-pp="a:1">${IC.plus()}</button></div><small>名</small></div>
    <div class="pplc"><b>${IC.kids()}お子さま</b><div class="qbox"><button data-pp="c:-1">${IC.minus()}</button><b>${S.pc}</b><button data-pp="c:1">${IC.plus()}</button></div><small>名</small></div></div>
    <button class="btn main big" data-pstart>${IC.check()}ご注文をはじめる</button></div>`;
}
async function startSession(){
  if (S.pa + S.pc < 1){ SFX.err(); toast('人数をお選びください'); return; }
  await dbSetTable(S.store, S.t, {session:uid(8), start:Date.now(), people:{a:S.pa, c:S.pc}, call:null, bill:null, plan:null});
  SFX.ok(); say('いらっしゃいませ。ご注文をどうぞ');
}
/* ---------- 商品の詳細とオプション（セットはステップ式） ---------- */
function itemDlg(id, ui){
  const it = S.items.find(x => x.id === id); if (!it) return;
  if (it.action === 'bill'){ SFX.tap(); openBill(ui); return; }
  if (it.soldout){ SFX.err(); toast('申し訳ございません。こちらの商品は売り切れです'); return; }
  const groups = it.opts || [], sel = {}; groups.forEach(g => { sel[g.id] = g.type === 'one' && g.req && g.ch.length ? [Math.max(0, g.ch.findIndex(c => !c.p))] : []; });
  let q = 1, step = 0; const isSet = !!it.set && groups.length > 0;
  const price = () => basePrice(it) + groups.reduce((s, g) => s + sel[g.id].reduce((a, i) => a + (g.ch[i] ? g.ch[i].p : 0), 0), 0);
  const chPic = c => { const li = c.it && S.items.find(x => x.id === c.it); return li ? `<span class="ochp">${itemPic(li)}</span>` : ''; };
  const grpHTML = g => `<div class="ogrp"><div class="oh">${IC.list()}<b>${esc(g.name)}</b><small class="${g.req ? 'req' : ''}">${g.type === 'one' ? (g.req ? '1つお選びください' : '1つまで') : 'いくつでも'}</small></div>
    <div class="ochs ${g.ch.some(c => c.it) ? 'pics' : ''}">${g.ch.map((c, i) => `<button class="och ${sel[g.id].includes(i) ? 'on' : ''}" data-d="o:${g.id}:${i}">${chPic(c)}<i>${sel[g.id].includes(i) ? IC.check() : ''}</i><span>${esc(c.n)}</span>${c.p ? `<small>${c.p > 0 ? '+' : '-'}${yen(Math.abs(c.p))}</small>` : ''}</button>`).join('')}</div></div>`;
  const draw = () => {
    const last = !isSet || step >= groups.length;
    const body = isSet ? (step < groups.length ? `<div class="setstep">${groups.map((g, i) => `<span class="${i < step ? 'ok' : i === step ? 'on' : ''}">${i < step ? IC.check() : i + 1}</span>`).join('<i></i>')}<span class="${step >= groups.length ? 'on' : ''}">${IC.cart()}</span></div><p class="setq">ステップ ${step + 1}／${groups.length}　「${esc(groups[step].name)}」をお選びください</p>${grpHTML(groups[step])}`
      : `<div class="setsum"><h3>${IC.check()}セットの内容</h3>${groups.map(g => `<div><b>${esc(g.name)}</b><span>${sel[g.id].map(i => esc(g.ch[i].n)).join('・') || 'なし'}</span></div>`).join('')}</div>`) : groups.map(grpHTML).join('');
    dialog(`<div class="idlg ${ui}"><button class="dx" data-d="x">${IC.x()}</button><div class="ipic">${itemPic(it)}${planCovers(it) ? '<span class="planb">放題</span>' : ''}</div>
      <div class="iinfo"><h2>${esc(it.name)}${isSet ? '<em class="setb">セット</em>' : ''}</h2><p>${esc(it.desc || '')}</p>${it.note ? `<p class="inote">${IC.info()}<span>${esc(it.note)}</span></p>` : ''}${(it.allergy || []).length ? `<div class="alg"><b>${IC.info()}アレルギー</b>${it.allergy.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}<b class="iprice">${yen(basePrice(it))}<small>（税込）</small></b></div>
      ${body}
      <div class="ifoot">${last ? `<div class="qbox"><button data-d="q-">${IC.minus()}</button><b>${q}</b><button data-d="q+">${IC.plus()}</button></div>` : ''}${isSet && step > 0 ? `<button class="btn gray" data-d="prev">${IC.back()}もどる</button>` : ''}
      ${last ? `<button class="btn main big" data-d="add">${IC.cart()}<span>${ui === 'tab' ? 'リストに追加' : 'カートに追加'}</span><em>${yen(price() * q)}</em></button>` : `<button class="btn main big" data-d="next">${IC.next()}<span>つぎへ</span></button>`}</div></div>`, onD, ui === 'mob' ? 'sheet' : '');
  };
  const onD = d => {
    if (d === 'x'){ SFX.tap(); closeDlg(); return; }
    if (d === 'q-'){ q = Math.max(1, q - 1); SFX.tap(); draw(); return; }
    if (d === 'q+'){ q = Math.min(20, q + 1); SFX.tap(); draw(); return; }
    if (d === 'prev'){ step = Math.max(0, step - 1); SFX.tap(); draw(); return; }
    if (d === 'next'){ const g = groups[step]; if (g.req && !sel[g.id].length){ SFX.err(); toast(`「${g.name}」をお選びください`); return; } step++; SFX.tap(); draw(); return; }
    if (d.startsWith('o:')){
      const [, gid, si] = d.split(':'), g = groups.find(x => x.id === gid), i = +si, a = sel[gid];
      if (g.type === 'one'){ sel[gid] = a.includes(i) && !g.req ? [] : [i]; } else { sel[gid] = a.includes(i) ? a.filter(x => x !== i) : a.concat(i); }
      SFX.tap(); draw(); return;
    }
    if (d === 'add'){
      const miss = groups.find(g => g.req && !sel[g.id].length);
      if (miss){ SFX.err(); toast(`「${miss.name}」をお選びください`); return; }
      const opts = []; groups.forEach(g => sel[g.id].forEach(i => { const c = g.ch[i]; if (c) opts.push({g:g.name, n:c.n, p:c.p}); }));
      cartAdd(it, opts, q); closeDlg(); toast(`${it.name} を${ui === 'tab' ? 'リスト' : 'カート'}に追加しました`); S.draw();
    }
  };
  SFX.tap(); draw();
}
/* ---------- ご一緒にいかがですか ---------- */
function sugItems(){
  const inCart = new Set(S.cart.map(l => l.id)), cats = catsOf();
  let l = S.items.filter(it => it.sug && !it.soldout && !inCart.has(it.id));
  if (!l.length && !S.cart.some(c => { const it = S.items.find(x => x.id === c.id); return it && catKind(cats, it.cat) === 'd'; }))
    l = S.items.filter(it => catKind(cats, it.cat) === 'd' && !it.soldout && !inCart.has(it.id));
  return l.slice(0, 4);
}
const sugHTML = () => { const l = sugItems(); return l.length ? `<div class="sug"><h3>${IC.sparkle()}ご一緒にいかがですか</h3><div class="sugl">${l.map(it => `<button data-d="sug:${it.id}"><span class="sugp">${itemPic(it)}</span><b>${esc(it.name)}</b><em>${yen(basePrice(it))}</em></button>`).join('')}</div></div>` : ''; };
/* ---------- 注文送信 ---------- */
function canOrder(ui){
  if (billPending()){ SFX.err(); toast('お会計の手続き中です'); return false; }
  if (loState() === 'closed'){ SFX.err(); toast('ラストオーダーの時間を過ぎたため、ご注文を締め切りました', 3500); return false; }
  if (!S.tdoc || !S.tdoc.session){ SFX.err(); toast('はじめに、ご来店の人数をお選びください'); return false; }
  return true;
}
async function sendOrder(ui, skip){
  if (!S.cart.length){ SFX.err(); toast(ui === 'tab' ? 'リストに商品がありません' : 'カートに商品がありません'); return; }
  if (!canOrder(ui)) return;
  const ok = skip || await new Promise(r => dialog(`<div class="cdlg ${ui}"><h2>${IC.send()}ご注文の確認</h2><div class="clist">${S.cart.map(l => `<div class="cl"><span>${esc(l.name)}${l.opts.length ? `<small>${esc(optLine(l))}</small>` : ''}</span><em>×${l.q}</em><b>${yen(lineUnit(l) * l.q)}</b></div>`).join('')}</div>
    <div class="ctot"><span>合計 ${cartCount()}点</span><b>${yen(cartTotal())}</b></div>${sugHTML()}<p class="cnote">こちらの内容でご注文を送信します。よろしいですか？</p>
    <div class="btns"><button class="btn gray" data-d="n">${IC.back()}もどる</button><button class="btn main" data-d="y">${IC.send()}注文を送信する</button></div></div>`, d => { closeDlg(); if (d.startsWith('sug:')){ r(false); itemDlg(d.slice(4), ui); return; } r(d === 'y'); }, ui === 'mob' ? 'sheet' : ''));
  if (!ok) return;
  const cats = catsOf();
  try {
    const items = S.cart.map(l => { const it = S.items.find(x => x.id === l.id); return {id:l.id, name:l.name, unit:lineUnit(l), q:l.q, opts:l.opts, k:it ? (it.k || catKind(cats, it.cat)) : 'f'}; });
    await dbAddOrder(S.store, {table:S.t, session:S.tdoc.session, items, total:cartTotal(), count:cartCount(), at:Date.now(), day:dayKey(), status:'new', from:S.from});
  } catch(e){ dbErr(e); SFX.err(); toast('注文を送信できませんでした。もう一度お試しください', 3500); return; }
  cartClear(); SFX.send(); say('ご注文ありがとうございます');
  dialog(`<div class="thanks ${ui}">${IC.check('big')}<h2>ご注文を承りました</h2><p>お料理ができあがるまで、少々お待ちください</p><button class="btn main" data-d="x">閉じる</button></div>`, () => closeDlg(), ui === 'mob' ? 'sheet' : '');
  setTimeout(() => { if ($('.thanks')) closeDlg(); }, 4000);
  S.draw();
}
/* ---------- 店員呼び出し（理由を選ぶ） ---------- */
const CALLS = [['water', 'お水'], ['bowl', '取り皿'], ['fork', 'お箸・スプーン'], ['hand', 'おしぼり'], ['chef', 'お料理について'], ['bell', 'その他']];
function callStaff(ui){
  dialog(`<div class="calldlg ${ui || ''}"><h2>${IC.bell()}店員の呼び出し</h2><p>ご用件をお選びください</p><div class="callg">${CALLS.map(([ic, n]) => `<button data-d="${esc(n)}">${IC[ic]()}<b>${n}</b></button>`).join('')}</div><div class="btns"><button class="btn gray" data-d="x">やめる</button></div></div>`, async d => {
    closeDlg(); if (d === 'x') return;
    await dbSetTable(S.store, S.t, {call:{at:Date.now(), from:S.from, why:d}}); SFX.bell(); say('店員をお呼びしました。少々お待ちください'); toast(`店員をお呼びしました（${d}）。少々お待ちください`, 3000);
  }, ui === 'mob' ? 'sheet' : '');
}
/* ---------- お届けのお知らせ ---------- */
function deliverNotice(names){
  let n = $('#notice'); if (!n){ n = document.createElement('div'); n.id = 'notice'; document.body.appendChild(n); n.onclick = () => n.classList.remove('on'); }
  n.className = 'on ' + (S.from === 'mobile' ? 'mob' : 'tab');
  n.innerHTML = `<div class="ntc">${IC.tray('big')}<h2>まもなくお届けします</h2><div>${[...new Set(names)].map(x => `<span>${esc(x)}</span>`).join('')}</div><small>画面をタッチすると閉じます</small></div>`;
  SFX.bell(); say('お料理が、できあがりました。まもなくお届けします'); langApply(n);
  clearTimeout(deliverNotice.t); deliverNotice.t = setTimeout(() => n.classList.remove('on'), 7000);
}
/* ---------- お会計（なかよしレジ） ---------- */
function openBill(ui){
  if (billPending()) return;
  if (ui === 'tab'){ TV.view = 'bill'; tabDraw(); return; }
  dialog(`<div class="msheet"><div class="mgrab"></div><h2>${IC.receipt()}お会計の明細</h2>${billDetailHTML('mob')}<button class="btn gray" data-d="x">もどる</button></div>`, () => closeDlg(), 'sheet');
}
function billItems(){
  const m = {};
  sessOrders().filter(o => o.status !== 'cancel').forEach(o => o.items.forEach(l => { const nm = l.name + ((l.opts || []).length ? '（' + l.opts.map(x => x.n).join('・') + '）' : ''), k = nm + '|' + l.unit; m[k] = m[k] || {name:nm, price:l.unit, q:0}; m[k].q += l.q; }));
  return Object.values(m).concat(couponLines().map(c => ({name:'クーポン ' + c.name, price:-c.off, q:1, disc:true})));
}
const splitN = () => S.split || Math.max(1, people());
function splitHTML(total){ const n = splitN(); return `<div class="split"><span>${IC.people()}割り勘</span><div class="qbox sm"><button data-split="-1">${IC.minus()}</button><b>${n}</b><button data-split="1">${IC.plus()}</button></div><span>名で</span><b>お一人さま ${yen(Math.ceil(total / n))}</b></div>`; }
function billDetailHTML(ui){
  const items = billItems(), total = sessTotal(), p = (S.tdoc && S.tdoc.people) || {}, d = new Date();
  if (!items.length) return `<div class="rcpt ${ui}"><p class="none">まだご注文はありません</p></div>`;
  return `<div class="rcpt ${ui}"><div class="rpaper"><h3>${esc((S.info && S.info.name) || DEF_STORE.name)}</h3><p class="rmeta">お会計の明細<br>テーブル ${esc(S.t)}　${p.a || 0 ? `大人 ${p.a}名` : ''}${p.c ? `　お子さま ${p.c}名` : ''}<br>${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${hhmm(d)}</p>
    <div class="rlines">${items.map(x => x.disc ? `<div class="rdisc"><span>${esc(x.name)}</span><em></em><b>-${yen(-x.price)}</b></div>` : `<div><span>${esc(x.name)}</span><em>${x.q} × ${yen(x.price)}</em><b>${yen(x.price * x.q)}</b></div>`).join('')}</div>
    <div class="rsum"><div><span>点数</span><b>${items.filter(x => !x.disc).reduce((s, x) => s + x.q, 0)}点</b></div><div class="big"><span>合計（税込）</span><b>${yen(total)}</b></div><div><span>（内消費税 10%）</span><b>${yen(Math.floor(total * 10 / 110))}</b></div></div></div>
    ${splitHTML(total)}<button class="btn pay big" data-dobill>${IC.yen()}お会計する</button><p class="cnote">お会計は、レジで行います</p></div>`;
}
async function startBill(){
  const orders = sessOrders().filter(o => o.status !== 'cancel');
  if (!orders.length){ SFX.err(); toast('まだご注文がありません'); return; }
  if (S.cart.length && !(await ask('送信していない商品があります。このままお会計に進みますか？', 'お会計に進む', 'もどる'))) return;
  if (!(await ask(`お会計 ${yen(sessTotal())}`, 'お会計する', 'もどる', 'この後に表示される「お会計番号」を、レジでお伝えください'))) return;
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
  dbSetTable(S.store, S.t, {bill:Object.assign({}, b, {paid:true, paidAt:Date.now(), kind:m.kind || ''}), session:'', call:null, plan:null, lastPaid:Date.now(), lastSession:S.tdoc.session});
  SFX.ok(); say('ありがとうございました');
}
function billCodeHTML(ui){
  const b = S.tdoc.bill;
  return `<div class="billcode ${ui}"><h2>${IC.receipt()}お会計番号</h2><div class="bcnum">${b.code.split('').map(c => `<b>${c}</b>`).join('')}</div>
    <div class="bcqr">${qrSVG('NKTOES:' + b.code)}</div><div class="bctot"><span>お会計金額</span><b>${yen(b.total)}</b></div>${splitHTML(b.total)}
    <p>レジで「お会計番号」をお伝えいただくか、このQRコードをかざしてください。<br>お支払いが終わると、自動で画面が切り替わります</p>
    <button class="btn gray" data-bcancel>${IC.back()}お会計を取り消す</button></div>`;
}
/* ---------- お支払い後（アンケート） ---------- */
const SURVEY = [['taste', 'お料理の味はいかがでしたか？'], ['serve', '店員の対応はいかがでしたか？'], ['again', 'また来たいと思いましたか？']];
const justPaid = () => { const t = S.tdoc; if (!t || !t.lastPaid || t.session) return false; const age = Date.now() - t.lastPaid; return S.svDone === t.lastPaid ? Date.now() - S.svDoneAt < 6000 : age < 120000; };
function thanksHTML(ui){
  const t = S.tdoc, done = S.svDone === t.lastPaid;
  return `<div class="paid ${ui}">${IC.check('big')}<h2>ありがとうございました</h2><p>お支払いが完了しました。<br>またのご来店を、心よりお待ちしております</p>
    ${done ? '<p class="svthx">アンケートへのご協力、ありがとうございました</p>' : `<div class="survey"><h3>${IC.star()}アンケートにご協力ください</h3>${SURVEY.map(([k, q]) => `<div class="svq"><span>${q}</span><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button class="${(S.sv[k] || 0) >= n ? 'on' : ''}" data-sv="${k}:${n}">${IC.star()}</button>`).join('')}</div></div>`).join('')}
    <div class="btns"><button class="btn gray" data-svskip>答えない</button><button class="btn main" data-svsend>${IC.send()}送信する</button></div></div>`}</div>`;
}
async function surveySend(skip){
  const t = S.tdoc; if (!t) return;
  if (!skip){
    if (SURVEY.some(([k]) => !S.sv[k])){ SFX.err(); toast('すべての質問に、星でお答えください'); return; }
    try { await sref(S.store).collection('surveys').doc(Date.now().toString(36) + uid(3)).set({at:Date.now(), day:dayKey(), table:S.t, from:S.from, ans:Object.assign({}, S.sv)}); } catch(e){ dbErr(e); }
    SFX.ok(); say('ご協力ありがとうございました');
  }
  S.sv = {}; S.svDone = t.lastPaid; S.svDoneAt = Date.now(); S.draw();
}
/* ---------- 注文の履歴（1品ずつのできあがり） ---------- */
function histHTML(ui){
  const l = sessOrders().filter(o => o.kind !== 'plan').slice().reverse(), plan = sessOrders().find(o => o.kind === 'plan');
  return `<div class="hist ${ui}"><h2>${IC.clock()}ご注文の履歴</h2>${plan ? `<div class="ho plan"><div class="hoh"><span>${hhmm(plan.at)}</span><em class="st served">${IC.clock()}プラン</em></div>${plan.items.map(x => `<div class="hl"><span>${esc(x.name)}</span><em>×${x.q}</em><b>${yen(x.unit * x.q)}</b></div>`).join('')}</div>` : ''}
    ${l.length ? l.map(o => `<div class="ho ${o.status}"><div class="hoh"><span>${hhmm(o.at)}</span><em class="st ${o.status}">${IC[ST_IC[o.status] || 'check']()}${ST_NAME[o.status] || ''}</em><small>${o.from === 'mobile' ? IC.phone() + 'スマートフォン' : IC.tablet() + 'タブレット'}</small></div>
    ${o.items.map(x => `<div class="hl ${x.done ? 'dn' : ''}"><span>${esc(x.name)}${(x.opts || []).length ? `<small>${esc(optLine(x))}</small>` : ''}${x.done && o.status !== 'served' && o.status !== 'cancel' ? `<u class="dnb">${IC.tray()}できあがり</u>` : ''}</span><em>×${x.q}</em><b>${yen(x.unit * x.q)}</b></div>`).join('')}</div>`).join('') : (plan ? '' : `<p class="none">まだご注文はありません</p>`)}
    ${couponLines().map(c => `<div class="hl cpl"><span>${IC.ticket()}クーポン ${esc(c.name)}</span><em></em><b>-${yen(c.off)}</b></div>`).join('')}<div class="htot"><span>ご注文の合計</span><b>${yen(sessTotal())}</b></div></div>`;
}
/* ---------- プランを選ぶ ---------- */
function planDlg(ui){
  const plans = (S.info && S.info.plans) || [];
  if (!canOrder(ui)) return;
  if (planNow()){ toast('すでにプランをご利用中です'); return; }
  if (!plans.length){ toast('ご利用いただけるプランはありません'); return; }
  const p = S.tdoc.people || {a:1, c:0}, cats = catsOf();
  dialog(`<div class="plandlg ${ui}"><h2>${IC.clock()}食べ放題・飲み放題プラン</h2><p>大人 ${p.a || 0}名・お子さま ${p.c || 0}名でご利用いただけます</p>${plans.map((x, i) => `<button class="planc" data-d="p${i}"><div><b>${esc(x.name)}</b><small>${x.min}分　${(x.cats || []).map(c => esc((cats.find(y => y.id === c) || {}).name || '')).filter(Boolean).join('・')} が対象</small></div><div class="planp"><span>大人 ${yen(x.pa)}</span><span>お子さま ${yen(x.pc)}</span><b>合計 ${yen(x.pa * (p.a || 0) + x.pc * (p.c || 0))}</b></div></button>`).join('')}<div class="btns"><button class="btn gray" data-d="x">やめる</button></div></div>`, async d => {
    if (d === 'x'){ closeDlg(); return; }
    const x = plans[+d.slice(1)]; if (!x) return;
    if (!(await ask(`「${x.name}」をはじめますか？`, 'はじめる', 'もどる', `${x.min}分間、対象の商品が0円になります。料金 ${yen(x.pa * (p.a || 0) + x.pc * (p.c || 0))}`))) return;
    const items = []; if (p.a) items.push({id:'plan', name:`${x.name}（大人）`, unit:x.pa, q:p.a, opts:[], k:'f'}); if (p.c) items.push({id:'plan', name:`${x.name}（お子さま）`, unit:x.pc, q:p.c, opts:[], k:'f'});
    await dbAddOrder(S.store, {table:S.t, session:S.tdoc.session, items, total:items.reduce((s, y) => s + y.unit * y.q, 0), count:0, at:Date.now(), day:dayKey(), status:'served', kind:'plan', from:S.from});
    await dbSetTable(S.store, S.t, {plan:{id:x.id, name:x.name, end:Date.now() + x.min * 60e3, cats:x.cats || []}});
    SFX.ok(); say(`${x.name}を、はじめました`); toast(`${x.name}をはじめました。対象の商品は0円です`, 3500);
  }, ui === 'mob' ? 'sheet' : '');
}
/* ---------- 共通のクリック ---------- */
document.addEventListener('click', async e => {
  if (ROUTE.page !== 't' && ROUTE.page !== 'm') return;
  const t = e.target;
  if (t.closest('[data-bcancel]')){ SFX.tap(); cancelBill(); return; }
  const pp = t.closest('[data-pp]'); if (pp){ const [k, d] = pp.dataset.pp.split(':'); SFX.tap(); if (k === 'a') S.pa = Math.max(0, Math.min(20, S.pa + +d)); else S.pc = Math.max(0, Math.min(20, S.pc + +d)); S.draw(); return; }
  if (t.closest('[data-pstart]')){ startSession(); return; }
  const sp = t.closest('[data-split]'); if (sp){ SFX.tap(); S.split = Math.max(1, Math.min(30, splitN() + +sp.dataset.split)); S.draw(); if ($('#ov.on .rcpt')) $('#ov.on .split').outerHTML = splitHTML(sessTotal()); return; }
  if (t.closest('[data-dobill]')){ closeDlg(); startBill(); return; }
  const sv = t.closest('[data-sv]'); if (sv){ const [k, n] = sv.dataset.sv.split(':'); S.sv[k] = +n; SFX.tap(); S.draw(); return; }
  if (t.closest('[data-svsend]')){ surveySend(false); return; }
  if (t.closest('[data-svskip]')){ surveySend(true); return; }
});
setInterval(() => {
  if (!S.draw || (ROUTE.page !== 't' && ROUTE.page !== 'm')) return;
  const t = S.tdoc, p = t && t.plan;
  if (p && t.session && Date.now() >= p.end && S.planEndNote !== p.end){ S.planEndNote = p.end; SFX.bell(); toast(`${p.name}の時間が終了しました`, 4000); say('プランの時間が終了しました'); S.draw(); return; }
  if ((t && t.lastPaid && !t.session && Date.now() - t.lastPaid < 125000) || planNow() || loState() !== 'open') { if (!$('#ov.on')) S.draw(); }
}, 15000);

/* ---------- 番号入力（メニュー番号・クーポン番号） ---------- */
const couponsOn = () => (S.tdoc && S.tdoc.session && S.tdoc.coupons) || [];
function couponLines(){ let left = sessSub(); return couponsOn().map(c => { const off = Math.min(left, c.type === 'pct' ? Math.floor(sessSub() * c.v / 100) : c.v); left -= off; return {name:c.name, off}; }); }
function couponOff(sub){ let left = sub, off = 0; couponsOn().forEach(c => { const o = Math.min(left, c.type === 'pct' ? Math.floor(sub * c.v / 100) : c.v); left -= o; off += o; }); return off; }
async function couponApply(code){
  const c = ((S.info && S.info.coupons) || []).find(x => String(x.code) === code);
  if (!c) return 'このクーポン番号は、ご利用いただけません';
  if (!S.tdoc || !S.tdoc.session) return 'はじめに、ご来店の人数をお選びください';
  if (couponsOn().some(x => String(x.code) === code)) return 'このクーポンは、すでにご利用中です';
  if (c.min && sessSub() < c.min) return `このクーポンは、${yen(c.min)}以上のご注文でご利用いただけます（ご注文を送信したあとにお使いください）`;
  await dbSetTable(S.store, S.t, {coupons:couponsOn().concat({code:String(c.code), name:c.name, type:c.type, v:c.v})});
  return '';
}
function numDlg(ui){
  let mode = 'menu', v = '', msg = '';
  const draw = () => dialog(`<div class="numdlg ${ui}"><h2>${IC.hash()}番号入力</h2><div class="numtabs"><button class="${mode === 'menu' ? 'on' : ''}" data-d="m:menu">${IC.fork()}メニュー番号</button><button class="${mode === 'cpn' ? 'on' : ''}" data-d="m:cpn">${IC.ticket()}クーポン番号</button></div>
    <p>${mode === 'menu' ? 'メニューに書かれている番号を入力してください' : 'クーポンに書かれている番号を入力してください'}</p><div class="numdisp">${v || '<span>番号</span>'}</div>${msg ? `<p class="numerr">${msg}</p>` : ''}
    <div class="numpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'].map(k => `<button data-d="k${k}">${k === 'C' ? 'クリア' : k}</button>`).join('')}</div>
    <div class="btns"><button class="btn gray" data-d="x">閉じる</button><button class="btn main" data-d="ok" ${v ? '' : 'disabled'}>${IC.check()}決定</button></div></div>`, async d => {
      if (d === 'x'){ closeDlg(); return; }
      if (d.startsWith('m:')){ mode = d.slice(2); v = ''; msg = ''; SFX.tap(); draw(); return; }
      if (d[0] === 'k'){ const k = d.slice(1); SFX.tap(); msg = ''; if (k === 'C') v = ''; else if (k === '←') v = v.slice(0, -1); else if (v.length < 8) v += k; draw(); return; }
      if (d === 'ok'){
        if (mode === 'menu'){ const it = S.items.find(x => String(x.no || '') === v); if (!it){ SFX.err(); msg = `メニュー番号「${v}」は見つかりません`; draw(); return; } if (it.action === 'bill'){ closeDlg(); openBill(ui); return; } if (!canOrder(ui)) return; closeDlg(); itemDlg(it.id, ui); return; }
        const er = await couponApply(v); if (er){ SFX.err(); msg = er; draw(); return; }
        closeDlg(); SFX.ok(); say('クーポンを、ご利用いただけます'); toast('クーポンを適用しました。お会計のときに値引きされます', 3500);
      }
    }, ui === 'mob' ? 'sheet' : '');
  draw();
}
