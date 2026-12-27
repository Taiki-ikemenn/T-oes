/* ===================== T-oes（ティー・オーズ）なかよし食堂 オーダーシステム ===================== */
const VERSION = '1.2.0';
const NOTES = /*NOTES*/[];
/* ---------- アイコン（すべて自作SVG） ---------- */
const P = {
  home:'<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  list:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  yen:'<path d="M6 4l6 8 6-8M12 12v8M8 13h8M8 17h8"/>',
  send:'<path d="M3 11 21 3l-6 18-4-8z"/><path d="M11 13 21 3"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3M14 21h1M21 14v1"/>',
  cart:'<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  check:'<path d="M4 12.5 9.5 18 20 6"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  chef:'<path d="M7 14a4 4 0 0 1-1-7.8A5 5 0 0 1 12 3a5 5 0 0 1 6 3.2A4 4 0 0 1 17 14"/><path d="M7 14h10v6H7z"/><path d="M10 17h4"/>',
  table:'<path d="M3 8h18M5 8v12M19 8v12M3 8l2-4h14l2 4"/><path d="M9 13h6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
  search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  back:'<path d="M15 5 8 12l7 7"/>',
  next:'<path d="M9 5l7 7-7 7"/>',
  up:'<path d="M5 15l7-7 7 7"/>',
  down:'<path d="M5 9l7 7 7-7"/>',
  flame:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9z"/>',
  tray:'<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6M10 6h4"/>',
  people:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14a5 5 0 0 1 6 5"/>',
  refresh:'<path d="M20 11A8 8 0 0 0 5.6 6.4L4 8M4 4v4h4M4 13a8 8 0 0 0 14.4 4.6L20 16M20 20v-4h-4"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  tablet:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M11 17h2"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/>',
  battery:'<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4"/><path d="M5 10h9v4H5z"/>',
  note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>',
  fork:'<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 0-3 3-3 7h3v11"/>',
  bowl:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
  rice:'<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M6 12c0-4 3-6 6-6s6 2 6 6"/>',
  noodle:'<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M15 3 9 12M19 4l-6 8"/>',
  drumstick:'<path d="M14 4a6 6 0 0 1 4 10l-5 1-3 3a2 2 0 1 1-3-2 2 2 0 1 1-2-3l3-3 1-5a6 6 0 0 1 5-1z"/>',
  salad:'<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M7 12c0-3 2-5 5-5M12 12c0-3 3-6 6-5M9 9l-2-3"/>',
  ice:'<path d="M8 11a4 4 0 1 1 8 0z"/><path d="M8 11l4 10 4-10"/>',
  cup:'<path d="M6 4h12l-2 17H8z"/><path d="M6.5 9h11M14 2l-2 6"/>',
  kids:'<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M10 7.5h.1M14 7.5h.1M10 10a3 3 0 0 0 4 0"/>',
  sparkle:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  door:'<path d="M5 21V3h11v18M16 5h3v16M12 12h.1"/>',
  hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5a1.5 1.5 0 0 1 3 0v8c0 4-2 8-6 8-3 0-5-2-7-5l-1.5-2.5a1.5 1.5 0 0 1 2.5-1.6L8 14"/>',
  water:'<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/>',
  ban:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  upd:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  store:'<path d="M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8M10 21v-5h4v5"/>',
  full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  unfull:'<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  hash:'<path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/>',
  ticket:'<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  furi:'<path d="M5 20V11h6v9M8 11V8M14 6h6M17 6v3M14 13c2 0 4 1 4 3s-2 4-4 4"/><path d="M5 4h6"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const IC = new Proxy({}, {get:(o, k) => (cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[k] || P.info}</svg>`});
/* ---------- アクセントカラー（タブレット・モバイルオーダー） ---------- */
const THEMES = {
  t:{orange:['オレンジ', '#ff8a1f #ffb12e #ffd23f #a35a00 #ffe2c2 #fff1de #ffd3a6 #fff8ef #fff4e2 #ffe7c8 #fff4e8 #ffc48a #5a3a00'],
     green:['グリーン', '#22a85a #5cc97a #c8ef6a #1e6b3a #cdeed6 #e6f7ea #b5e2c2 #f4fbf5 #eefaf0 #d6f2dc #e9f8ed #9fdcb2 #24502f'],
     pink:['ピンク', '#f0508a #ff86ad #ffd1e2 #a8285a #ffd6e4 #ffe9f0 #ffc2d6 #fff6f9 #fff0f5 #ffdbe7 #ffeef4 #ffb0c9 #7a1f45']},
  m:{blue:['ライトブルー', '#2aa7e8 #1b8fd6 #e3f3ff #f2f9ff #d9ecfa #8fd0f5 #d9f0ff'],
     pink:['ピンク', '#ee6a9a #d94c80 #ffe6ef #fff5f8 #f9dbe6 #f7b3cb #ffe0eb'],
     mint:['ミント', '#2bbf9a #179c7c #ddf6ee #f1fbf7 #cfeee3 #95dcc6 #d3f3e8']}
};
const THEME_DEF = {t:'orange', m:'blue'};
function applyTheme(kind, key){
  const set = THEMES[kind], th = set[key] || set[THEME_DEF[kind]], r = document.documentElement.style;
  th[1].split(' ').forEach((c, i) => r.setProperty(`--${kind}${i + 1}`, c));
  const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = th[1].split(' ')[0];
}
function resetTheme(){ applyTheme('t', THEME_DEF.t); applyTheme('m', THEME_DEF.m); }
/* ---------- アレルギー（特定原材料など） ---------- */
const ALLERGENS = ['えび', 'かに', 'くるみ', '小麦', 'そば', '卵', '乳', '落花生', 'さば', '大豆', '鶏肉', '豚肉', '牛肉', 'ごま', 'りんご', 'オレンジ', 'バナナ', 'もも', 'キウイ', 'いか', 'いくら', 'さけ', 'ゼラチン', 'カシューナッツ', 'アーモンド', 'あわび', 'まつたけ', 'やまいも'];
/* ---------- 店舗の初期設定（メニューは最初は空。見本は管理画面から読み込めます） ---------- */
const DEF_STORE = {name:'なかよし食堂', tables:8, msg:'本日はご来店いただき、誠にありがとうございます。ご注文はタブレットまたはスマートフォンからどうぞ。',
  cats:[
    {id:'rec', name:'おすすめ', icon:'star', subs:[]},
    {id:'rice', name:'ごはん', icon:'rice', subs:[]},
    {id:'noodle', name:'めん', icon:'noodle', subs:[]},
    {id:'dish', name:'おかず', icon:'drumstick', subs:[]},
    {id:'side', name:'サイド', icon:'salad', subs:[]},
    {id:'kids', name:'お子さま', icon:'kids', subs:[]},
    {id:'sweet', name:'デザート', icon:'ice', subs:[]},
    {id:'drink', name:'ドリンク', icon:'cup', subs:[]}
  ]};
const O_RICE = {id:'rice', name:'ごはんの量', type:'one', req:true, ch:[['普通', 0], ['少なめ', 0], ['大盛り', 100]]};
const O_NOODLE = {id:'men', name:'めんの量', type:'one', req:true, ch:[['普通', 0], ['大盛り', 150]]};
const O_RAMEN = {id:'top', name:'トッピング', type:'multi', req:false, ch:[['チャーシュー', 150], ['味付けたまご', 100], ['のり', 50], ['コーン', 80]]};
const O_SAUCE = {id:'sauce', name:'ソース', type:'one', req:true, ch:[['デミグラス', 0], ['和風おろし', 0], ['チーズ', 120]]};
const O_SET = {id:'set', name:'セット', type:'one', req:true, ch:[['単品', 0], ['ライスセット', 200], ['パンセット', 200]]};
const O_SIZE = {id:'size', name:'サイズ', type:'one', req:true, ch:[['S', -50], ['M', 0], ['L', 100]]};
const O_ICE = {id:'ice', name:'氷', type:'one', req:true, ch:[['普通', 0], ['少なめ', 0], ['なし', 0]]};
const O_HOT = {id:'hot', name:'温度', type:'one', req:true, ch:[['つめたい', 0], ['あたたかい', 0]]};
const O_SPICY = {id:'hot2', name:'辛さ', type:'one', req:true, ch:[['あまくち', 0], ['ちゅうから', 0], ['からくち', 0]]};
const O_TOPSWEET = {id:'ts', name:'トッピング', type:'multi', req:false, ch:[['チョコソース', 50], ['いちご', 100], ['ホイップ', 80]]};
const O_KIDS = {id:'toy', name:'おもちゃ', type:'one', req:true, ch:[['くるま', 0], ['ぬいぐるみ', 0], ['シール', 0]]};
const DEF_ITEMS = [
  ['i01', 'カレーライス', 'rice', '定番', 780, 'curry', 'じっくり煮込んだ自家製カレーです。', [O_SPICY, O_RICE], {rank:2, rec:true}],
  ['i02', 'オムライス', 'rice', '定番', 880, 'omurice', 'ふわふわたまごのオムライス。ケチャップをかけてお届けします。', [O_RICE], {rank:1, rec:true}],
  ['i03', '親子丼', 'rice', '丼もの', 820, 'oyako', '鶏肉とたまごの、やさしい味の丼です。', [O_RICE]],
  ['i04', 'チャーハン', 'rice', '定番', 720, 'fried', 'パラパラに炒めた、香ばしいチャーハンです。', [O_RICE]],
  ['i05', 'おにぎりセット', 'rice', '定番', 450, 'onigiri', 'しゃけ・うめの2個セットです。', []],
  ['i06', 'しょうゆラーメン', 'noodle', 'ラーメン', 750, 'ramen', 'あっさりしょうゆスープのラーメンです。', [O_NOODLE, O_RAMEN], {rank:3}],
  ['i07', 'みそラーメン', 'noodle', 'ラーメン', 820, 'miso', 'こくのある、みそスープのラーメンです。', [O_NOODLE, O_RAMEN]],
  ['i08', 'きつねうどん', 'noodle', 'うどん', 620, 'udon', '甘く煮たおあげをのせた、おうどんです。', [O_NOODLE, O_HOT]],
  ['i09', 'ミートソース', 'noodle', 'パスタ', 850, 'pasta', 'トマトたっぷりのミートソーススパゲッティです。', [O_NOODLE]],
  ['i10', '焼きそば', 'noodle', 'パスタ', 680, 'yakisoba', 'ソースが香る、もちもちの焼きそばです。', [O_NOODLE]],
  ['i11', 'ハンバーグ', 'dish', '定番', 1080, 'hamburg', '肉汁あふれる、ジューシーなハンバーグです。', [O_SAUCE, O_SET], {rec:true}],
  ['i12', 'からあげ', 'dish', '揚げもの', 580, 'karaage', 'カリッとジューシーな、からあげ5個です。', [], {rec:true}],
  ['i13', 'エビフライ', 'dish', '揚げもの', 780, 'ebi', 'ぷりぷりのエビフライ3本です。タルタルソース付き。', [O_SET]],
  ['i14', 'ぎょうざ', 'dish', '定番', 420, 'gyoza', 'パリッと焼き上げた、ぎょうざ6個です。', []],
  ['i15', 'たまご焼き', 'dish', '定番', 380, 'tamago', 'あまくて、ふわふわのたまご焼きです。', []],
  ['i16', 'ポテトフライ', 'side', '', 380, 'fries', '揚げたての、ホクホクのポテトです。', [O_SIZE]],
  ['i17', 'サラダ', 'side', '', 420, 'salad', 'シャキシャキ野菜のサラダです。', [{id:'dr', name:'ドレッシング', type:'one', req:true, ch:[['ごま', 0], ['和風', 0], ['フレンチ', 0]]}]],
  ['i18', 'みそ汁', 'side', '', 180, 'misosoup', 'おとうふとわかめのお味噌汁です。', []],
  ['i19', 'コーンスープ', 'side', '', 250, 'corn', 'あまくてクリーミーなコーンスープです。', []],
  ['i20', 'お子さまランチ', 'kids', '', 680, 'kidslunch', 'ハンバーグ・エビフライ・ケチャップライスのセットです。おもちゃ付き。', [O_KIDS], {rec:true}],
  ['i21', 'キッズカレー', 'kids', '', 480, 'curry', 'あまくちの、小さなカレーです。', []],
  ['i22', 'ソフトクリーム', 'sweet', 'アイス', 300, 'soft', 'なめらかなバニラのソフトクリームです。', [O_TOPSWEET], {rank:1}],
  ['i23', 'プリン', 'sweet', 'ケーキ', 320, 'pudding', 'カラメルたっぷりの、なめらかプリンです。', [O_TOPSWEET]],
  ['i24', 'いちごパフェ', 'sweet', 'アイス', 580, 'parfait', 'いちごとアイスの、ごちそうパフェです。', [O_TOPSWEET], {rec:true}],
  ['i25', 'ショートケーキ', 'sweet', 'ケーキ', 450, 'cake', 'いちごがのった、ふわふわのケーキです。', []],
  ['i26', 'パンケーキ', 'sweet', 'ケーキ', 520, 'pancake', 'バターとメープルシロップのパンケーキです。', [O_TOPSWEET]],
  ['i27', 'オレンジジュース', 'drink', 'ジュース', 280, 'orange', '果汁100%のオレンジジュースです。', [O_SIZE, O_ICE]],
  ['i28', 'りんごジュース', 'drink', 'ジュース', 280, 'apple', '果汁100%のりんごジュースです。', [O_SIZE, O_ICE]],
  ['i29', 'コーラ', 'drink', 'ジュース', 280, 'cola', 'シュワっと冷たいコーラです。', [O_SIZE, O_ICE]],
  ['i30', 'メロンソーダ', 'drink', 'ジュース', 320, 'melon', 'アイスをのせた、クリームソーダもできます。', [O_SIZE, O_ICE, {id:'cr', name:'アイスのせ', type:'one', req:true, ch:[['なし', 0], ['アイスをのせる', 100]]}], {rank:2}],
  ['i31', 'お茶', 'drink', 'お茶', 0, 'tea', 'あたたかい緑茶、または冷たい麦茶です。', [{id:'tk', name:'種類', type:'one', req:true, ch:[['緑茶（あたたかい）', 0], ['麦茶（つめたい）', 0]]}]],
  ['i32', '牛乳', 'drink', 'お茶', 200, 'milk', '冷たい牛乳です。', []]
].map(([id, name, cat, sub, price, art, desc, opts, x], i) => Object.assign({id, name, cat, sub, price, art, desc, opts:opts.map(o => ({id:o.id, name:o.name, type:o.type, req:o.req, ch:o.ch.map(([n, p]) => ({n, p}))})), rank:0, rec:false, soldout:false, sort:i}, x || {}));
