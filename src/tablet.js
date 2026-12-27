/* ===================== 店舗タブレット ===================== */
const TV = {view:'top', cat:'rec', sub:'', list:true, taps:0};
function startTablet(store, table){
  TV.view = 'top'; TV.cat = 'rec'; TV.sub = '';
  startOrder(store, table, 'tablet', tabDraw);
}
function tabDraw(){
  if (ROUTE.page !== 't') return;
  applyTheme('t', S.info && S.info.tcolor);
  const app = $('#app'), sc = $('#tgrid') ? $('#tgrid').scrollTop : 0, name = (S.info && S.info.name) || DEF_STORE.name;
  const pending = billPending(), paidNow = justPaid();
  let view = pending ? 'billing' : paidNow ? 'paid' : TV.view;
  const cats = catsOf(), cat = cats.find(c => c.id === TV.cat) || cats[0];
  let main;
  if (view === 'billing') main = billCodeHTML('tab');
  else if (view === 'paid') main = thanksHTML('tab');
  else if (view === 'top') main = tabTop(name);
  else if (view === 'hist') main = `<div class="tscroll">${histHTML('tab')}</div>`;
  else if (view === 'bill') main = `<div class="tscroll"><div class="tbill"><h2>${IC.receipt()}お会計</h2>${histHTML('tab').replace(/<h2>.*?<\/h2>/, '')}<button class="btn pay big" data-tdo="startbill">${IC.yen()}お会計する</button><p class="cnote">お会計は、なかよしレジで行います</p></div></div>`;
  else {
    const list = itemsOf(cat.id, TV.sub);
    main = !S.items.length ? noMenu() : `<div class="tgrid" id="tgrid">${list.length ? list.map(it => tabCard(it)).join('') : '<p class="none">このカテゴリーには商品がありません</p>'}</div>`;
  }
  const lines = S.cart.map((l, i) => `<div class="tl"><div class="tln"><b>${esc(l.name)}</b>${l.opts.length ? `<small>${esc(optLine(l))}</small>` : ''}<em>${yen(l.unit * l.q)}</em></div><div class="tlq"><button data-tq="${i}:-1">${IC.minus()}</button><b>${l.q}</b><button data-tq="${i}:1">${IC.plus()}</button></div></div>`).join('');
  app.innerHTML = `<div class="tabl ${TV.list ? '' : 'nolist'}">
    <header class="ttop"><span class="tsig">${IC.wifi()}${IC.battery()}</span><button class="tno" data-tno><small>テーブル</small><b>${esc(S.t)}</b></button>
      <div class="marq"><span>${esc((S.info && S.info.msg) || DEF_STORE.msg)}</span></div>
      <button class="tbtn" data-tdo="call">${IC.bell()}<span>店員呼出</span></button><button class="tbtn" data-tdo="qr">${IC.qr()}<span>スマホで注文</span></button></header>
    <nav class="tcats">${cats.map(c => `<button class="${view === 'menu' && TV.cat === c.id ? 'on' : ''}" data-tcat="${c.id}">${IC[c.icon || 'fork']()}<span>${esc(c.name)}</span></button>`).join('')}</nav>
    <nav class="tsubs">${view === 'menu' ? (cat.subs || []).length ? ['', ...cat.subs].map(s => `<button class="${TV.sub === s ? 'on' : ''}" data-tsub="${esc(s)}">${s ? esc(s) : 'すべて'}</button>`).join('') : `<span class="tsubt">${IC[cat.icon || 'fork']()}${esc(cat.name)}</span>` : `<span class="tsubt">${IC.store()}${esc(name)}</span>`}</nav>
    <main class="tmain">${main}</main>
    <aside class="tlist"><button class="tlh" data-tlist>${IC.list()}<span>ご注文リスト</span><em>${cartCount()}</em>${IC[TV.list ? 'next' : 'back']()}</button>
      <div class="tlb">${lines || `<p class="tlnone">${IC.cart()}<span>商品を選ぶと、<br>ここに表示されます</span></p>`}</div>
      <div class="tlt"><span>合計 ${cartCount()}点</span><b>${yen(cartTotal())}</b></div><button class="tlclr" data-tdo="clr">${IC.trash()}リスト全取消</button></aside>
    <footer class="tbar">
      <button class="${view === 'top' ? 'on' : ''}" data-tview="top">${IC.home()}<span>TOP</span></button>
      <button class="${view === 'menu' ? 'on' : ''}" data-tview="menu">${IC.pen()}<span>注文</span></button>
      <button class="${view === 'hist' ? 'on' : ''}" data-tview="hist">${IC.clock()}<span>りれき</span>${sessOrders().length ? `<i>${sessOrders().length}</i>` : ''}</button>
      <button class="${view === 'bill' || view === 'billing' ? 'on' : ''}" data-tview="bill">${IC.yen()}<span>お会計</span></button>
      <button class="tsend" data-tdo="send" ${S.cart.length && !pending ? '' : 'disabled'}>${IC.send()}<span>注文送信</span>${cartCount() ? `<i>${cartCount()}</i>` : ''}</button></footer></div>`;
  const g = $('#tgrid'); if (g) g.scrollTop = sc;
}
function tabCard(it){
  return `<button class="tcard ${it.soldout ? 'sold' : ''}" data-titem="${it.id}">${it.rank ? `<span class="crown r${it.rank}">${IC.crown()}<b>${it.rank}</b></span>` : ''}${it.rec && !it.rank ? `<span class="recb">${IC.star()}おすすめ</span>` : ''}
    <div class="tpic">${itemPic(it)}${it.soldout ? '<span class="soldb">売り切れ</span>' : ''}</div><div class="tci"><b>${esc(it.name)}</b><span><em>${yen(it.price)}</em><small>（税込）</small></span></div>${(it.opts || []).length ? `<i class="optb">${IC.list()}</i>` : ''}</button>`;
}
function tabTop(name){
  const rec = S.items.filter(it => it.rec).slice(0, 6);
  return `<div class="tscroll"><div class="ttopv"><div class="welcome"><div><small>いらっしゃいませ</small><h1>${esc(name)}</h1><p>お好きな料理をお選びください。<br>「注文送信」を押すと、キッチンにご注文が届きます</p>
      <button class="btn main big" data-tview="menu">${IC.pen()}注文をはじめる</button></div>
      <div class="tqr"><div class="qr">${qrSVG(mobileURL(S.store, S.t))}</div><b>${IC.phone()}スマートフォンでも注文できます</b><small>カメラで読み取ってください</small></div></div>
    ${rec.length ? `<h3 class="sect">${IC.star()}本日のおすすめ</h3><div class="trec">${rec.map(it => tabCard(it)).join('')}</div>` : ''}
    <h3 class="sect">${IC.info()}ご利用方法</h3><div class="howto">${[['fork', '料理を選ぶ', '写真をタッチして、数やオプションを選びます'], ['list', 'リストを確認', '右側のリストで、数を変更できます'], ['send', '注文送信', '「注文送信」を押すと、キッチンに届きます'], ['yen', 'お会計', '「お会計」を押して、番号をレジでお伝えください']].map(([ic, t, d], i) => `<div><em>${i + 1}</em>${IC[ic]()}<b>${t}</b><small>${d}</small></div>`).join('')}</div></div></div>`;
}
function tabSettings(){
  dialog(`<h2>${IC.gear()}タブレットの設定</h2><div class="form"><label>テーブル番号<input id="stno" inputmode="numeric" maxlength="2" value="${esc(S.t)}"></label>
    <label class="row">音<button class="tog ${SET.sound ? 'on' : ''}" data-d="snd">${SET.sound ? 'オン' : 'オフ'}</button></label><label class="row">声<button class="tog ${SET.voice ? 'on' : ''}" data-d="vc">${SET.voice ? 'オン' : 'オフ'}</button></label>
    <label class="row">音量<input type="range" id="svol" min="0" max="100" value="${SET.vol}"></label></div>
    <div class="btns"><button class="btn gray" data-d="home">${IC.home()}最初の画面へ</button><button class="btn gray" data-d="upd">${IC.upd()}アップデートを確認</button><button class="btn main" data-d="ok">${IC.check()}保存</button></div>`, d => {
      if (d === 'snd'){ SET.sound = !SET.sound; saveSet(); tabSettings(); return; }
      if (d === 'vc'){ SET.voice = !SET.voice; saveSet(); tabSettings(); return; }
      if (d === 'upd'){ checkUpdate(true); return; }
      if (d === 'home'){ closeDlg(); location.hash = '#/'; return; }
      if (d === 'ok'){ const v = +($('#stno').value || 0); SET.vol = +$('#svol').value; saveSet(); closeDlg(); if (v >= 1 && v <= 99 && tno(v) !== S.t) location.hash = `#/t/${encodeURIComponent(S.store)}/${tno(v)}`; }
    });
}
document.addEventListener('click', e => {
  if (ROUTE.page !== 't') return;
  const t = e.target;
  const c = t.closest('[data-tcat]'); if (c){ SFX.tap(); TV.cat = c.dataset.tcat; TV.sub = ''; TV.view = 'menu'; tabDraw(); const g = $('#tgrid'); if (g) g.scrollTop = 0; return; }
  const sb = t.closest('[data-tsub]'); if (sb){ SFX.tap(); TV.sub = sb.dataset.tsub; tabDraw(); return; }
  const it = t.closest('[data-titem]'); if (it){ itemDlg(it.dataset.titem, 'tab'); return; }
  const q = t.closest('[data-tq]'); if (q){ const [i, d] = q.dataset.tq.split(':').map(Number); cartQty(i, d); tabDraw(); return; }
  const v = t.closest('[data-tview]'); if (v){ SFX.tap(); TV.view = v.dataset.tview; tabDraw(); return; }
  if (t.closest('[data-tlist]')){ SFX.tap(); TV.list = !TV.list; tabDraw(); return; }
  if (t.closest('[data-tno]')){ TV.taps++; clearTimeout(TV.tt); TV.tt = setTimeout(() => TV.taps = 0, 1500); if (TV.taps >= 5){ TV.taps = 0; tabSettings(); } return; }
  const d = t.closest('[data-tdo]'); if (!d) return;
  const a = d.dataset.tdo;
  if (a === 'send') sendOrder('tab');
  else if (a === 'call') callStaff();
  else if (a === 'clr'){ if (!S.cart.length) return; ask('リストの商品をすべて取り消しますか？', '取り消す', 'もどる').then(y => { if (y){ cartClear(); SFX.del(); tabDraw(); } }); }
  else if (a === 'qr'){ SFX.tap(); dialog(`<div class="qrdlg"><h2>${IC.phone()}スマートフォンで注文</h2><div class="qr">${qrSVG(mobileURL(S.store, S.t))}</div><p>スマートフォンのカメラで読み取ると、テーブル ${esc(S.t)} のご注文ができます</p><button class="btn main" data-d="x">閉じる</button></div>`, () => closeDlg()); }
  else if (a === 'startbill') startBill();
});
