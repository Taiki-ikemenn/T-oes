/* ===================== English 表示・ふりがな表示（タブレット・モバイルオーダー） ===================== */
let LANG = LS.get('toes:lang', 'ja'), FURI = LS.get('toes:furi', false);
const langOn = () => (ROUTE.page === 't' || ROUTE.page === 'm') && (LANG === 'en' || FURI);
function setLang(l){ LANG = l; LS.set('toes:lang', l); if (S.draw) S.draw(); }
function setFuri(f){ FURI = !!f; LS.set('toes:furi', FURI); if (S.draw) S.draw(); }
const EN = {
  'テーブル':'Table', 'いらっしゃいませ':'Welcome', '店員呼出':'Call staff', 'スマホで注文':'Order by phone', '番号入力':'Enter number', 'ふりがな':'Furigana', 'English':'English', '日本語':'日本語',
  'TOP':'TOP', '注文':'Order', 'りれき':'History', 'お会計':'Check', '注文送信':'Send order', 'ご注文リスト':'Order list', 'リスト全取消':'Clear list', 'すべて':'All',
  '商品を選ぶと、':'Items you choose', 'ここに表示されます':'will appear here', '（税込）':'(tax incl.)', 'おすすめ':'Recommended', 'セット':'Set', '売り切れ':'Sold out', '放題':'All-you-can',
  'お好きな料理をお選びください。':'Please choose your favorite dishes.', '「注文送信」を押すと、キッチンにご注文が届きます':'Press "Send order" to send it to the kitchen.', '注文をはじめる':'Start ordering',
  'スマートフォンでも注文できます':'You can also order on your phone', 'カメラで読み取ってください':'Scan with your camera', '本日のおすすめ':"Today's picks", 'ご利用方法':'How to use',
  '料理を選ぶ':'Choose dishes', '写真をタッチして、数やオプションを選びます':'Tap a photo to choose the number and options', 'リストを確認':'Check the list', '右側のリストで、数を変更できます':'Change numbers in the list on the right',
  '「注文送信」を押すと、キッチンに届きます':'Press "Send order" to send it to the kitchen', '「お会計」を押して、番号をレジでお伝えください':'Press "Check" and tell the number at the register',
  'カートで確認して注文':'Check the cart and order', '注文履歴からお会計':'Check out from order history', 'レジで番号をお伝えください':'Tell the number at the register',
  'ご来店の人数をお選びください':'How many people?', '大人':'Adults', 'お子さま':'Children', '名':'', 'ご注文をはじめる':'Start ordering',
  'リストに追加':'Add to list', 'カートに追加':'Add to cart', 'つぎへ':'Next', 'もどる':'Back', 'セットの内容':'Set contents', 'なし':'None',
  '1つお選びください':'Choose one', '1つまで':'Up to one', 'いくつでも':'Any number', 'アレルギー':'Allergens',
  'ご注文の確認':'Confirm your order', 'こちらの内容でご注文を送信します。よろしいですか？':'Send this order?', '注文を送信する':'Send order', 'ご一緒にいかがですか':'Would you like to add',
  'ご注文を承りました':'Your order has been received', 'お料理ができあがるまで、少々お待ちください':'Please wait a moment for your food', '閉じる':'Close',
  '店員の呼び出し':'Call staff', 'ご用件をお選びください':'What do you need?', 'お水':'Water', '取り皿':'Small plates', 'お箸・スプーン':'Chopsticks / spoon', 'おしぼり':'Wet towel', 'お料理について':'About the food', 'その他':'Other', 'やめる':'Cancel',
  'まもなくお届けします':'Your food is on its way', '画面をタッチすると閉じます':'Tap to close', 'ご注文の履歴':'Order history', 'まだご注文はありません':'No orders yet', 'ご注文の合計':'Order total', 'できあがり':'Ready',
  '受付済み':'Received', '調理中':'Cooking', 'お届け準備完了':'Ready to serve', 'お届け済み':'Served', '取消':'Canceled', 'スマートフォン':'Phone', 'タブレット':'Tablet', 'プラン':'Plan',
  'お会計の明細':'Bill details', '点数':'Items', '合計（税込）':'Total (tax incl.)', '（内消費税 10%）':'(incl. 10% tax)', '割り勘':'Split', '名で':'people', 'お会計する':'Check out', 'お会計は、レジで行います':'Please pay at the register', 'お会計の明細を見る':'See bill details',
  'お会計番号':'Check number', 'お会計金額':'Amount', 'お会計を取り消す':'Cancel check', 'レジで「お会計番号」をお伝えいただくか、このQRコードをかざしてください。':'Tell the check number at the register, or show this QR code.', 'お支払いが終わると、自動で画面が切り替わります':'This screen changes automatically after payment.',
  'ありがとうございました':'Thank you very much', 'お支払いが完了しました。':'Payment completed.', 'またのご来店を、心よりお待ちしております':'We look forward to seeing you again.',
  'アンケートにご協力ください':'Please answer our survey', 'お料理の味はいかがでしたか？':'How was the food?', '店員の対応はいかがでしたか？':'How was our service?', 'また来たいと思いましたか？':'Would you come again?',
  '答えない':'Skip', '送信する':'Send', 'アンケートへのご協力、ありがとうございました':'Thank you for answering the survey',
  '食べ放題・飲み放題':'All-you-can-eat / drink', '食べ放題・飲み放題プラン':'All-you-can-eat / drink plans', 'はじめる':'Start',
  'メニュー番号':'Menu number', 'クーポン番号':'Coupon number', 'メニューに書かれている番号を入力してください':'Enter the number written on the menu', 'クーポンに書かれている番号を入力してください':'Enter the coupon number', '番号':'Number', 'クリア':'Clear', '決定':'OK',
  'メニューを準備中です':'The menu is being prepared', '管理画面（メニュー・設定）からメニューを追加してください':'Please add menu items in the settings', 'このカテゴリーには商品がありません':'No items in this category',
  'カート':'Cart', 'カートを見る':'View cart', 'カートに':'Your cart', '商品がありません':'is empty', 'カートに商品がありません':'Your cart is empty', '注文を確定する':'Place order', '呼び出し':'Call', '注文履歴':'History',
  '画面をタッチしてください':'Please touch the screen', '料理の名前・番号で探す':'Search by name or number', '見つかりませんでした':'Nothing found',
  'ラストオーダーの時間を過ぎました。ご注文は締め切りました':'Last order time has passed. Ordering is closed.', 'スマートフォンで注文':'Order by phone',
  'はじめに、ご来店の人数をお選びください':'First, please choose the number of people', 'リストに商品がありません':'Your list is empty', 'お会計の手続き中です':'Checkout in progress',
  'ご注文ありがとうございます':'Thank you for your order', '店員をお呼びしました。少々お待ちください':'Staff has been called. Please wait a moment', 'お料理が、できあがりました。まもなくお届けします':'Your food is ready and on its way',
  'お会計番号をレジでお伝えください':'Please tell the check number at the register', 'クーポンを適用しました。お会計のときに値引きされます':'Coupon applied. The discount is applied at checkout',
  'すべての質問に、星でお答えください':'Please answer all questions with stars', 'ご協力ありがとうございました':'Thank you for your cooperation', 'リストの商品をすべて取り消しますか？':'Clear all items in the list?', '取り消す':'Clear',
  'まだご注文がありません':'No orders yet', 'お会計に進む':'Go to checkout', 'お会計を取り消して、ご注文にもどりますか？':'Cancel the check and go back to ordering?', '申し訳ございません。こちらの商品は売り切れです':'Sorry, this item is sold out',
  'ごはん':'Rice', 'めん':'Noodles', 'おかず':'Dishes', 'サイド':'Sides', 'デザート':'Desserts', 'ドリンク':'Drinks', '定番':'Classic', '丼もの':'Rice bowls', 'ラーメン':'Ramen', 'うどん':'Udon', 'パスタ':'Pasta', '揚げもの':'Fried', 'アイス':'Ice cream', 'ケーキ':'Cake', 'ジュース':'Juice', 'お茶':'Tea',
  'カレーライス':'Curry rice', 'オムライス':'Omelet rice', '親子丼':'Chicken and egg bowl', 'チャーハン':'Fried rice', 'おにぎりセット':'Rice ball set', 'しょうゆラーメン':'Soy sauce ramen', 'みそラーメン':'Miso ramen', 'きつねうどん':'Kitsune udon', 'ミートソース':'Spaghetti meat sauce', '焼きそば':'Yakisoba',
  'ハンバーグ':'Hamburg steak', 'からあげ':'Fried chicken', 'エビフライ':'Fried shrimp', 'ぎょうざ':'Gyoza', 'たまご焼き':'Rolled omelet', 'ポテトフライ':'French fries', 'サラダ':'Salad', 'みそ汁':'Miso soup', 'コーンスープ':'Corn soup', 'お子さまランチ':'Kids lunch', 'キッズカレー':'Kids curry',
  'ソフトクリーム':'Soft serve', 'プリン':'Pudding', 'いちごパフェ':'Strawberry parfait', 'ショートケーキ':'Shortcake', 'パンケーキ':'Pancakes', 'オレンジジュース':'Orange juice', 'りんごジュース':'Apple juice', 'コーラ':'Cola', 'メロンソーダ':'Melon soda', '牛乳':'Milk',
  '普通':'Regular', '少なめ':'Less', '大盛り':'Large', 'ごはんの量':'Rice amount', 'めんの量':'Noodle amount', 'トッピング':'Toppings', 'ソース':'Sauce', 'サイズ':'Size', '氷':'Ice', '温度':'Temperature', '辛さ':'Spiciness', 'おもちゃ':'Toy', 'ドレッシング':'Dressing', '種類':'Type',
  'あまくち':'Mild', 'ちゅうから':'Medium', 'からくち':'Hot', 'つめたい':'Cold', 'あたたかい':'Hot', 'チャーシュー':'Roast pork', '味付けたまご':'Seasoned egg', 'のり':'Seaweed', 'コーン':'Corn', 'デミグラス':'Demi-glace', '和風おろし':'Japanese style', 'チーズ':'Cheese',
  '単品':'Single', 'ライスセット':'With rice', 'パンセット':'With bread', 'チョコソース':'Chocolate sauce', 'いちご':'Strawberry', 'ホイップ':'Whipped cream', 'くるま':'Car', 'ぬいぐるみ':'Plush toy', 'シール':'Stickers', 'ごま':'Sesame', '和風':'Japanese', 'フレンチ':'French', 'アイスのせ':'Ice cream topping', 'アイスをのせる':'Add ice cream',
  'ハンバーグー定食':'Hamburg steak set meal', 'オムライス定食':'Omelet rice set meal', '目玉焼き定食':'Fried egg set meal', 'おにぎり':'Rice ball', 'でかでかお肉':'Giant meat', '激うま焼肉定食':'Super tasty grilled meat set meal', 'ツナ缶':'Canned tuna', 'ポテト':'Fries', 'かぼちゃスープ':'Pumpkin soup', 'バナナ':'Banana', 'MIXジュース':'Mixed juice', 'さわやか茶':'Refreshing tea', 'ミルク':'Milk', 'スプーンとフォーク':'Spoon and fork', 'ナイフ':'Knife',
  'メインフード':'Main dishes', 'サイドメニュー':'Side dishes', 'デザート・ドリンク':'Desserts & drinks', 'サービス':'Service', '取扱にご注意ください':'Please handle with care', 'お会計へ':'To checkout',
  'ジューシーなハンバーグに、ごはんとみそ汁が付いた定食です。':'Juicy hamburg steak with rice and miso soup.', 'みんなで食べられる、大きなお肉です。':'A big piece of meat to share.', 'お会計の明細を表示します。':'Shows your bill.',
  'えび':'Shrimp', 'かに':'Crab', 'くるみ':'Walnut', '小麦':'Wheat', 'そば':'Buckwheat', '卵':'Egg', '乳':'Milk', '落花生':'Peanut', '大豆':'Soy', '鶏肉':'Chicken', '豚肉':'Pork', '牛肉':'Beef'
};
const EN_RX = [
  [/^(\d+)番$/, 'Table $1'], [/^合計 (\d+)点$/, 'Total $1 items'], [/^残り (\d+)分$/, '$1 min left'], [/^人気(\d)位$/, 'Popular #$1'], [/^お一人さま (¥[\d,]+)$/, 'Per person $1'],
  [/^お会計 (¥[\d,]+)$/, 'Check $1'], [/^大人 (\d+)名$/, 'Adults $1'], [/^お子さま (\d+)名$/, 'Children $1'], [/^(\d+)点$/, '$1 items'], [/^(\d+)分$/, '$1 min'],
  [/^ステップ (\d+)／(\d+)　「(.+)」をお選びください$/, (m, a, b, c) => `Step ${a}/${b}: choose "${tr(c) || c}"`], [/^「(.+)」をお選びください$/, (m, a) => `Please choose "${tr(a) || a}"`],
  [/^(.+) を(リスト|カート)に追加しました$/, (m, a, b) => `Added ${tr(a) || a} to the ${b === 'リスト' ? 'list' : 'cart'}`], [/^店員をお呼びしました（(.+)）。少々お待ちください$/, (m, a) => `Staff called (${tr(a) || a}). Please wait a moment`],
  [/^まもなくラストオーダーです（(.+)）$/, 'Last order soon ($1)'], [/^「(.+)」の検索結果$/, 'Results for "$1"'], [/^クーポン (.+)$/, (m, a) => `Coupon ${a}`], [/^テーブル (\S+)$/, 'Table $1'],
  [/^メニュー番号「(.+)」は見つかりません$/, 'Menu number "$1" not found'], [/^(¥[\d,]+)以上$/, '$1 or more']
];
function tr(t){
  if (EN[t] != null) return EN[t];
  const it = S.items.find(x => x.name === t && x.en); if (it) return it.en;
  const c = catsOf().find(x => x.name === t && x.en); if (c) return c.en;
  for (const [rx, rep] of EN_RX) if (rx.test(t)) return t.replace(rx, rep);
  return null;
}
/* ふりがな（よく使う言葉の読み） */
const FURI_D = {'目玉焼き':'めだまやき', '定食':'ていしょく', '焼肉':'やきにく', '取扱':'とりあつかい', '注意':'ちゅうい', '缶詰':'かんづめ', '激':'げき', '缶':'かん', '肉':'にく', '食べ放題':'たべほうだい', '食堂':'しょくどう', '子':'こ', '受付':'うけつけ', '人気':'にんき', '飲み放題':'のみほうだい', '消費税':'しょうひぜい', '調理中':'ちょうりちゅう', '受付済み':'うけつけずみ', '全取消':'ぜんとりけし', '準備中':'じゅんびちゅう', '承りました':'うけたまわりました', '切り替わります':'きりかわります', '読み取って':'よみとって', '売り切れ':'うりきれ', '取り消す':'とりけす', '取り皿':'とりざら', '呼び出し':'よびだし', '割り勘':'わりかん', '締め切り':'しめきり', '味付け':'あじつけ', '申し訳':'もうしわけ', '焼き':'やき', '大盛り':'おおもり', '少なめ':'すくなめ',
  '注文':'ちゅうもん', '送信':'そうしん', '会計':'かいけい', '店員':'てんいん', '呼出':'よびだし', '番号':'ばんごう', '入力':'にゅうりょく', '合計':'ごうけい', '税込':'ぜいこみ', '履歴':'りれき', '確認':'かくにん', '料理':'りょうり', '商品':'しょうひん', '取消':'とりけし', '追加':'ついか', '選択':'せんたく', '人数':'にんずう', '大人':'おとな', '来店':'らいてん', '本日':'ほんじつ', '利用':'りよう', '方法':'ほうほう', '画面':'がめん', '表示':'ひょうじ', '準備':'じゅんび', '完了':'かんりょう', '明細':'めいさい', '点数':'てんすう', '金額':'きんがく', '支払':'しはら', '自動':'じどう', '質問':'しつもん', '対応':'たいおう', '協力':'きょうりょく', '時間':'じかん', '終了':'しゅうりょう', '対象':'たいしょう', '放題':'ほうだい', '用件':'ようけん', '一緒':'いっしょ', '少々':'しょうしょう', '閉':'と', '決定':'けってい', '検索':'けんさく', '結果':'けっか', '名前':'なまえ', '管理':'かんり', '設定':'せってい', '人気':'にんき', '一人':'ひとり', '内容':'ないよう', '最初':'さいしょ', '写真':'しゃしん', '右側':'みぎがわ', '変更':'へんこう', '今日':'きょう', '定番':'ていばん', '丼':'どん', '普通':'ふつう', '種類':'しゅるい', '温度':'おんど', '辛':'から', '和風':'わふう', '単品':'たんぴん', '果汁':'かじゅう', '親子':'おやこ', '牛乳':'ぎゅうにゅう', '緑茶':'りょくちゃ', '麦茶':'むぎちゃ', '汁':'しる', '茶':'ちゃ', '小麦':'こむぎ', '卵':'たまご', '乳':'にゅう', '落花生':'らっかせい', '大豆':'だいず', '鶏肉':'とりにく', '豚肉':'ぶたにく', '牛肉':'ぎゅうにく', '氷':'こおり', '水':'みず', '箸':'はし', '味':'あじ', '星':'ほし', '残':'のこ', '量':'りょう', '番':'ばん', '円':'えん', '名':'めい', '分':'ふん', '点':'てん', '位':'い', '様':'さま', '大':'だい', '中':'ちゅう', '小':'しょう', '済':'ず', '待':'ま', '届':'とど', '選':'えら', '押':'お', '書':'か', '見':'み', '来':'き', '過':'す', '行':'おこな', '伝':'つた', '終':'お', '心':'こころ', '使':'つか', '始':'はじ', '探':'さが', '切':'き', '開':'ひら', '数':'かず', '内':'うち', '実':'じつ', '後':'あと', '前':'まえ', '上':'うえ', '下':'した', '何':'なに', '方':'かた', '人':'にん', '品':'ひん', '席':'せき', '店':'みせ', '申':'もう', '協':'きょう', '力':'りょく', '受':'う', '付':'つ', '取':'と', '読':'よ', '消':'け', '入':'い', '出':'だ', '持':'も', '増':'ふ', '減':'へ', '自':'じ', '動':'どう'};
