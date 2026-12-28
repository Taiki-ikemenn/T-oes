/* ===================== メニュー・設定（管理） ===================== */
const AV = {tab:'menu', items:[], info:null, np:0};
const SAMPLE_IDS = new Set(DEF_ITEMS.map(it => it.id).concat(OLD_SAMPLE_IDS));
const CAT_ICONS = ['star', 'rice', 'noodle', 'bowl', 'drumstick', 'salad', 'kids', 'ice', 'cup', 'fork', 'water', 'sparkle'];
function startAdmin(store){
  Object.assign(AV, {items:[], info:null});
  if (!dbInit()){ admDraw(); return; }
  dbEnsure(store);
  dbWatchStore(store, d => { AV.info = d; if (!$('#ov').classList.contains('on')) admDraw(); });
  dbWatchItems(store, l => { AV.items = l; if (!$('#ov').classList.contains('on')) admDraw(); });
  admDraw();
}
const aCats = () => (AV.info && AV.info.cats) || DEF_STORE.cats;
function admDraw(){
  if (ROUTE.page !== 'a') return;
  const st = ROUTE.store, info = AV.info || DEF_STORE;
  let body;
  if (AV.tab === 'menu'){
    const cats = aCats().filter(c => c.id !== 'rec');
    const other = AV.items.filter(it => !cats.some(c => c.id === it.cat));
    const sec = (name, l) => `<h3 class="asec">${esc(name)}<small>${l.length}品</small></h3>${l.map(it => `<div class="arow ${it.soldout ? 'sold' : ''}"><div class="apic">${itemPic(it)}</div><div class="ainf"><b>${esc(it.name)}</b><small>${it.sub ? esc(it.sub) + '　' : ''}${(it.opts || []).length ? `オプション ${it.opts.length}　` : ''}${(it.allergy || []).length ? 'アレルギー：' + esc(it.allergy.join('・')) : ''}</small></div><em>${yen(it.price)}</em>${it.rec ? `<i class="atag">${IC.star()}</i>` : ''}<button class="tog ${it.soldout ? 'on red' : ''}" data-asold="${it.id}">${it.soldout ? '売り切れ' : '販売中'}</button><button class="btn gray sm" data-aedit="${it.id}">${IC.edit()}編集</button></div>`).join('') || '<p class="none">まだありません</p>'}`;
    body = `<div class="abar"><button class="btn main" data-aedit="">${IC.plus()}メニューを追加</button><span>${AV.items.length}品</span>${AV.items.length ? '' : `<button class="btn gray sm" data-asample>${IC.sparkle()}見本のメニューを読み込む</button>`}${AV.items.some(it => SAMPLE_IDS.has(it.id)) ? `<button class="btn red sm" data-asdel>${IC.trash()}見本のメニューを消す</button>` : ''}</div>
      ${AV.items.length ? cats.map(c => sec(c.name, AV.items.filter(it => it.cat === c.id))).join('') + (other.length ? sec('カテゴリーなし', other) : '') : `<div class="nomenu">${IC.fork('big')}<h2>メニューはまだありません</h2><p>「メニューを追加」から、写真・メニュー名・値段・アレルギーなどを登録してください</p></div>`}`;
  } else if (AV.tab === 'cats'){
    body = `<div class="acats">${aCats().map((c, i) => `<div class="acat"><select data-cic="${i}">${CAT_ICONS.map(k => `<option value="${k}" ${c.icon === k ? 'selected' : ''}>${k}</option>`).join('')}</select><span class="acic">${IC[c.icon || 'fork']()}</span><input data-cnm="${i}" value="${esc(c.name)}" maxlength="10" ${c.id === 'rec' ? 'disabled' : ''}><input data-csub="${i}" value="${esc((c.subs || []).join('、'))}" placeholder="小分類（「、」で区切る）" ${c.id === 'rec' ? 'disabled' : ''}><input data-cen="${i}" class="cen" value="${esc(c.en || '')}" placeholder="英語の名前">${c.id === 'rec' ? '' : `<button class="tog ${catKind(aCats(), c.id) === 'd' ? 'on' : ''}" data-cdr="${i}">${IC.cup()}ドリンク</button>`}
      <button class="mini" data-cup="${i}">${IC.up()}</button><button class="mini" data-cdn="${i}">${IC.down()}</button>${c.id === 'rec' ? '<small>おすすめに設定した商品が並びます</small>' : `<button class="mini red" data-cdel="${i}">${IC.trash()}</button>`}</div>`).join('')}
      <div class="abar"><button class="btn gray" data-cadd>${IC.plus()}カテゴリーを追加</button><button class="btn main" data-csave>${IC.check()}保存</button></div></div>`;
  } else if (AV.tab === 'store'){
    body = `<div class="form aform"><label>お店の名前<input id="s_name" maxlength="20" value="${esc(info.name)}"></label><label>テーブルの数<input id="s_tables" type="number" min="1" max="99" value="${info.tables || 8}"></label>
      <label>タブレットに流れるお知らせ<textarea id="s_msg" maxlength="120">${esc(info.msg || '')}</textarea></label><label>ラストオーダーの時刻（なくてもよい）<input id="s_lo" type="time" value="${esc(info.loTime || '')}"></label><button class="btn main" data-ssave>${IC.check()}保存</button>
      ${[['t', 'tcolor', IC.tablet() + '店舗タブレットの色'], ['m', 'mcolor', IC.phone() + 'モバイルオーダーの色']].map(([k, f, lab]) => `<div class="flab">${lab}</div><div class="colrow">${Object.entries(THEMES[k]).map(([key, [nm, cs]]) => { const c = cs.split(' '); return `<button class="colsw ${(info[f] || THEME_DEF[k]) === key ? 'on' : ''}" data-scol="${f}:${key}"><i><b style="background:${c[0]}"></b><b style="background:${k === 't' ? c[2] : c[5]}"></b><b style="background:${k === 't' ? c[7] : c[2]}"></b></i><span>${nm}</span>${(info[f] || THEME_DEF[k]) === key ? IC.check() : ''}</button>`; }).join('')}</div>`).join('')}
      <small class="ahelp">色は、この店舗IDのすべてのタブレット・スマートフォンに反映されます</small></div>`;
  } else if (AV.tab === 'plan'){
    const plans = info.plans || [], cats = aCats().filter(c => c.id !== 'rec');
    body = `<div class="aform wide"><p class="ahelp">食べ放題・飲み放題のプランです。お客さまがタブレットで選ぶと、時間内は対象カテゴリーの商品が0円になります</p>${plans.map((x, i) => `<div class="pled"><div class="ogh"><input data-pln="${i}" value="${esc(x.name)}" placeholder="例：ドリンク飲み放題"><label>大人<input type="number" data-plpa="${i}" value="${x.pa}">円</label><label>お子さま<input type="number" data-plpc="${i}" value="${x.pc}">円</label><label>時間<input type="number" data-plmin="${i}" value="${x.min}">分</label><button class="mini red" data-pldel="${i}">${IC.trash()}</button></div>
      <div class="plcats">${cats.map(c => `<button class="tog ${(x.cats || []).includes(c.id) ? 'on' : ''}" data-plcat="${i}:${c.id}">${esc(c.name)}</button>`).join('')}</div></div>`).join('') || '<p class="none">プランはまだありません</p>'}
      <div class="abar"><button class="btn gray" data-pladd>${IC.plus()}プランを追加</button><button class="btn main" data-plsave>${IC.check()}保存</button></div></div>`;
  } else if (AV.tab === 'cpn'){
    const cps = info.coupons || [];
    body = `<div class="aform wide"><p class="ahelp">お客さまがタブレット・スマートフォンの「番号入力」→「クーポン番号」で入力すると、お会計から値引きされます</p>${cps.map((x, i) => `<div class="pled"><div class="ogh"><label>番号<input data-cpc="${i}" inputmode="numeric" maxlength="8" value="${esc(x.code)}"></label><input data-cpn="${i}" value="${esc(x.name)}" placeholder="例：100円引き"><button class="tog ${x.type === 'pct' ? '' : 'on'}" data-cpt="${i}:yen">円引き</button><button class="tog ${x.type === 'pct' ? 'on' : ''}" data-cpt="${i}:pct">％引き</button><label><input type="number" data-cpv="${i}" value="${x.v}">${x.type === 'pct' ? '％' : '円'}</label><label>条件<input type="number" data-cpm="${i}" value="${x.min || 0}">円以上</label><button class="mini red" data-cpdel="${i}">${IC.trash()}</button></div></div>`).join('') || '<p class="none">クーポンはまだありません</p>'}
      <div class="abar"><button class="btn gray" data-cpadd>${IC.plus()}クーポンを追加</button><button class="btn main" data-cpsave>${IC.check()}保存</button></div></div>`;
  } else if (AV.tab === 'dev'){
    const n = (info.tables || 8);
    body = `<div class="adev"><p class="ahelp">それぞれの端末で、下のQRコードを読み取るかURLを開いてください。店舗ID：<b>${esc(st)}</b></p>
      <div class="adevs"><div class="adv"><b>${IC.chef()}オーダー受付（厨房）</b><div class="qr">${qrSVG(`${BASE}#/k/${st}`)}</div><a href="#/k/${esc(st)}">開く</a></div><div class="adv"><b>${IC.table()}注文一覧</b><div class="qr">${qrSVG(`${BASE}#/l/${st}`)}</div><a href="#/l/${esc(st)}">開く</a></div><div class="adv"><b>${IC.ticket()}受付機（順番待ち）</b><div class="qr">${qrSVG(`${BASE}#/w/${st}`)}</div><a href="#/w/${esc(st)}">開く</a></div></div>
      <h3 class="asec">${IC.tablet()}店舗タブレット（テーブルごと）</h3><div class="adevs">${Array.from({length:n}, (_, i) => tno(i + 1)).map(t => `<div class="adv"><b>テーブル ${t}</b><div class="qr">${qrSVG(`${BASE}#/t/${st}/${t}`)}</div><a href="#/t/${esc(st)}/${t}">開く</a><small>モバイルオーダーのQRコードは、タブレットに表示されます</small></div>`).join('')}</div></div>`;
  } else {
    body = `<div class="aupd"><div class="abar"><span>現在のバージョン <b>v${VERSION}</b></span><button class="btn main" data-aupd>${IC.upd()}アップデートを確認</button></div><h3 class="asec">アップデートの記録</h3><div id="anotes">${notesHTML(AV.np)}</div></div>`;
  }
  $('#app').innerHTML = `<div class="adm"><header class="khead">${IC.gear()}<b>メニュー・設定</b><small>${esc(info.name)}（店舗ID：${esc(st)}）</small><span class="netinfo">${netDot()}</span><a class="hbtn" href="#/">${IC.home()}</a></header>
    <nav class="ktabs">${[['menu', 'メニュー', 'fork'], ['cats', 'カテゴリー', 'list'], ['store', 'お店の設定', 'store'], ['plan', 'プラン', 'clock'], ['cpn', 'クーポン', 'ticket'], ['dev', '端末をつなぐ', 'link'], ['upd', 'アップデート', 'upd']].map(([k, nm, ic]) => `<button class="${AV.tab === k ? 'on' : ''}" data-atab="${k}">${IC[ic]()}<span>${nm}</span></button>`).join('')}</nav><main class="abody">${body}</main></div>`;
}
/* ---------- メニューの編集 ---------- */
function photoResize(file){
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const m = 420, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); }; im.onerror = rej; im.src = fr.result; }; fr.onerror = rej; fr.readAsDataURL(file); });
}
function itemEdit(id){
  const src = AV.items.find(x => x.id === id), cats = aCats().filter(c => c.id !== 'rec');
  const e = src ? JSON.parse(JSON.stringify(src)) : {id:'m' + Date.now().toString(36) + uid(3), name:'', price:0, cat:cats[0] ? cats[0].id : '', sub:'', art:'curry', img:'', desc:'', note:'', allergy:[], opts:[], rank:0, rec:false, soldout:false, sort:AV.items.length};
  e.allergy = e.allergy || []; e.opts = e.opts || [];
  let showArt = false;
  const collect = () => {
    const v = s => { const x = $(s); return x ? x.value : ''; };
    e.name = v('#e_name').trim(); e.no = v('#e_no').replace(/\D/g, ''); e.kana = v('#e_kana').trim(); e.en = v('#e_en').trim(); e.price = Math.max(0, Math.round(+v('#e_price') || 0)); e.cat = v('#e_cat'); e.sub = v('#e_sub'); e.desc = v('#e_desc').trim(); e.note = v('#e_note').trim();
    e.opts.forEach((g, gi) => { g.name = v(`[data-ogn="${gi}"]`).trim(); g.ch.forEach((c, ci) => { c.n = v(`[data-ocn="${gi}:${ci}"]`).trim(); c.p = Math.round(+v(`[data-ocp="${gi}:${ci}"]`) || 0); c.it = v(`[data-oci="${gi}:${ci}"]`) || ''; }); });
  };
  const draw = () => {
    const cat = cats.find(c => c.id === e.cat), subs = cat ? cat.subs || [] : [];
    dialog(`<div class="iedit"><h2>${IC.edit()}${src ? 'メニューを編集' : 'メニューを追加'}</h2>
      <div class="ie2"><div class="iephoto"><div class="ipic">${itemPic(e)}</div><label class="btn gray sm">${IC.photo()}写真を選ぶ<input type="file" accept="image/*" id="e_file" hidden></label>${e.img ? `<button class="btn gray sm" data-d="noimg">${IC.trash()}写真を消す</button>` : ''}<button class="btn gray sm" data-d="art">${IC.sparkle()}${e.img ? '絵にする' : '絵を選ぶ'}</button></div>
      <div class="form"><label>メニュー名<input id="e_name" maxlength="24" value="${esc(e.name)}" placeholder="例：カレーライス"></label><div class="frow"><label>メニュー番号<input id="e_no" inputmode="numeric" maxlength="6" value="${esc(e.no || '')}" placeholder="例：12"></label><label>ふりがな（読み）<input id="e_kana" maxlength="40" value="${esc(e.kana || '')}" placeholder="例：かれーらいす"></label></div><label>英語の名前（なくてもよい）<input id="e_en" maxlength="40" value="${esc(e.en || '')}" placeholder="例：Curry rice"></label><label>値段（税込）<input id="e_price" type="number" min="0" max="99999" value="${e.price}"></label>
        <label>カテゴリー<select id="e_cat">${cats.map(c => `<option value="${c.id}" ${c.id === e.cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        ${subs.length ? `<label>小分類<select id="e_sub"><option value="">なし</option>${subs.map(s => `<option ${s === e.sub ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>` : ''}</div></div>
      ${showArt ? `<div class="artpick">${FOOD_KEYS.map(k => `<button class="${!e.img && e.art === k ? 'on' : ''}" data-d="a:${k}">${foodSVG(k)}<small>${FOOD_NAMES[k] || ''}</small></button>`).join('')}</div>` : ''}
      <div class="form"><label>説明<textarea id="e_desc" maxlength="80" placeholder="例：じっくり煮込んだカレーです">${esc(e.desc)}</textarea></label>
        <div class="flab">${IC.info()}アレルギー（含まれるものを選択）</div><div class="algpick">${ALLERGENS.map(a => `<button class="${e.allergy.includes(a) ? 'on' : ''}" data-d="al:${a}">${esc(a)}</button>`).join('')}</div>
        <label>その他のお知らせ<input id="e_note" maxlength="60" value="${esc(e.note)}" placeholder="例：辛いです／お時間がかかります"></label>
        <div class="flab">${IC.list()}オプション（サイズ・トッピングなど）</div>
        ${e.opts.map((g, gi) => `<div class="oged"><div class="ogh"><input data-ogn="${gi}" value="${esc(g.name)}" placeholder="例：サイズ"><button class="tog ${g.type === 'one' ? 'on' : ''}" data-d="ot:${gi}">${g.type === 'one' ? '1つ選ぶ' : 'いくつでも'}</button><button class="tog ${g.req ? 'on' : ''}" data-d="or:${gi}">${g.req ? '必ず選ぶ' : '選ばなくてもよい'}</button><button class="mini red" data-d="od:${gi}">${IC.trash()}</button></div>
          ${g.ch.map((c, ci) => `<div class="ocr"><input data-ocn="${gi}:${ci}" value="${esc(c.n)}" placeholder="例：大盛り"><span>＋</span><input data-ocp="${gi}:${ci}" type="number" value="${c.p}"><span>円</span><select data-oci="${gi}:${ci}" title="写真"><option value="">写真なし</option>${AV.items.filter(x => x.id !== e.id).map(x => `<option value="${x.id}" ${c.it === x.id ? 'selected' : ''}>${esc(x.name)}の写真</option>`).join('')}</select><button class="mini" data-d="ocd:${gi}:${ci}">${IC.x()}</button></div>`).join('')}<button class="btn gray sm" data-d="oca:${gi}">${IC.plus()}選択肢を追加</button></div>`).join('')}
        <button class="btn gray sm" data-d="oga">${IC.plus()}オプションを追加</button>
        <div class="flab">${IC.star()}表示</div><div class="ierow"><button class="tog ${e.rec ? 'on' : ''}" data-d="rec">${IC.star()}おすすめ</button><button class="tog ${e.sug ? 'on' : ''}" data-d="sug">${IC.sparkle()}ご一緒にいかが</button><button class="tog ${e.set ? 'on' : ''}" data-d="set">${IC.list()}セット（順番に選ぶ）</button>${[0, 1, 2, 3].map(r => `<button class="tog ${(e.rank || 0) === r ? 'on' : ''}" data-d="rk:${r}">${r ? IC.crown() + '人気' + r + '位' : '順位なし'}</button>`).join('')}<button class="tog ${e.soldout ? 'on red' : ''}" data-d="so">${e.soldout ? '売り切れ' : '販売中'}</button></div></div>
      <div class="btns">${src ? `<button class="btn red" data-d="del">${IC.trash()}削除</button>` : ''}<button class="btn gray" data-d="x">やめる</button><button class="btn main" data-d="save">${IC.check()}保存</button></div></div>`, onD);
    const f = $('#e_file'); if (f) f.onchange = async () => { if (!f.files[0]) return; collect(); try { e.img = await photoResize(f.files[0]); } catch(er){ toast('写真を読み込めませんでした'); } draw(); };
    const c = $('#e_cat'); if (c) c.onchange = () => { collect(); e.sub = ''; draw(); };
  };
  const onD = async (d, b) => {
    if (d === 'x'){ closeDlg(); admDraw(); return; }
    collect();
    if (d === 'noimg') e.img = '';
    else if (d === 'art') showArt = !showArt;
    else if (d.startsWith('a:')){ e.art = d.slice(2); e.img = ''; }
    else if (d.startsWith('al:')){ const a = d.slice(3); e.allergy = e.allergy.includes(a) ? e.allergy.filter(x => x !== a) : e.allergy.concat(a); }
    else if (d === 'oga') e.opts.push({id:'o' + uid(5), name:'', type:'one', req:true, ch:[{n:'', p:0}]});
    else if (d.startsWith('ot:')){ const g = e.opts[+d.slice(3)]; g.type = g.type === 'one' ? 'multi' : 'one'; }
    else if (d.startsWith('or:')){ const g = e.opts[+d.slice(3)]; g.req = !g.req; }
    else if (d.startsWith('od:')) e.opts.splice(+d.slice(3), 1);
    else if (d.startsWith('oca:')) e.opts[+d.slice(4)].ch.push({n:'', p:0});
    else if (d.startsWith('ocd:')){ const [gi, ci] = d.slice(4).split(':').map(Number); e.opts[gi].ch.splice(ci, 1); }
    else if (d === 'rec') e.rec = !e.rec;
    else if (d === 'sug') e.sug = !e.sug;
    else if (d === 'set') e.set = !e.set;
    else if (d.startsWith('rk:')) e.rank = +d.slice(3);
    else if (d === 'so') e.soldout = !e.soldout;
    else if (d === 'del'){ if (await ask(`「${e.name || 'このメニュー'}」を削除しますか？`, '削除する', 'もどる')){ await dbDelItem(ROUTE.store, e.id); toast('削除しました'); admDraw(); } else draw(); return; }
    else if (d === 'save'){
      if (!e.name){ SFX.err(); toast('メニュー名を入力してください'); return; }
      if (e.no && AV.items.some(x => x.id !== e.id && String(x.no || '') === e.no)){ SFX.err(); toast(`メニュー番号 ${e.no} は、ほかのメニューで使われています`); return; }
      e.opts = e.opts.filter(g => g.name && g.ch.some(c => c.n)).map(g => Object.assign(g, {ch:g.ch.filter(c => c.n)}));
      await dbSaveItem(ROUTE.store, e); SFX.ok(); closeDlg(); toast('保存しました'); admDraw(); return;
    }
    draw();
  };
  draw();
}
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'a') return;
  const t = e.target, st = ROUTE.store;
  const tb = t.closest('[data-atab]'); if (tb){ SFX.tap(); AV.tab = tb.dataset.atab; admDraw(); return; }
  const ed = t.closest('[data-aedit]'); if (ed){ SFX.tap(); itemEdit(ed.dataset.aedit); return; }
  const so = t.closest('[data-asold]'); if (so){ const it = AV.items.find(x => x.id === so.dataset.asold); if (it){ SFX.tap(); dbSaveItem(st, Object.assign({}, it, {soldout:!it.soldout})); } return; }
  if (t.closest('[data-asample]')){ if (await ask(`見本のメニュー（${DEF_ITEMS.length}品）を読み込みますか？`, '読み込む', 'やめる', 'カテゴリーも見本の内容（メインフード・サイドメニュー・デザート・ドリンク・サービス）になります。あとから編集・削除できます')){ try { await dbSample(st); toast('見本のメニューを読み込みました'); } catch(er){ dbErr(er); } } return; }
  if (t.closest('[data-aupd]')){ checkUpdate(true); return; }
  if (t.closest('[data-asdel]')){ const l = AV.items.filter(it => SAMPLE_IDS.has(it.id)); if (await ask(`見本のメニュー（${l.length}品）を消しますか？`, '消す', 'やめる', 'ご自分で追加したメニューは残ります')){ const b = DB.fs.batch(); l.forEach(it => b.delete(sref(st).collection('items').doc(it.id))); try { await b.commit(); SFX.ok(); toast('見本のメニューを消しました'); } catch(er){ dbErr(er); } } return; }
  /* プラン */
  const plRead = () => { const l = JSON.parse(JSON.stringify((AV.info && AV.info.plans) || [])); l.forEach((x, i) => { const g = k => $(`[data-${k}="${i}"]`); if (g('pln')) x.name = g('pln').value.trim() || 'プラン'; if (g('plpa')) x.pa = Math.max(0, +g('plpa').value || 0); if (g('plpc')) x.pc = Math.max(0, +g('plpc').value || 0); if (g('plmin')) x.min = Math.max(1, Math.min(600, +g('plmin').value || 60)); }); return l; };
  if (t.closest('[data-pladd]')){ const l = plRead(); l.push({id:'p' + uid(5), name:'ドリンク飲み放題', pa:500, pc:300, min:60, cats:aCats().filter(c => catKind(aCats(), c.id) === 'd').map(c => c.id)}); await dbSaveStore(st, {plans:l}); return; }
  const pld = t.closest('[data-pldel]'); if (pld){ const l = plRead(); l.splice(+pld.dataset.pldel, 1); await dbSaveStore(st, {plans:l}); return; }
  const plc = t.closest('[data-plcat]'); if (plc){ const [i, c] = plc.dataset.plcat.split(':'), l = plRead(), x = l[+i]; x.cats = (x.cats || []).includes(c) ? x.cats.filter(y => y !== c) : (x.cats || []).concat(c); await dbSaveStore(st, {plans:l}); return; }
  if (t.closest('[data-plsave]')){ await dbSaveStore(st, {plans:plRead()}); SFX.ok(); toast('保存しました'); return; }
  /* クーポン */
  const cpRead = () => { const l = JSON.parse(JSON.stringify((AV.info && AV.info.coupons) || [])); l.forEach((x, i) => { const g = k => $(`[data-${k}="${i}"]`); if (g('cpc')) x.code = g('cpc').value.replace(/\D/g, '') || x.code; if (g('cpn')) x.name = g('cpn').value.trim() || 'クーポン'; if (g('cpv')) x.v = Math.max(0, +g('cpv').value || 0); if (g('cpm')) x.min = Math.max(0, +g('cpm').value || 0); }); return l; };
  if (t.closest('[data-cpadd]')){ const l = cpRead(); let code; do { code = String(Math.floor(1000 + Math.random() * 9000)); } while (l.some(x => x.code === code)); l.push({code, name:'100円引き', type:'yen', v:100, min:0}); await dbSaveStore(st, {coupons:l}); return; }
  const cpd = t.closest('[data-cpdel]'); if (cpd){ const l = cpRead(); l.splice(+cpd.dataset.cpdel, 1); await dbSaveStore(st, {coupons:l}); return; }
  const cpt = t.closest('[data-cpt]'); if (cpt){ const [i, ty] = cpt.dataset.cpt.split(':'), l = cpRead(); l[+i].type = ty; await dbSaveStore(st, {coupons:l}); return; }
  if (t.closest('[data-cpsave]')){ const l = cpRead(), codes = l.map(x => x.code); if (new Set(codes).size !== codes.length){ SFX.err(); toast('同じクーポン番号が2つあります'); return; } await dbSaveStore(st, {coupons:l}); SFX.ok(); toast('保存しました'); return; }
  const np = t.closest('[data-d^="np"]'); if (np && $('#anotes')){ AV.np = +np.dataset.d.slice(2); $('#anotes').innerHTML = notesHTML(AV.np); return; }
  const sc = t.closest('[data-scol]'); if (sc){ const [f, key] = sc.dataset.scol.split(':'); SFX.tap(); await dbSaveStore(st, {[f]:key}); toast('色を変更しました'); return; }
  if (t.closest('[data-ssave]')){ const name = $('#s_name').value.trim() || DEF_STORE.name, tables = Math.max(1, Math.min(99, +$('#s_tables').value || 8)); await dbSaveStore(st, {name, tables, msg:$('#s_msg').value.trim(), loTime:$('#s_lo').value || ''}); SFX.ok(); toast('保存しました'); return; }
  /* カテゴリー */
  const cats = () => { const l = JSON.parse(JSON.stringify(aCats())); $$('[data-cnm]').forEach(x => { const i = +x.dataset.cnm; if (l[i] && l[i].id !== 'rec') l[i].name = x.value.trim() || l[i].name; }); $$('[data-csub]').forEach(x => { const i = +x.dataset.csub; if (l[i] && l[i].id !== 'rec') l[i].subs = x.value.split(/[、,，]/).map(s => s.trim()).filter(Boolean).slice(0, 8); }); $$('[data-cic]').forEach(x => { const i = +x.dataset.cic; if (l[i]) l[i].icon = x.value; }); $$('[data-cen]').forEach(x => { const i = +x.dataset.cen; if (l[i]) l[i].en = x.value.trim(); }); return l; };
  const saveCats = async l => { await dbSaveStore(st, {cats:l}); };
  const up = t.closest('[data-cup]'), dn = t.closest('[data-cdn]'), dl = t.closest('[data-cdel]');
  if (up || dn){ const l = cats(), i = +(up ? up.dataset.cup : dn.dataset.cdn), j = up ? i - 1 : i + 1; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; await saveCats(l); return; }
  if (dl){ const l = cats(), i = +dl.dataset.cdel; if (!(await ask(`カテゴリー「${l[i].name}」を削除しますか？`, '削除する', 'もどる', 'このカテゴリーのメニューは「カテゴリーなし」になります'))) return; l.splice(i, 1); await saveCats(l); return; }
  const cdr = t.closest('[data-cdr]'); if (cdr){ const l = cats(), i = +cdr.dataset.cdr; l[i].drink = catKind(l, l[i].id) !== 'd'; await saveCats(l); return; }
  if (t.closest('[data-cadd]')){ const l = cats(); l.push({id:'c' + uid(5), name:'新しいカテゴリー', icon:'fork', subs:[]}); await saveCats(l); return; }
  if (t.closest('[data-csave]')){ await saveCats(cats()); SFX.ok(); toast('保存しました'); }
});
document.addEventListener('change', e => { if (ROUTE.page === 'a' && e.target.matches('[data-cic]')){ const s = e.target.nextElementSibling; if (s) s.innerHTML = IC[e.target.value](); } });
