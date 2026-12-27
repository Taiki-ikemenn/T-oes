/* ===================== 共通 ===================== */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const yen = n => '¥' + Math.round(n || 0).toLocaleString();
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const LS = {get:(k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } }, set:(k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }};
const SET = Object.assign({sound:true, voice:true, vol:80}, LS.get('toes:set', {}));
const saveSet = () => LS.set('toes:set', SET);
const uid = n => Math.random().toString(36).slice(2, 2 + (n || 10));
const pad2 = n => String(n).padStart(2, '0');
const dayKey = t => { const d = new Date(t || Date.now()); return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`; };
const hhmm = t => { const d = new Date(t); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const tno = t => pad2(t);
const BASE = location.origin + location.pathname;
let ROUTE = {};
function toast(t, ms){ const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms || 2000); }
function dialog(html, onClick, cls){ const ov = $('#ov'), fresh = !ov.classList.contains('on'); ov.className = 'on ' + (cls || '') + (fresh ? ' fresh' : ''); ov.innerHTML = `<div class="dlg">${html}</div>`; ov.onclick = e => { if (e.target === ov && ov.dataset.soft){ closeDlg(); return; } const b = e.target.closest('[data-d]'); if (b && onClick) onClick(b.dataset.d, b, e); }; ov.dataset.soft = ''; return ov.firstChild; }
function closeDlg(){ const ov = $('#ov'); ov.className = ''; ov.innerHTML = ''; ov.onclick = null; }
function ask(msg, yes, no, sub){ return new Promise(r => dialog(`<h2>${msg}</h2>${sub ? `<p>${sub}</p>` : ''}<div class="btns"><button class="btn gray" data-d="n">${no || 'いいえ'}</button><button class="btn main" data-d="y">${yes || 'はい'}</button></div>`, d => { closeDlg(); r(d === 'y'); })); }
/* ---------- 音・声 ---------- */
let AC = null;
function ac(){ if (!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type, vol){ const a = ac(); if (!a || !SET.sound) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; const v = Math.max(.0002, (vol || .12) * (SET.vol / 100)); g.gain.setValueAtTime(v, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + dur); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05); }
const SFX = {
  tap:() => tone(900, 0, .06, 'sine', .1),
  add:() => { tone(1046, 0, .08, 'sine', .12); tone(1568, .07, .12, 'sine', .1); },
  del:() => tone(500, 0, .1, 'triangle', .1),
  send:() => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .08, .16, 'sine', .12)); },
  err:() => { tone(330, 0, .16, 'square', .06); tone(260, .18, .22, 'square', .06); },
  bell:() => { tone(1318, 0, .5, 'sine', .14); tone(1046, .25, .7, 'sine', .14); },
  order:() => { [659, 784, 988, 1318].forEach((f, i) => tone(f, i * .14, .3, 'triangle', .14)); },
  ok:() => { tone(1046, 0, .12, 'sine', .12); tone(1318, .12, .12, 'sine', .12); tone(1568, .24, .25, 'sine', .12); }
};
function say(t){
  if (!SET.voice || !window.speechSynthesis) return;
  let lang = 'ja-JP'; if (typeof langOn === 'function' && langOn() && LANG === 'en'){ const e = tr(t); if (e){ t = e; lang = 'en-US'; } }
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = 1.02; u.volume = SET.vol / 100; const v = speechSynthesis.getVoices().find(v => lang === 'en-US' ? /^en/i.test(v.lang) : /ja/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch(e){}
}
/* ---------- QRコード ---------- */
function qrSVG(text){
  if (typeof qrcode !== 'function') return '<div class="noqr">QRコードを表示できません</div>';
  const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:6, margin:2, scalable:true});
}
const mobileURL = (store, table) => `${BASE}#/m/${encodeURIComponent(store)}/${tno(table)}`;
/* ---------- アップデート ---------- */
const UPD = {latest:null};
async function checkUpdate(manual){
  try {
    const r = await fetch('version.json?t=' + Date.now(), {cache:'no-store'}); if (!r.ok) throw 0;
    const j = await r.json(); UPD.latest = j;
    if (j.version && j.version !== VERSION){ $('#upd').innerHTML = `${IC.upd()}<span>新しいバージョン v${esc(j.version)} があります</span><button class="btn main" data-upd="go">アップデート</button><button class="updx" data-upd="x">${IC.x()}</button>`; $('#upd').classList.add('on'); return true; }
    if (manual) toast(`最新の状態です（v${VERSION}）`);
  } catch(e){ if (manual) toast('アップデートを確認できませんでした'); }
  return false;
}
function doUpdate(){
  const v = UPD.latest && UPD.latest.version || Date.now();
  try { if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))); } catch(e){}
  location.replace(location.pathname + '?v=' + encodeURIComponent(v) + location.hash);
}
function notesHTML(page){
  const per = 5, pages = Math.max(1, Math.ceil(NOTES.length / per)), p = Math.min(pages - 1, page || 0);
  return `<div class="notes">${NOTES.slice(p * per, p * per + per).map(([v, d, t]) => `<div class="note"><b>v${esc(v)}</b><small>${esc(d)}</small><p>${esc(t)}</p></div>`).join('')}</div>${pages > 1 ? `<div class="pager">${Array.from({length:pages}, (_, i) => `<button class="${i === p ? 'on' : ''}" data-d="np${i}">${i + 1}</button>`).join('')}</div>` : ''}`;
}
document.addEventListener('click', e => { const u = e.target.closest('[data-upd]'); if (!u) return; if (u.dataset.upd === 'go') doUpdate(); else $('#upd').classList.remove('on'); });
document.addEventListener('pointerdown', () => ac(), {once:true});
/* ---------- 全画面 ---------- */
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function fsDraw(){ const b = $('#fsbtn'); if (b) b.innerHTML = fsEl() ? IC.unfull() : IC.full(); }
async function fsToggle(){
  const d = document.documentElement;
  try {
    if (fsEl()){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const f = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!f) throw 0; await f.call(d);
  } catch(e){ toast('この端末では全画面にできません。「ホーム画面に追加」から開くと、全画面でご利用いただけます', 4000); }
}
document.addEventListener('fullscreenchange', fsDraw); document.addEventListener('webkitfullscreenchange', fsDraw);
document.addEventListener('click', e => { if (e.target.closest('#fsbtn')){ SFX.tap(); fsToggle(); } });
