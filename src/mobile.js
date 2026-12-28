/* ===================== モバイルオーダー（お客さまのスマートフォン） ===================== */
const MV = {search:false, q:'', act:'', sheet:''};
function startMobile(store, table){ MV.search = false; MV.q = ''; MV.sheet = ''; startOrder(store, table, 'mobile', mobDraw); }
function mobRow(it){
  return `<button class="mrow ${it.soldout ? 'sold' : ''}" data-mitem="${it.id}"><div class="mpic">${itemPic(it)}${it.soldout ? '<span class="soldb">売り切れ</span>' : ''}${planCovers(it) ? '<span class="planb">放題</span>' : ''}</div>
    <div class="mri"><b>${it.no ? `<u class="mno">No.${esc(it.no)}</u>` : ''}${esc(it.name)}${it.set ? '<u class="msetb">セット</u>' : ''}</b>${it.desc ? `<small>${esc(it.desc)}</small>` : ''}<span>${it.action === 'bill' ? '<em class="tobill">お会計へ</em>' : `<em>${yen(basePrice(it))}</em><i>（税込）</i>`}${it.rank ? `<u class="mrank">${IC.crown()}人気${it.rank}位</u>` : ''}</span></div>${it.soldout ? '' : `<i class="madd">${it.action === 'bill' ? IC.next() : IC.plus()}</i>`}</button>`;
}
function mobDraw(){
  if (ROUTE.page !== 'm') return;
  applyTheme('m', S.info && S.info.mcolor);
  const app = $('#app'), ml = $('#mlist'), sc = ml ? ml.scrollTop : 0, name = (S.info && S.info.name) || DEF_STORE.name;
  const cats = catsOf().filter(c => c.id !== 'rec'), rec = S.items.filter(it => it.rec), n = cartCount(), noSes = !(S.tdoc && S.tdoc.session);
  let body;
  if (billPending()) body = `<div class="mfull">${billCodeHTML('mob')}</div>`;
  else if (justPaid()) body = `<div class="mfull">${thanksHTML('mob')}</div>`;
  else if (noSes) body = `<div class="mfull">${peopleHTML('mob')}</div>`;
  else if (!S.items.length) body = `<div class="mfull">${noMenu()}</div>`;
  else if (MV.q){
    const l = S.items.filter(it => (it.name + (it.desc || '') + (it.en || '') + (it.no || '')).toLowerCase().includes(MV.q.toLowerCase()));
    body = `<main class="mlist wide" id="mlist"><h3 class="msec">${IC.search()}「${esc(MV.q)}」の検索結果</h3>${l.length ? l.map(mobRow).join('') : '<p class="none">見つかりませんでした</p>'}</main>`;
  } else {
    const secs = cats.map(c => ({c, l:S.items.filter(it => it.cat === c.id)})).filter(x => x.l.length);
    if (!MV.act) MV.act = rec.length ? 'rec' : secs.length ? secs[0].c.id : '';
    body = `<div class="mbody"><nav class="mside" id="mside">${rec.length ? `<button class="${MV.act === 'rec' ? 'on' : ''}" data-mcat="rec">${IC.star()}<span>おすすめ</span></button>` : ''}${secs.map(x => `<button class="${MV.act === x.c.id ? 'on' : ''}" data-mcat="${x.c.id}">${IC[x.c.icon || 'fork']()}<span>${esc(x.c.name)}</span></button>`).join('')}</nav>
      <main class="mlist" id="mlist">${(S.info && (S.info.plans || []).length) && !planNow() ? `<button class="mplan" data-mdo="plan">${IC.clock()}<span>食べ放題・飲み放題プラン</span>${IC.next()}</button>` : ''}
      ${rec.length ? `<section id="ms-rec"><h3 class="msec">本日のおすすめ</h3><div class="mrec">${rec.map(it => `<button class="mrc ${it.soldout ? 'sold' : ''}" data-mitem="${it.id}"><div class="mpic">${itemPic(it)}${planCovers(it) ? '<span class="planb">放題</span>' : ''}</div><b>${esc(it.name)}</b><span>${yen(basePrice(it))}<small>（税込）</small></span></button>`).join('')}</div></section>` : ''}
      ${secs.map(x => `<section id="ms-${x.c.id}"><h3 class="msec">${esc(x.c.name)}</h3>${x.l.map(mobRow).join('')}</section>`).join('')}<div class="mpadb"></div></main></div>`;
  }
  const active = !billPending() && !justPaid() && !noSes && S.items.length;
  app.innerHTML = `<div class="mob">
    <header class="mtop"><button class="mic" data-msearch>${IC.search()}</button><button class="mic" data-mdo="num">${IC.hash()}</button><div class="mtt"><b>${esc(S.t)}番</b><small>${esc(name)}</small></div><button class="mic ${LANG === 'en' ? 'on' : ''}" data-mdo="lang">${IC.globe()}</button><button class="mic" data-mhelp>${IC.info()}</button></header>
    ${planNow() ? `<div class="mplanbar">${planChip()}</div>` : ''}${loBanner()}
    ${MV.search ? `<div class="msearch">${IC.search()}<input id="mq" placeholder="料理の名前・番号で探す" value="${esc(MV.q)}"><button data-mqx>${IC.x()}</button></div>` : ''}
    ${body}
    ${active ? `<button class="mfab ${n ? 'has' : ''}" data-mcart>${IC.cart()}${n ? `<i>${n}</i>` : ''}</button>` : ''}
    <footer class="mbar"><button data-mcall>${IC.bell()}<span>呼び出し</span></button><button data-mhist>${IC.receipt()}<span>注文履歴</span><b>${sessOrders().filter(o => o.kind !== 'plan').length}</b></button>
      <button class="mcartb ${n ? 'has' : ''}" data-mcart>${n ? `${IC.cart()}<span>カートを見る<small>${n}点　${yen(cartTotal())}</small></span>` : '<span>カートに<br>商品がありません</span>'}</button></footer></div>`;
  const m2 = $('#mlist'); if (m2){ m2.scrollTop = sc; m2.onscroll = mobSpy; }
  if (MV.search){ const q = $('#mq'); q.oninput = () => { MV.q = q.value.trim(); mobDraw(); const q2 = $('#mq'); if (q2){ q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); } }; }
  langApply(app);
}
function mobSpy(){
  const ml = $('#mlist'); if (!ml) return; let act = '';
  $$('#mlist section').forEach(s => { if (s.offsetTop - ml.offsetTop <= ml.scrollTop + 30) act = s.id.slice(3); });
  if (act && act !== MV.act){ MV.act = act; $$('#mside button').forEach(b => b.classList.toggle('on', b.dataset.mcat === act)); const b = $(`#mside [data-mcat="${act}"]`); if (b) b.scrollIntoView({block:'nearest'}); }
}
function mobCart(){
  MV.sheet = 'cart';
  dialog(`<div class="msheet"><div class="mgrab"></div><h2>${IC.cart()}カート</h2>${S.cart.length ? `<div class="mcl">${S.cart.map((l, i) => `<div class="mcli"><div><b>${esc(l.name)}</b>${l.opts.length ? `<small>${esc(optLine(l))}</small>` : ''}<em>${yen(lineUnit(l) * l.q)}</em></div><div class="qbox sm"><button data-d="q${i}:-1">${IC.minus()}</button><b>${l.q}</b><button data-d="q${i}:1">${IC.plus()}</button></div></div>`).join('')}</div>
    <div class="ctot"><span>合計 ${cartCount()}点</span><b>${yen(cartTotal())}</b></div>${sugHTML()}<button class="btn main big" data-d="send">${IC.send()}注文を確定する</button>` : `<p class="none">${IC.cart()}カートに商品がありません</p>`}<button class="btn gray" data-d="x">閉じる</button></div>`, d => {
      if (d === 'x'){ MV.sheet = ''; closeDlg(); return; }
      if (d.startsWith('sug:')){ MV.sheet = ''; closeDlg(); itemDlg(d.slice(4), 'mob'); return; }
      if (d[0] === 'q'){ const [i, v] = d.slice(1).split(':').map(Number); cartQty(i, v); mobDraw(); mobCart(); return; }
      if (d === 'send'){ MV.sheet = ''; closeDlg(); sendOrder('mob', true); }
    }, 'sheet');
  langApply($('#ov'));
}
function mobHist(){
  MV.sheet = 'hist';
  dialog(`<div class="msheet"><div class="mgrab"></div>${histHTML('mob')}${sessOrders().length ? `<button class="btn pay big" data-d="bill">${IC.receipt()}お会計の明細を見る</button>` : ''}<button class="btn gray" data-d="x">閉じる</button></div>`, d => {
    MV.sheet = ''; closeDlg(); if (d === 'bill') dialog(`<div class="msheet"><div class="mgrab"></div><h2>${IC.receipt()}お会計の明細</h2>${billDetailHTML('mob')}<button class="btn gray" data-d="x">もどる</button></div>`, () => closeDlg(), 'sheet');
    langApply($('#ov'));
  }, 'sheet');
  langApply($('#ov'));
}
function mobHelp(){
  dialog(`<div class="msheet"><div class="mgrab"></div><h2>${IC.info()}ご利用方法</h2><div class="howto mob">${[['fork', '料理を選ぶ'], ['cart', 'カートで確認して注文'], ['receipt', '注文履歴からお会計'], ['yen', 'レジで番号をお伝えください']].map(([ic, tx], i) => `<div><em>${i + 1}</em>${IC[ic]()}<b>${tx}</b></div>`).join('')}</div>
    <div class="mset"><button class="tog ${LANG === 'en' ? 'on' : ''}" data-d="lang">${IC.globe()}English</button><button class="tog ${FURI ? 'on' : ''}" data-d="furi">${IC.furi()}ふりがな</button></div><button class="btn gray" data-d="x">閉じる</button></div>`, d => {
      if (d === 'lang'){ setLang(LANG === 'en' ? 'ja' : 'en'); mobHelp(); return; }
      if (d === 'furi'){ setFuri(!FURI); mobHelp(); return; }
      closeDlg();
    }, 'sheet');
  langApply($('#ov'));
}
document.addEventListener('click', e => {
  if (ROUTE.page !== 'm') return;
  const t = e.target;
  const it = t.closest('[data-mitem]'); if (it){ itemDlg(it.dataset.mitem, 'mob'); langApply($('#ov')); return; }
  const c = t.closest('[data-mcat]'); if (c){ SFX.tap(); const s = $('#ms-' + c.dataset.mcat), ml = $('#mlist'); if (s && ml) ml.scrollTo({top:s.offsetTop - ml.offsetTop, behavior:'smooth'}); MV.act = c.dataset.mcat; $$('#mside button').forEach(b => b.classList.toggle('on', b === c)); return; }
  if (t.closest('[data-mcart]')){ SFX.tap(); mobCart(); return; }
  if (t.closest('[data-mhist]')){ SFX.tap(); mobHist(); return; }
  if (t.closest('[data-mcall]')){ if (!(S.tdoc && S.tdoc.session)){ SFX.err(); toast('はじめに、ご来店の人数をお選びください'); return; } callStaff('mob'); langApply($('#ov')); return; }
  if (t.closest('[data-msearch]')){ SFX.tap(); MV.search = !MV.search; if (!MV.search) MV.q = ''; mobDraw(); const q = $('#mq'); if (q) q.focus(); return; }
  if (t.closest('[data-mqx]')){ MV.search = false; MV.q = ''; mobDraw(); return; }
  if (t.closest('[data-mhelp]')){ SFX.tap(); mobHelp(); return; }
  const d = t.closest('[data-mdo]'); if (!d) return;
  if (d.dataset.mdo === 'plan') planDlg('mob');
  else if (d.dataset.mdo === 'num') numDlg('mob');
  else if (d.dataset.mdo === 'lang'){ SFX.tap(); setLang(LANG === 'en' ? 'ja' : 'en'); }
  langApply($('#ov'));
});