const FURI_RX = new RegExp(Object.keys(FURI_D).sort((a, b) => b.length - a.length).join('|'), 'g');
const SKIP = new Set(['SCRIPT', 'STYLE', 'RUBY', 'RT', 'INPUT', 'TEXTAREA', 'svg', 'SVG', 'TITLE']);
function langApply(root){
  if (!root || !langOn()) return;
  const nodes = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:n => { for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode){ if (SKIP.has(p.nodeName) || (p.classList && p.classList.contains('nofuri'))) return NodeFilter.FILTER_REJECT; } return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }});
  while (w.nextNode()) nodes.push(w.currentNode);
  if (root.nodeType === 3 && root.nodeValue.trim()) nodes.push(root);
  nodes.forEach(n => {
    const raw = n.nodeValue, t = raw.trim();
    if (LANG === 'en'){ const e = tr(t); if (e != null && e !== t) n.nodeValue = raw.replace(t, e); return; }
    if (!FURI || !/[\u4e00-\u9fff]/.test(t)) return;
    const it = S.items.find(x => x.name === t && x.kana);
    FURI_RX.lastIndex = 0; if (!it && !FURI_RX.test(raw)) return; FURI_RX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    if (it){ const r = document.createElement('ruby'); r.textContent = raw; const rt = document.createElement('rt'); rt.textContent = it.kana; r.appendChild(rt); frag.appendChild(r); }
    else { let last = 0; raw.replace(FURI_RX, (m, i) => { if (i > last) frag.appendChild(document.createTextNode(raw.slice(last, i))); const r = document.createElement('ruby'); r.textContent = m; const rt = document.createElement('rt'); rt.textContent = FURI_D[m]; r.appendChild(rt); frag.appendChild(r); last = i + m.length; return m; }); if (last < raw.length) frag.appendChild(document.createTextNode(raw.slice(last))); }
    const wrap = document.createElement('span'); wrap.className = 'fr'; wrap.appendChild(frag);
    if (n.parentNode) n.parentNode.replaceChild(wrap, n);
  });
  if (LANG === 'en') $$('input[placeholder]', root.nodeType === 1 ? root : document).forEach(i => { const e = tr(i.placeholder); if (e) i.placeholder = e; });
}
new MutationObserver(ms => { if (!langOn()) return; ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 || n.nodeType === 3) langApply(n.nodeType === 3 ? n : n); })); }).observe(document.body, {childList:true, subtree:true});
