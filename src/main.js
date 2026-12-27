/* ===================== 画面の切り替え（#/t/店舗ID/01 など） ===================== */
const LOGO = `<svg class="logo" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="16" fill="#ff8a1f"/><path d="M14 30h36a18 18 0 0 1-36 0z" fill="#fff"/><path d="M24 22c0-4 4-4 4-8M33 22c0-4 4-4 4-8" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="20" y="49" width="24" height="4" rx="2" fill="#ffd9b0"/></svg>`;
const cleanId = s => String(s || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
function route(){
  dbStop(); closeDlg(); resetTheme(); if (S.billSub){ busUnsub(S.billSub); S.billSub = ''; }
  const p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  ROUTE = {page:p[0] || '', store:cleanId(p[1]), table:p[2] || ''};
  document.body.className = 'pg-' + (ROUTE.page || 'home');
  if (ROUTE.store) LS.set('toes:store', ROUTE.store);
  const tOK = /^\d{1,2}$/.test(ROUTE.table) && +ROUTE.table > 0;
  if (ROUTE.page === 't' && ROUTE.store && tOK) startTablet(ROUTE.store, +ROUTE.table);
  else if (ROUTE.page === 'm' && ROUTE.store && tOK) startMobile(ROUTE.store, +ROUTE.table);
  else if (ROUTE.page === 'k' && ROUTE.store) startKitchen(ROUTE.store);
  else if (ROUTE.page === 'l' && ROUTE.store) startList(ROUTE.store);
  else if (ROUTE.page === 'a' && ROUTE.store) startAdmin(ROUTE.store);
  else if (ROUTE.page === 'w' && ROUTE.store) startWait(ROUTE.store);
  else { ROUTE.page = ''; homeDraw(); }
}
function homeDraw(){
  document.body.className = 'pg-home';
  const st = LS.get('toes:store', 'nakayoshi'), tb = LS.get('toes:lasttable', '01');
  $('#app').innerHTML = `<div class="home"><div class="hhead">${LOGO}<div><b>T-oes</b><small>なかよし食堂 オーダーシステム</small></div><span class="hver">v${VERSION}</span></div>
    <div class="hstore"><label>${IC.store()}店舗ID<input id="h_store" value="${esc(st)}" maxlength="24" autocapitalize="off"></label><small>同じ店舗IDの端末どうしがつながります（半角英数字）</small></div>
    <div class="hgrid">
      <div class="hcard t"><div class="hci">${IC.tablet()}</div><b>店舗タブレット</b><small>テーブルに置くタブレット</small><div class="hsel"><span>テーブル</span><input id="h_t1" inputmode="numeric" maxlength="2" value="${esc(tb)}"><button class="btn main" data-h="t">${IC.next()}開く</button></div></div>
      <div class="hcard m"><div class="hci">${IC.phone()}</div><b>モバイルオーダー</b><small>お客さまのスマートフォン（タブレットのQRコードからも開けます）</small><div class="hsel"><span>テーブル</span><input id="h_t2" inputmode="numeric" maxlength="2" value="${esc(tb)}"><button class="btn main" data-h="m">${IC.next()}開く</button></div></div>
      <button class="hcard k" data-h="k"><div class="hci">${IC.chef()}</div><b>オーダー受付（厨房）</b><small>届いた注文を確認して、調理・お届け</small></button>
      <button class="hcard l" data-h="l"><div class="hci">${IC.table()}</div><b>注文一覧</b><small>テーブルの状況と、本日の注文</small></button>
      <button class="hcard w" data-h="w"><div class="hci">${IC.ticket()}</div><b>受付機（順番待ち）</b><small>入口に置いて、番号札を発行</small></button>
      <button class="hcard a" data-h="a"><div class="hci">${IC.gear()}</div><b>メニュー・設定</b><small>メニューの登録、お店の設定、端末をつなぐ</small></button>
    </div><p class="hnote">${IC.yen()}お会計は「なかよしレジ」で行います。タブレットまたはスマートフォンで「お会計」を押し、表示されたお会計番号をレジに入力してください</p></div>`;
}
document.addEventListener('click', e => {
  const h = e.target.closest('[data-h]'); if (!h || ROUTE.page) return;
  const st = cleanId($('#h_store').value); if (!st){ SFX.err(); toast('店舗IDを入力してください'); return; }
  LS.set('toes:store', st); SFX.tap();
  const k = h.dataset.h;
  if (k === 't' || k === 'm'){ const v = +($(k === 't' ? '#h_t1' : '#h_t2').value || 0); if (!(v >= 1 && v <= 99)){ SFX.err(); toast('テーブル番号（1〜99）を入力してください'); return; } LS.set('toes:lasttable', tno(v)); location.hash = `#/${k}/${st}/${tno(v)}`; }
  else location.hash = `#/${k}/${st}`;
});
window.addEventListener('hashchange', route);
fsDraw(); route();
checkUpdate(); setInterval(checkUpdate, 10 * 60e3);
