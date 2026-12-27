/* ===================== 受付機（順番待ち） ===================== */
const WV = {info:null, waits:[], a:2, c:0, step:'top', issued:null, called:new Set(), first:true};
function startWait(store){
  Object.assign(WV, {info:null, waits:[], step:'top', issued:null, called:new Set(), first:true});
  if (!dbInit()){ waitDraw(); return; }
  dbWatchStore(store, d => { WV.info = d; waitDraw(); });
  dbWatch(sref(store).collection('waits').where('day', '==', dayKey()), l => {
    WV.waits = l.sort((a, b) => a.no - b.no);
    l.filter(w => w.st === 'call').forEach(w => { if (!WV.called.has(w.id)){ WV.called.add(w.id); if (!WV.first){ SFX.bell(); say(`受付番号、${w.no}番のお客さま。お席へご案内いたします`); } } });
    WV.first = false; waitDraw();
  }, true);
  waitDraw();
}
function waitDraw(){
  if (ROUTE.page !== 'w') return;
  applyTheme('t', WV.info && WV.info.tcolor);
  const act = WV.waits.filter(w => w.st === 'wait'), calls = WV.waits.filter(w => w.st === 'call'), name = (WV.info && WV.info.name) || DEF_STORE.name;
  let left;
  if (WV.step === 'issued' && WV.issued) left = `<div class="wiss">${IC.ticket('big')}<small>受付番号</small><b>${WV.issued.no}</b><p>番号が呼ばれるまで、お待ちください<br>（大人 ${WV.issued.a}名${WV.issued.c ? `・お子さま ${WV.issued.c}名` : ''}）</p><span>あなたの前に ${Math.max(0, act.filter(w => w.no < WV.issued.no).length)}組 お待ちです</span></div>`;
  else if (WV.step === 'ppl') left = `<div class="ppl tab"><h2>${IC.people()}人数をお選びください</h2><div class="pplrow"><div class="pplc"><b>${IC.people()}大人</b><div class="qbox"><button data-wp="a:-1">${IC.minus()}</button><b>${WV.a}</b><button data-wp="a:1">${IC.plus()}</button></div><small>名</small></div><div class="pplc"><b>${IC.kids()}お子さま</b><div class="qbox"><button data-wp="c:-1">${IC.minus()}</button><b>${WV.c}</b><button data-wp="c:1">${IC.plus()}</button></div><small>名</small></div></div>
    <div class="btns"><button class="btn gray big" data-wgo="top">${IC.back()}もどる</button><button class="btn main big" data-wgo="issue">${IC.ticket()}受付する</button></div></div>`;
  else left = `<div class="wtop">${LOGO}<small>いらっしゃいませ</small><h1>${esc(name)}</h1><p>ご来店ありがとうございます。<br>受付をして、番号が呼ばれるまでお待ちください</p><button class="btn main wbig" data-wgo="ppl">${IC.ticket()}受付する</button><span>ただいま ${act.length}組 お待ちです</span></div>`;
  $('#app').innerHTML = `<div class="wait"><header class="ttop"><b class="wtt">${IC.ticket()}受付</b><div class="marq"><span>${esc((WV.info && WV.info.msg) || DEF_STORE.msg)}</span></div><span class="wclock">${hhmm(Date.now())}</span></header>
    <main class="wmain"><div class="wleft">${left}</div><aside class="wright"><h3>${IC.bell()}お呼び出し中の番号</h3><div class="wcalls">${calls.length ? calls.map(w => `<b>${w.no}</b>`).join('') : '<p class="none">ありません</p>'}</div>
      <h3>${IC.people()}お待ちの番号</h3><div class="wlist">${act.length ? act.map(w => `<span>${w.no}</span>`).join('') : '<p class="none">ありません</p>'}</div></aside></main></div>`;
}
document.addEventListener('click', async e => {
  if (ROUTE.page !== 'w') return;
  const t = e.target;
  const p = t.closest('[data-wp]'); if (p){ const [k, d] = p.dataset.wp.split(':'); SFX.tap(); WV[k] = Math.max(k === 'a' ? 1 : 0, Math.min(20, WV[k] + +d)); waitDraw(); return; }
  const g = t.closest('[data-wgo]'); if (!g) return;
  const a = g.dataset.wgo;
  if (a === 'ppl' || a === 'top'){ SFX.tap(); WV.step = a; waitDraw(); return; }
  if (a === 'issue'){
    const no = WV.waits.reduce((m, w) => Math.max(m, w.no || 0), 0) + 1, w = {no, a:WV.a, c:WV.c, at:Date.now(), day:dayKey(), st:'wait'};
    try { await sref(ROUTE.store).collection('waits').doc(Date.now().toString(36) + uid(3)).set(w); } catch(er){ dbErr(er); SFX.err(); return; }
    WV.issued = w; WV.step = 'issued'; SFX.ok(); say(`受付番号、${no}番です。番号が呼ばれるまで、お待ちください`); waitDraw();
    clearTimeout(WV.t); WV.t = setTimeout(() => { WV.step = 'top'; WV.a = 2; WV.c = 0; waitDraw(); }, 12000);
  }
});
setInterval(() => { if (ROUTE.page === 'w'){ const c = $('.wclock'); if (c) c.textContent = hhmm(Date.now()); } }, 20000);
