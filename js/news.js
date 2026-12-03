// =========================================================
// お知らせ（新しくなったこと）：はじめて開いたときに1回だけ出す
// ・NEWS に1つ足すと、まだ見ていない人にだけ出る（見たかどうかは data.newsSeen）
// ・auto: false のあいだは自動では出さない（設定の「お知らせを見る」からだけ。お試し用）
// =========================================================

const NEWS = [
  {
    id: "2026-12-sound-weather",
    auto: true, // アプリを開いたときに1回だけ出す（もう使っている人だけ）。閉じたら設定と天気の案内（TOURS["news:2026-12-sound-weather"]）
    title: "新しくなったよ！",
    hero: "sound", // 見本：音符と天気
    items: [
      {
        icon: `<span class="news-dot" style="--c:#b9a3e3">🎵</span>`,
        head: "BGM・効果音がついたよ",
        text: "アプリの中でかわいい音楽が流れて、記録やコインをもらったときに音が鳴るよ。右上の歯車の設定で、オン・オフ・音量・BGMの曲を調節できるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#8ec5ea">☀️</span>`,
        head: "天気をタップすると、くわしく見られるよ",
        text: "ホームの天気を押すと、このあとの雨や1時間ごとの天気、今日と明日の気温と服のめやすが見られるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#f2c83e">🍰</span>`,
        head: "「スイーツ貯金」ができたよ",
        text: "おやつを買いたくなったら、貯金のページへ。買うのをがまんできたら、そのおやつ代がコインになって瓶にたまっていくよ",
      },
    ],
  },
  {
    id: "2026-11-posture",
    auto: false, // 告知は終わり（12/3。音と天気のお知らせを出すため）
    title: "新しくなったよ！",
    hero: "posture", // 見本：横から・後ろからの姿勢の絵
    items: [
      {
        icon: `<span class="news-dot" style="--c:#7a5cc9">🧍</span>`,
        head: "「姿勢チェック」ができたよ",
        text: "下のタブの「服」が「姿勢」になったよ。横からと後ろから写真を撮ると、体のポイントが自動でついて、姿勢の傾向を教えてくれるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#e8668f">📅</span>`,
        head: "月に1回撮って、くらべてみよう",
        text: "撮った写真がたまっていくよ。「くらべる」で先月の自分と並べて見られるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#f3c64f">🪙</span>`,
        head: "撮ったらコイン+1",
        text: "1日1回もらえるよ。写真はこのスマホの中にだけ保存されるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#f6a2bf">👗</span>`,
        head: "好きな服は、姿勢タブのいちばん下に",
        text: "登録した服や写真は、そのまま残っているよ",
      },
    ],
  },
  {
    id: "2026-11-running-month",
    auto: false, // 告知は終わり（11/29。姿勢チェックのお知らせを出すため） // アプリを開いたときに1回だけ出す（もう使っている人だけ）
    title: "新しくなったよ！",
    hero: "run", // 見本：ランニングの色の小瓶
    items: [
      {
        icon: `<span class="news-dot" style="--c:#9fcb3f">🏃</span>`,
        head: "運動に「ランニング」が仲間入り",
        text: "黄緑の小瓶になるよ。走るほど濃い緑になるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#f6a2bf">📅</span>`,
        head: "1か月のがんばりが見えるよ",
        text: "「月で見る」から、1か月のカレンダーとまとめが見られるよ。前の記録もここで直せるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#f48a8a">💧</span>`,
        head: "次の生理を予測するよ",
        text: "からだの画面に、次の生理と排卵日の目安が出るよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#e8668f">🌡</span>`,
        head: "基礎体温も記録できるよ",
        text: "やりたい人だけ。からだの画面の「基礎体温もつける」から",
      },
      {
        icon: `<span class="news-dot" style="--c:#c9a8ee">📖</span>`,
        head: "チュートリアルができたよ",
        text: "設定の「使い方を見る」から、いつでも見られるよ",
      },
    ],
  },
  {
    id: "2026-11-tutorial-look",
    auto: false, // 告知は終わり（11/29） // アプリを開いたときに1回だけ出す（もう使っている人だけ。はじめての人には使い方ガイドが出る）
    title: "新しくなったよ！",
    hero: "look", // 見本：色図鑑の色にした大瓶
    items: [
      {
        icon: `<span class="news-dot" style="--c:#f6a2bf">📖</span>`,
        head: "チュートリアルができたよ",
        text: "はじめて開く画面で、使い方を教えてくれるよ。設定の「使い方を見る」から、見たい説明を選んでいつでも見られるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#c9a8ee">🎨</span>`,
        head: "大瓶の中身を、色図鑑の色にできるよ",
        text: "大瓶の棚で大瓶をタップ →「中身」から、色図鑑で見つけた好きな色に変えられるよ（運動の記録は消えないよ）",
      },
    ],
  },
  {
    id: "2026-11-chores-poop-2", // お試しで見たときに「見た」になってしまったので、名前を変えてもう一度出す
    auto: false, // 告知は終わり（11/28）。また新しいお知らせを出すときは、新しい id で auto: true にする
    title: "新しくなったよ！",
    items: [
      {
        icon: `<span class="news-dot" style="--c:#f4a26a">🧹</span>`,
        head: "運動に「家事」が仲間入り",
        text: "掃除機・床ふき・布団干し…汗をかくくらい動いた日は、家事も小瓶に入れられるよ",
      },
      {
        icon: `<span class="news-dot" style="--c:#8ec5ea">🫧</span>`,
        head: "からだに「お通じ」の記録",
        text: "「出た」を記録すると、その日の小瓶に“すっきりの泡”がのぼるよ。からだの記録で毎日コインも+1",
      },
      {
        icon: `<span class="news-dot" style="--c:#c9b8ef">🎀</span>`,
        head: "リボンガチャに「たっぷりオーガンジーリボン」",
        text: "ふんわり透ける9色のリボンが、リボンガチャに入ったよ",
      },
    ],
  },
];

const newsSeen = () => (data.newsSeen = data.newsSeen || []);

function showNews(n, auto = false) {
  const box = $("news-modal");
  box.dataset.auto = auto ? "1" : "";
  $("news-title").textContent = n.title;
  if (n.hero === "sound") {
    // 見本：音符と天気がふわふわ
    $("news-hero-jar").innerHTML = `<div class="news-sound" aria-hidden="true"><span>🎵</span><span>☀️</span><span>🍰</span></div>`;
  } else if (n.hero === "posture") {
    // 見本：姿勢タブの「横から」「後ろから」の絵
    const figs = [...document.querySelectorAll(".posture-btn .posture-fig")].map((f) => f.outerHTML).join("");
    $("news-hero-jar").innerHTML = `<div class="news-posture">${figs}</div>`;
  } else if (n.hero === "run") {
    // 見本の小瓶：ランニングの黄緑
    $("news-hero-jar").innerHTML = bottleHtml([{ type: "running", min: 30, ts: 1 }], BOTTLES[1], 0, SMALL_FULL_MIN);
  } else if (n.hero === "look" && typeof bigBottleHtml === "function") {
    // 見本の大瓶：色図鑑の色（ラベンダー）にして、リボンとチャーム
    const c = (typeof DAY_COLORS !== "undefined" && DAY_COLORS.find((x) => x.name === "ラベンダー")) || { name: "ラベンダー", hex: "#d9c8f0" };
    $("news-hero-jar").innerHTML = bigBottleHtml({ id: "news", bottle: "heart", layers: [{ min: 245, color: c.hex, name: c.name }], look: { mode: "color", name: c.name }, charms: ["c04"], ribbon: "j01" });
  } else {
    // 見本の小瓶：家事の色の層と、すっきりの泡
    $("news-hero-jar").innerHTML = bottleHtml([{ type: "chores", min: 30, ts: 1 }], BOTTLES[1], 0, SMALL_FULL_MIN, null, true);
  }
  $("news-hero-char").innerHTML = typeof nCharacterHtml === "function" ? nCharacterHtml("jump") : "";
  $("news-items").innerHTML = n.items
    .map((it) => `<li class="news-item">${it.icon}<div><b>${it.head}</b><p>${it.text}</p></div></li>`)
    .join("");
  box.dataset.id = n.id;
  box.hidden = false;
}
function closeNews() {
  const box = $("news-modal");
  const id = box.dataset.auto ? box.dataset.id : ""; // 設定から見ただけのときは「見た」にしない
  if (id && !newsSeen().includes(id)) newsSeen().push(id), saveData();
  box.hidden = true;
  // 自動で出たお知らせを閉じたら、新しくなったところを1回だけ案内する
  if (id && TOURS["news:" + id] && !(data.toursSeen && data.toursSeen["news:" + id])) setTimeout(() => startTour_("news:" + id), 400);
}
// 起動したとき：まだ見ていない自動のお知らせがあれば出す
function checkNews() {
  if (!data.weight || !(data.logs || []).length) return; // はじめての人には出さない（使い方ガイドが出るので）
  const n = NEWS.find((x) => x.auto && !newsSeen().includes(x.id));
  if (n) setTimeout(() => showNews(n, true), 800);
}
$("news-ok").addEventListener("click", closeNews);
// 設定の「お知らせ」：いちばん新しいお知らせをもう一度見る
$("settings-info").addEventListener("click", () => {
  $("settings-modal").hidden = true;
  showNews(NEWS[0]);
});
checkNews();

// =========================================================
// 使い方ガイド：はじめて使う人に、ページをめくって説明する
// ・最初の設定（体重）が終わったら1回だけ出る（見たかどうかは data.guideSeen）
// ・もう記録がある人には自動では出さない。設定の「使い方を見る」からいつでも見られる
// =========================================================

const GUIDE_STEPS = [
  {
    pose: "wave",
    art: () => bottleHtml([], BOTTLES[0], 0, SMALL_FULL_MIN),
    title: "ようこそ！",
    text: "運動した分だけ\n小瓶にきれいな色がたまっていくアプリだよ。\n毎日の運動を、|瓶に集めていこう！",
  },
  {
    pose: "pointSide",
    art: () => bottleHtml([{ type: "pilates", min: 15, ts: 1 }, { type: "walking", min: 10, ts: 2 }, { type: "stretch", min: 10, ts: 3 }], BOTTLES[1], 0, SMALL_FULL_MIN),
    title: "運動を記録しよう",
    text: "ホームの「どの運動をした？」から、\n運動と時間を|選んでね。\n運動ごとの色が、|今日の小瓶に|たまるよ。|**35分で満タン！**",
    note: "WHO（世界保健機関）は、|「大人は1週間で|150〜300分の運動を」と|すすめているよ。|35分×7日＝245分で、|ちょうど真ん中ぐらいなんだ。",
  },
  {
    pose: "jump",
    art: guideShakeArt, // 層になった小瓶がシャカシャカゆれて、1色にまざる
    title: "一日の終わりにシェイク",
    text: "運動が終わったら|「今日はおしまい」を押して、|小瓶をふってね。\n色がまざって、|その日だけの|1色になるよ。\n出た色は|「色図鑑」に|集まるよ。",
  },
  {
    pose: "guts",
    noChar: true, // 小瓶がいくつも集まって大きな瓶になる様子を、横いっぱいに見せる
    art: guideMergeArt,
    title: "小瓶を集めて、大瓶にしよう！",
    text: "小瓶が合計|**245分**たまったら、|「瓶の棚」で|合成してね。\nごほうびの大瓶に|進化して、|ショーケースに|飾られるよ。",
    note: "245分は、|35分を7日続けた|ちょうど1週間分。|毎日35分ずつためたら、|7日目に大瓶になるよ。\n毎日できなくても大丈夫。|少しずつためていけば、|いつか大瓶になるよ。",
  },
  {
    pose: "wink",
    photo: "img/guide/gacha-wide.webp", // 宝箱からチャームとリボンが出てくる絵（この絵だけで1枚）
    art: () => "",
    title: "コインでガチャ",
    text: "運動・ごはん・|からだの記録や、|ピラティスクイズで|コインがもらえるよ。\n左上の「ガチャ」で|チャームやリボンを|集めて、|大瓶をかざろう。",
  },
  {
    pose: "hands",
    noChar: true, // 女の子を主役にして、まわりにアイコンをうかべる
    art: guideOtherArt,
    title: "ほかにもあるよ",
    text: "下のボタンで、|ごはん・|からだ（体調・生理）・|姿勢・服・貯金も|記録できるよ。\n記録は|このスマホの中だけに|保存されるよ。\nときどき設定から|「バックアップを保存」|してね。",
  },
];

// 「大瓶にしよう」の絵：まわりの小瓶たちが光の中へすいこまれて、特別な大瓶に生まれ変わる瞬間
function guideMergeArt() {
  const hex = (name, fb) => ((typeof DAY_COLORS !== "undefined" && DAY_COLORS.find((x) => x.name === name)) || { hex: fb }).hex;
  const cols = [["サクラピンク", "#f6c1cf"], ["フローズンミント", "#c8eedd"], ["ラベンダー", "#d9c8f0"], ["レモンイエロー", "#f2d43c"], ["アジサイ", "#b8c8f0"], ["ピーチ", "#ffd0b5"]];
  // 小瓶の場所（枠の中の%）と、大瓶のまん中までの距離（px）
  const spots = [[13, 22, 105, 40], [6, 62, 125, -5], [18, 86, 95, -30], [87, 22, -105, 40], [94, 62, -125, -5], [82, 86, -95, -30]];
  const smalls = cols.map(([n, fb], i) => {
    const [x, y, dx, dy] = spots[i];
    return `<span class="gm-small" style="left:${x}%;top:${y}%;--dx:${dx}px;--dy:${dy}px;--d:${(i * 0.45).toFixed(2)}s">${bottleHtml([{ type: "pilates", min: 35, ts: 1 }], BOTTLES[i % BOTTLES.length], 0, SMALL_FULL_MIN, hex(n, fb))}</span>`;
  }).join("");
  const big = typeof bigBottleHtml === "function"
    ? bigBottleHtml({ id: "guide", bottle: "heart", charms: ["c04"], ribbon: "j01", flowers: 0, layers: [["フローズンミント", "#c8eedd"], ["ラベンダー", "#d9c8f0"], ["サクラピンク", "#f6c1cf"]].map(([n, fb]) => ({ min: 80, color: hex(n, fb) })) }) // 中身は3色だけ（多いとごちゃごちゃする）
    : "";
  // 大瓶に進化したときと同じ、4つの角のキラキラ（金・白・ピンク）。ぱっと開いて、くるっと回って消える
  const sparkCols = ["#ffe08a", "#ffffff", "#fff6c8", "#ffc4dc"];
  const sparks = [[8, 12, 14], [30, 8, 10], [70, 10, 16], [93, 16, 11], [4, 44, 9], [96, 46, 15], [22, 50, 12], [78, 52, 10],
    [12, 82, 16], [36, 92, 9], [64, 94, 13], [90, 84, 10], [42, 22, 9], [58, 30, 12], [50, 70, 10], [28, 30, 8], [72, 32, 8]]
    .map(([x, y, sz], i) => `<i class="gm-spark" style="left:${x}%;top:${y}%;width:${Math.round(sz * 1.45)}px;background:${sparkCols[i % sparkCols.length]};--d:${((i * 0.37) % 2.4).toFixed(2)}s"></i>`).join("");
  return `<div class="guide-merge" aria-hidden="true">
    <span class="gm-rays"></span><span class="gm-glow"></span>
    ${smalls}
    <div class="gm-big">${big}</div>
    ${sparks}
  </div>`;
}

// 「ほかにもあるよ」の絵：はねる女の子のまわりに、ごはん・からだ・服・貯金のマークがふわふわ
function guideOtherArt() {
  const items = [["meals", "ごはん", 15, 24, "★"], ["body", "からだ", 85, 24, "♥"], ["clothes", "姿勢", 15, 70, "♥"], ["savings", "貯金", 85, 70, "★"]];
  const icons = items.map(([page, label, x, y, deco], i) => {
    const svg = document.querySelector(`.tabbar-btn[data-page="${page}"] svg`);
    return `<span class="go-icon" style="left:${x}%;top:${y}%;--d:${(i * 0.6).toFixed(1)}s">
      <span class="go-bubble">${svg ? svg.outerHTML : ""}<i class="go-deco ${deco === "♥" ? "heart" : "star"}">${deco}</i></span><b>${label}</b></span>`;
  }).join("");
  const sparkCols = ["#ffe08a", "#ffffff", "#ffc4dc"];
  const sparks = [[34, 12, 12], [66, 10, 15], [6, 46, 10], [94, 46, 13], [40, 90, 10], [60, 92, 12], [28, 52, 9], [72, 50, 9]]
    .map(([x, y, sz], i) => `<i class="gm-spark" style="left:${x}%;top:${y}%;width:${sz}px;background:${sparkCols[i % 3]};--d:${((i * 0.41) % 2.4).toFixed(2)}s"></i>`).join("");
  const girl = typeof nCharacterHtml === "function" ? nCharacterHtml("hands") : "";
  return `<div class="guide-other" aria-hidden="true"><span class="go-light"></span>${sparks}<div class="go-girl">${girl}<span class="go-shadow"></span></div>${icons}</div>`;
}

// 「一日の終わりにシェイク」の絵：3色の層の小瓶がゆれて → ぱっと光って → まざった1色になる（くり返し）
function guideShakeArt() {
  // ピラティス・ダンス・筋トレ → まざると「コーラルピンク」（かわいい色になる組み合わせ）
  const logs = [{ type: "pilates", min: 10, ts: 1 }, { type: "dance", min: 15, ts: 2 }, { type: "strength", min: 10, ts: 3 }];
  let mix = guideMixHex();
  try {
    if (typeof mixDayColor === "function") mix = mixDayColor({ pilates: 10, dance: 15, strength: 10 }, (t) => (sportById(t) || { color: "#ddd" }).color, (t) => (sportById(t) || {}).deep || 1).hex;
  } catch (e) { /* 計算できないときは見本の色 */ }
  const shape = BOTTLES[2];
  const sparks = [[18, 20, 12], [82, 24, 14], [12, 70, 10], [88, 68, 12], [50, 6, 10]]
    .map(([x, y, sz], i) => `<i class="gs-spark" style="left:${x}%;top:${y}%;width:${sz}px;--d:${(i * 0.05).toFixed(2)}s"></i>`).join("");
  return `<div class="guide-shake" aria-hidden="true">
    <div class="gs-jar">
      <div class="gs-layer gs-before">${bottleHtml(logs, shape, 0, SMALL_FULL_MIN)}</div>
      <div class="gs-layer gs-after">${bottleHtml(logs, shape, 0, SMALL_FULL_MIN, mix)}</div>
    </div>
    ${["l", "r"].map((side) => `<svg class="gs-lines ${side}" viewBox="0 0 22 56"><path d="M10 4 Q0 28 10 52"/><path d="M19 15 Q12 28 19 41"/></svg>`).join("")}
    ${sparks}
  </div>`;
}

function guideMixHex() {
  const c = typeof DAY_COLORS !== "undefined" && DAY_COLORS.find((x) => x.name === "サクラピンク");
  return c ? c.hex : "#f6c1cf";
}

// 「|」のところでだけ改行する（ことばの途中で切れないように）。「\n」は必ず改行、**…** は太字
function guideLines(t) {
  return t.split("\n").map((line) => `<span class="guide-line">${line.split("|").map((w) => `<span class="nb">${w.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</span>`).join("")}</span>`).join("");
}

let guideStep = 0;
function drawGuide(dir = 0) {
  const s = GUIDE_STEPS[guideStep];
  const last = guideStep === GUIDE_STEPS.length - 1;
  $("guide-char").innerHTML = typeof nCharacterHtml === "function" ? nCharacterHtml(s.pose) : "";
  $("guide-art").innerHTML = s.art();
  // 1枚絵のページは、キャラと瓶のかわりに絵をそのまま出す
  const photo = $("guide-photo");
  photo.hidden = !s.photo;
  if (s.photo) photo.src = s.photo;
  photo.closest(".news-hero").classList.toggle("has-photo", !!s.photo);
  $("guide-art").classList.toggle("wide", !!s.wide);
  $("guide-art").classList.toggle("full", !!s.noChar);
  $("guide-char").hidden = !!s.noChar;
  $("guide-title").textContent = s.title;
  $("guide-text").innerHTML = guideLines(s.text) + (s.note ? `<p class="guide-note">${guideLines(s.note)}</p>` : "");
  $("guide-dots").innerHTML = GUIDE_STEPS.map((_, i) => `<i class="${i === guideStep ? "on" : ""}"></i>`).join("");
  $("guide-back").style.visibility = guideStep === 0 ? "hidden" : "";
  $("guide-next").textContent = last ? "はじめよう！" : "次へ";
  $("guide-skip").style.visibility = last ? "hidden" : "";
  const t = $("guide-track");
  if (dir && t.animate && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    t.animate([{ transform: `translateX(${dir * 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
}
function openGuide() {
  guideStep = 0;
  drawGuide();
  $("guide-modal").hidden = false;
}
function closeGuide(startTour = false) {
  $("guide-modal").hidden = true;
  if (startTour) setTimeout(startTour_, 350); // 「はじめよう！」で閉じたら、画面の上でのチュートリアルへ
  if (!data.guideSeen) {
    data.guideSeen = true;
    saveData();
  }
}
const guideGo = (d) => {
  const n = guideStep + d;
  if (n < 0) return;
  if (n >= GUIDE_STEPS.length) return closeGuide(true);
  guideStep = n;
  drawGuide(d);
};
$("guide-next").addEventListener("click", () => guideGo(1));
$("guide-back").addEventListener("click", () => guideGo(-1));
$("guide-skip").addEventListener("click", () => closeGuide());
// 指で左右にめくることもできる
(() => {
  let sx = 0, sy = 0;
  const card = document.querySelector(".guide-card");
  card.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  card.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) guideGo(dx < 0 ? 1 : -1);
  });
})();
// 設定の「使い方を見る」：スライドではなく、見たいチュートリアルを選んで始める（js/news.js の下のほう）
$("settings-news").addEventListener("click", () => {
  $("settings-modal").hidden = true;
  openTourMenu();
});
// はじめての人：最初の設定（体重）が終わったら出す
$("weight-form").addEventListener("submit", () => {
  setTimeout(() => {
    if (data.weight && !data.guideSeen && !(data.logs || []).length) openGuide();
  }, 600);
});
// 体重は入れたけど、まだ記録がない人にも出す（もう使っている人には出さない）
if (data.weight && !data.guideSeen && !(data.logs || []).length) setTimeout(openGuide, 800);

// =========================================================
// チュートリアル：使い方ガイドのあと、本物の画面のボタンを1つずつ光らせて説明する
// （まわりを暗くして、説明するところだけ丸く明るくする）
// =========================================================

const TOURS = {};
TOURS.home = [
  { sel: "#jar", text: "これが<b>今日の小瓶</b>。<br>運動を記録すると、ここに色がたまっていくよ" },
  { sel: "#weather", text: `今日の<b>天気と気温</b>も、ここで見られるよ。<br><b>夜${typeof NIGHT_FROM !== "undefined" ? NIGHT_FROM : 21}時から</b>は、<b>明日の天気</b>になるよ。<br>天気の<b>地域</b>は、設定で変えられるよ` },
  { sel: "#n-figure", text: "キャラを<b>タップ</b>すると、<br>いろいろ<b>おしゃべり</b>してくれるよ" },
  { sel: "#sports", text: "今日した運動は<b>ここから選んでね</b>。<br>運動をタップして、時間を入れるだけ！" },
  { sel: ".today.card", text: "今日の運動の時間はここに出るよ。<br><b>35分で小瓶が満タン！</b>" },
  { sel: "#quiz-card", text: "<b>ピラティスクイズ</b>。<br>答えるとコインがもらえるよ" },
  { sel: "#coin-btn", text: "コインはここにたまるよ。<br>タップすると<b>ガチャ</b>がひけるよ" },
  { sel: "#settings-btn", text: "使い方は<b>設定</b>から<br>いつでも見なおせるよ" },
  { sel: "#sports", text: "準備はばっちり！<br>さっそく<b>今日の運動を記録</b>してみよう", last: true },
];
// ごはん・からだ・服・貯金は、はじめてその画面を開いたときに1回だけ（up：そのまわりのカードごと光らせる）
TOURS.meals = [
  { sel: "#meal-week", text: "今週のごはんの記録だよ。<br>おやつをがまんした日には<b>花まる</b>がつくよ" },
  { sel: "#meal-cards > :first-child", text: "朝・昼・夜のごはんを<b>タップで記録</b>してね。<br>記録すると<b>コイン+1</b>（1日1回）" },
  { sel: "#snack-row", up: ".card", text: "おやつ・つまみ食いを<b>しなかった日</b>は、<br>その日の小瓶に<b>星</b>がうかぶよ" },
  { sel: "#page-meals .day-nav", text: "‹ › で、<b>前の日</b>のごはんも<br>あとから記録できるよ", last: true },
];
TOURS.body = [
  { sel: "#body-week", text: "今週のからだの記録だよ。<br>1週間の調子がひと目でわかるよ" },
  { sel: "#condition-row", up: ".card", text: "<b>体調・気分</b>をタップで記録してね。<br>記録すると<b>コイン+1</b>（1日1回）" },
  { sel: "#poop-row", text: "お通じが「出た」日は、<br>その日の小瓶に<b>すっきりの泡</b>がのぼるよ" },
  { sel: "#period-btn", up: ".card", text: "<b>生理</b>の記録はここ。<br>始まった日と終わった日を押してね。<br>記録すると、<b>次の生理と排卵日の目安</b>が出るよ" },
  // 基礎体温（まだはじめていない人：ボタンの説明／はじめている人：入力の説明）
  { sel: "#temp-start-btn", text: "<b>基礎体温</b>は、やってもやらなくてもOK。<br>このボタンを押すと、<b>体温を入れる欄</b>が出るよ。<br>毎朝はかって入れると、排卵日の予測の<b>精度が上がる</b>よ" },
  { sel: "#temp-card", text: "朝おきてすぐ、布団の中で体温をはかって、<br>−・＋で数字を合わせて「<b>記録</b>」を押してね。<br>やってもやらなくてもOK。続けると予測の<b>精度が上がる</b>よ" },
];
// 「基礎体温もつける」をはじめて押したとき：入れ方の説明
TOURS.temp = [
  { sel: "#temp-value", up: ".temp-row", text: "ここで体温を入れてね。<br>前の日の数字から始まるので、<b>−・＋</b>で少し動かすだけでOK" },
  { sel: "#temp-save", text: "合わせたら「<b>記録</b>」を押してね。<br>朝おきてすぐ、布団の中ではかるのがコツだよ" },
  { sel: ".temp-links", text: "「<b>グラフを見る</b>」で体温の線が見られるよ。<br>やめたいときは「はかるのをやめる」（記録は残るよ）" },
  { text: "基礎体温は、<b>やってもやらなくてもOK</b>。<br>続けると、体温が上がった日から排卵日がわかって、<b>予測の精度が上がる</b>よ" },
];
const TA_DRESS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.5h6l-.8 4.2L19 21H5l4.8-14.3Z" fill="currentColor"/><path d="M9.6 6.7h4.8" stroke="#fff" stroke-width="1.2"/></svg>`;
// 姿勢タブ（上：姿勢チェック、下：好きな服）
const TA_FIG = (view) => { const f = document.querySelector(`.posture-btn[data-view="${view}"] .posture-fig`); return f ? f.outerHTML : ""; };
TOURS.clothes = [
  { sel: ".posture-card", text: "ここは<b>姿勢チェック</b>。<br>写真を撮ると、<b>体のポイントが自動で</b>ついて、<br>姿勢の傾向を教えてくれるよ" },
  { sel: '.posture-btn[data-view="side"]', text: "<b>横から</b>、全身が入るように撮ってね。<br>耳・肩・腰・ひざ・くるぶしの並び方を見るよ" },
  { sel: '.posture-btn[data-view="back"]', text: "<b>後ろから</b>も撮ってね。<br>肩と骨盤の<b>左右の高さ</b>をくらべるよ" },
  {
    get art() { return `<div class="ta-posture">${TA_FIG("side")}${TA_FIG("back")}</div>`; },
    text: "撮ったら、写真の上に点と線が出るよ。<br>点がずれていたら<b>指で動かして</b>直せるよ。<br>結果は、写真から見た<b>傾向の目安</b>だよ",
  },
  { text: "<b>月に1回</b>撮って、「<b>くらべる</b>」で<br>先月の自分と並べてみよう。<br>撮ったら<b>コイン+1</b>（1日1回）" },
  { sel: "#page-clothes .clothes-title", text: "下は<b>好きな服</b>。<br>お気に入りの服を着て写真を撮って、<br>前回とくらべられるよ" },
  { sel: "#add-cloth", text: "服は<b>ここから登録</b>できるよ。<br>写真はこのスマホの中にだけ保存されるよ", last: true },
];
// はじめて運動を記録したあと（ホーム）
TOURS.firstLog = [
  { sel: "#log-list > :first-child", text: "記録は<b>ここにたまっていく</b>よ。<br>まちがえたら「直す」で、時間を変えたり<b>取り消し</b>たりできるよ" },
  { sel: "#jar", text: "今日の小瓶に色が入ったよ！<br><b>35分で満タン</b>。満タンになると<b>コイン+3</b>" },
  { sel: ".today.card", text: "満タンをこえても、運動はちゃんと<b>カウント</b>されるよ。<br>そのあとも30分ごとに<b>おまけコイン+1</b>。目指せ満タン！" },
  { sel: "#day-end-btn", text: "その日の運動が終わったら<br>「<b>今日はおしまい</b>」を押してね。<br>小瓶を<b>シェイク</b>して、1色にまぜられるよ" },
];
// はじめてシェイクしたあと：いっしょに「瓶の棚」へ行って、たまり方と大瓶を説明する
// （keep：はじめは見えていなくても残す／before：その説明の前にすること）
const openSmallShelf = () => {
  const btn = document.querySelector('.tabbar-btn[data-page="shelf"]');
  if (btn) btn.click();
  if (typeof showShelfView === "function") showShelfView("small");
};
TOURS.firstShake = [
  { text: "シェイクおつかれさま、<b>がんばったね！</b><br>色がついた小瓶は、<b>瓶の棚</b>にかざられていくよ。<br>いっしょに見にいこう！", nextLabel: "見にいく" },
  { keep: true, before: openSmallShelf, sel: "#small-shelf .small-slot:last-of-type", text: "シェイクした小瓶は、<b>ここに並んでいく</b>よ。<br>札には、出た色の名前がつくよ" },
  { keep: true, sel: ".pool-card", text: "小瓶の合計の分数はここ。<br><b>245分</b>たまったら…" },
  { keep: true, sel: "#merge-btn", text: "ここで<b>大瓶に合成</b>できるよ！<br>小瓶が集まって、ごほうびの大瓶に進化するよ" },
  { keep: true, sel: '.shelf-switch-btn[data-shelf="big"]', text: "できた大瓶は「<b>大瓶の棚</b>」に飾られるよ。<br>チャームやリボンで着せ替えもできるよ" },
  { keep: true, sel: '.shelf-switch-btn[data-shelf="color"]', text: `シェイクで出た色は「<b>色図鑑</b>」に集まるよ。<br>ぜんぶで${typeof DAY_COLORS !== "undefined" ? DAY_COLORS.length : 74}色！ 集めてみてね` },
];
// はじめて大瓶に合成して「チャームを選ぶ」を押したとき：着せ替えの説明
// 着せ替え：タブを本当に切りかえて、そのページを見せながら説明する（もどるで前のタブにもどる）
const charmTabTo = (tab) => () => { const t = $(`charm-tab-${tab}`); if (t && !t.hidden && t.getAttribute("aria-selected") !== "true") t.click(); };
TOURS.charm = [
  { keep: true, before: charmTabTo("charm"), sel: "#charm-preview", up: ".charm-stage", text: "ここに瓶が出るよ。<br>つけたチャームやリボンが、<b>すぐ見られる</b>よ" },
  { keep: true, before: charmTabTo("charm"), sel: "#charm-grid", text: "持っているチャームから選んでね。<br><b>タップでつける、もう一度タップではずす</b>よ。<br>ぜんぶで5個までつけられるよ" },
  { keep: true, before: charmTabTo("charm"), sel: "#chain-rows", text: "チャームは、首のチェーンの<b>左・真ん中・右</b>に下げられるよ。<br>場所を選んでから、チャームを押してね。1か所に3個まで縦につなげて、<b>順番やチェーンの長さ</b>も変えられるよ" },
  { keep: true, before: charmTabTo("ribbon"), sel: "#charm-grid", with: ".charm-tabs", bottom: true, text: "「<b>リボン</b>」を押すと、<b>リボンのページ</b>になるよ。<br>タップで首にリボンを結べるよ（1つだけ）。<br>リボンはリボンガチャで集めてね" },
  { keep: true, before: charmTabTo("look"), sel: "#charm-grid", with: ".charm-tabs", bottom: true, look: true, text: "「<b>中身</b>」を押すと、<b>中身の見た目</b>を選べるよ。<br>層のまま・まぜる・色図鑑の色から選べるよ<br>（運動の記録は消えないよ）" },
  { keep: true, before: charmTabTo("charm"), sel: "#charm-save", text: "決まったら「<b>これにする</b>」。<br>あとから<b>何度でも付け替え</b>られるよ" },
];
// 内容を作り直したチュートリアルは、名前をかえて、もう一度だけ出す
const TOUR_SEEN_KEY = { clothes: "clothes3" }; // 11/29 服 → 姿勢タブになって作り直し
const tourSeenKey = (name) => TOUR_SEEN_KEY[name] || name;
TOURS.savings = [
  { before: () => typeof showSavingsView === "function" && showSavingsView("jar"), sel: "#savings-jar", text: "これが<b>貯金瓶</b>。<br>入れた分だけコインがたまっていくよ" },
  { sel: "#savings-setup-btn", text: "まずは<b>目標の金額</b>を決めよう。<br>毎週いくら入れたらいいか計算するよ" },
  { sel: "#savings-weekly", text: "毎週の分を入れたら押してね。<br><b>コイン+5</b>（1週間に1回）" },
  { sel: "#savings-extra", text: "追加で入れたときはこっち。<br><b>コイン+3</b>（1日1回）" },
  {
    sel: "#savings-deco", nextLabel: "着せ替えてみる",
    text: "大瓶がまだなくても、ここで<b>チャームやリボン</b>が使えるよ！<br>ガチャで集めたら、貯金瓶を<b>着せ替え</b>してみよう",
    // 押したら着せ替えの画面を開いて、そのまま着せ替えの説明へ
    after: () => { $("savings-deco").click(); },
  },
];
// スイーツ貯金（12/3）。本気モードのときだけ、カロリーの説明も
const sweetsView = () => typeof showSavingsView === "function" && showSavingsView("sweets");
Object.defineProperty(TOURS, "sweets", { enumerable: true, get: () => [
  { keep: true, before: sweetsView, sel: ".savings-switch", text: "貯金のページは<b>「スイーツ貯金」</b>と<b>「貯金箱」</b>の2つになったよ。<br>開くと、はじめはスイーツ貯金" },
  { keep: true, sel: "#sweets-pick", text: "<b>おやつを買いたくなったら</b>、ここを開いてね。<br>買うのをがまんできたら、<br>そのおやつ代は<b>まるごとあなたのもの</b>！<br>使わずにすんだお金が、<br>スイーツ貯金にたまっていくよ" },
  { keep: true, sel: "#sweets-edit-toggle", text: "よく買うおやつは「<b>＋登録する</b>」で追加。<br>「<b>編集</b>」で名前・金額を直せるよ" + (typeof honkiOn === "function" && honkiOn() ? "（カロリーも）" : "") },
  { keep: true, sel: "#sweets-jar", art: `<div class="ta-sweets"><span class="ta-sw-yes">がまんする</span><span class="ta-sw-no">買う</span></div>`, text: "「<b>がまんする</b>」を選ぶと、<br>おやつの値段が<b>コイン</b>になって、瓶にたまるよ<br>（本物のお金は動かないよ）" },
  { keep: true, sel: "#sweets-k", up: ".sweets-k", text: "「<b>買う</b>」を選んでもだいじょうぶ。<br>「おいしく食べてね」って言うよ。<br>まちがえたときは「取り消す」でもどせるよ" },
  { keep: true, sel: "#sweets-goal", text: "<b>ごほうびの目標</b>を決めると、<br>「あと○○円で美容院」みたいに出るよ。<br>達成したら<b>お祝い</b>！" },
  ...(typeof honkiOn === "function" && honkiOn() ? [{ keep: true, sel: "#sweets-total", up: ".sweets-money", text: "<b>本気モード</b>では、がまんしたおやつのカロリーを<br>「今月あと何kcal」から<b>ひいて</b>、<br>買ったときは<b>足す</b>よ" }] : []),
  { keep: true, sel: "#sweets-deco", nextLabel: "着せ替えてみる", text: "スイーツ貯金の瓶も<b>着せ替え</b>できるよ！<br>ガチャで集めた<b>チャームやリボン</b>を、<br>貯金箱とは別々にかざれるよ", after: () => $("sweets-deco").click() },
] });
// はじめて貯金のページを開いた人：2つあること → スイーツ貯金 → 着せ替え → 貯金箱 の順に（7まい。本気モードのときは+1）
Object.defineProperty(TOURS, "savingsNew", { enumerable: true, get: () => {
  const jarView = () => typeof showSavingsView === "function" && showSavingsView("jar");
  const honki = typeof honkiOn === "function" && honkiOn();
  return [
    { keep: true, before: sweetsView, sel: ".savings-switch", text: "貯金は<b>2つ</b>あるよ！<br>おやつをがまんして貯める<b>「スイーツ貯金」</b>と、<br>本物の貯金を記録する<b>「貯金箱」</b>" },
    { keep: true, sel: "#sweets-pick", text: "<b>おやつを買いたくなったら</b>、ここを開いてね。<br>買うのをがまんできたら、<br>そのおやつ代は<b>まるごとあなたのもの</b>！<br>使わずにすんだお金が、<br>スイーツ貯金にたまっていくよ" },
    { keep: true, sel: "#sweets-jar", art: `<div class="ta-sweets"><span class="ta-sw-yes">がまんする</span><span class="ta-sw-no">買う</span></div>`, text: "「<b>がまんする</b>」を押すと、<br>おやつ代が<b>コイン</b>になって瓶にたまるよ。<br>買って食べる日も、もちろんOK！<br>よく買うおやつは「<b>＋登録する</b>」で追加してね" },
    { keep: true, sel: "#sweets-goal", text: "<b>ごほうびの目標</b>を決めると、<br>「あと○○円で美容院」みたいに出るよ。<br>達成したら<b>お祝い</b>！" },
    ...(honki ? [{ keep: true, sel: "#sweets-total", up: ".sweets-money", text: "<b>本気モード</b>では、がまんしたおやつのカロリーを<br>「今月あと何kcal」から<b>ひいて</b>、<br>買ったときは<b>足す</b>よ" }] : []),
    { keep: true, sel: "#sweets-deco", text: "瓶は<b>着せ替え</b>できるよ！<br>ガチャで集めた<b>チャームやリボン</b>をつけてね。<br>スイーツ貯金と貯金箱、<b>どっちの瓶も</b>かざれるよ" },
    { keep: true, before: jarView, sel: ".sv-switch-btn[data-sv='jar']", text: "となりの<b>「貯金箱」</b>は、<br>本物の貯金を記録するところだよ" },
    { keep: true, sel: ["#savings-setup-btn", "#savings-weekly", "#savings-jar"], text: "まずは<b>目標の金額</b>を決めよう。<br>目標の日を入れると、<br>毎週いくら入れたらいいか計算するよ" },
  ];
} });
let TOUR_STEPS = TOURS.home;
let tourName = "home";

let tourStep = 0;
let tourEl = null;
function tourBuild() {
  if (tourEl) return tourEl;
  tourEl = document.createElement("div");
  tourEl.className = "tour";
  tourEl.hidden = true;
  tourEl.innerHTML = `<div class="tour-hole"></div>
    <div class="tour-bubble" role="dialog" aria-live="polite">
      <div class="tour-char"></div>
      <div class="tour-art"></div>
      <p class="tour-text"></p>
      <div class="tour-foot"><button class="text-btn tour-skip" type="button">スキップ</button><span class="tour-count"></span><button class="choice-btn tour-back" type="button">もどる</button><button class="primary-btn tour-next" type="button">次へ</button></div>
    </div>`;
  document.body.append(tourEl);
  tourEl.querySelector(".tour-next").addEventListener("click", () => tourGo(1));
  tourEl.querySelector(".tour-skip").addEventListener("click", tourEnd);
  tourEl.querySelector(".tour-back").addEventListener("click", () => tourGo(-1));
  window.addEventListener("resize", () => !tourEl.hidden && tourPlace());
  return tourEl;
}
function startTour_(name = "home") {
  tourName = name;
  TOUR_STEPS = TOURS[name];
  if (name === "home") {
    const home = document.querySelector('.tabbar-btn[data-page="home"]');
    if (home) home.click(); // ホーム画面で説明する
  }
  tourBuild();
  // 今の画面で見えているところだけで説明する（数字がとばないように。最後の1つで「わかった！」）
  const lookHidden = !$("charm-tab-look") || $("charm-tab-look").hidden; // 貯金瓶には「中身」がない
  const steps = TOURS[name].filter((st) => !(st.look && lookHidden) && (st.keep || tourTarget(st)));
  if (!steps.length) return;
  TOUR_STEPS = steps.map((st, i) => ({ ...st, last: i === steps.length - 1 }));
  tourStep = 0;
  tourEl.hidden = false;
  document.documentElement.classList.add("touring");
  tourShow();
}
function tourTarget(st = TOUR_STEPS[tourStep]) {
  if (!st.sel) return document.body; // 光らせるところがない説明（まん中に出す）
  if (Array.isArray(st.sel)) {
    // いくつかの候補のうち、見えているものを光らせる
    for (const one of st.sel) { const el = tourTarget({ ...st, sel: one }); if (el) return el; }
    return null;
  }
  let el = document.querySelector(st.sel);
  if (el && st.up) el = el.closest(st.up) || el;
  if (!el || el.closest("[hidden]")) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null; // 見えていないところ（まだ服がない、など）はとばす
}
function tourShow() {
  const st = TOUR_STEPS[tourStep];
  if (st.before && !st.beforeDone) {
    // ページを開くなど、説明の前にすることをして、少し待ってから
    st.beforeDone = true;
    st.before();
    // 画面が切りかわるあいだは、光る枠もふきだしもかくす（前の説明の文字が一瞬見えないように）
    const bub = tourEl.querySelector(".tour-bubble");
    tourEl.querySelector(".tour-hole").style.opacity = "0";
    bub.style.visibility = "hidden";
    return setTimeout(() => { tourEl.querySelector(".tour-hole").style.opacity = ""; bub.style.visibility = ""; tourShow(); }, 600);
  }
  const el = tourTarget();
  if (!el) return tourGo(1); // 見つからないところは、とばす
  const art = tourEl.querySelector(".tour-art");
  art.innerHTML = st.art || "";
  art.hidden = !st.art;
  if (st.sel) el.scrollIntoView({ block: "center", behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
  tourEl.querySelector(".tour-text").innerHTML = st.text;
  tourEl.querySelector(".tour-count").textContent = `${tourStep + 1} / ${TOUR_STEPS.length}`;
  tourEl.querySelector(".tour-next").textContent = st.nextLabel || (st.last ? (tourName === "home" ? "はじめる！" : "わかった！") : "次へ");
  tourEl.querySelector(".tour-skip").style.visibility = st.last ? "hidden" : "";
  tourEl.querySelector(".tour-back").hidden = tourStep === 0; // 1つ目のときは、もどれない
  tourEl.querySelector(".tour-char").innerHTML = typeof nCharacterHtml === "function" ? nCharacterHtml(st.last ? "jump" : tourStep % 2 ? "pointUp" : "pointSide") : "";
  requestAnimationFrame(tourPlace);
}
function tourPlace() {
  const el = tourTarget();
  if (!el) return;
  const st = TOUR_STEPS[tourStep];
  const hole = tourEl.querySelector(".tour-hole");
  const bub = tourEl.querySelector(".tour-bubble");
  if (!st.sel) {
    // まん中に小さな穴（見えない）を置いて、全体を暗くする。ふきだしは画面のまん中
    Object.assign(hole.style, { left: "50%", top: "50%", width: "0px", height: "0px" });
    bub.style.top = `${Math.max(8, (innerHeight - bub.offsetHeight) / 2)}px`;
    return;
  }
  let r = el.getBoundingClientRect();
  // with：いっしょに光らせるところ（タブとページを、ひとつの枠で）
  if (st.with) {
    const w = document.querySelector(st.with);
    if (w) {
      const q = w.getBoundingClientRect();
      const L = Math.min(r.left, q.left), T = Math.min(r.top, q.top), R = Math.max(r.right, q.right), B = Math.max(r.bottom, q.bottom);
      r = { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T };
    }
  }
  const pad = 8;
  bub.classList.toggle("compact", !!st.bottom);
  hole.style.left = `${r.left - pad}px`;
  hole.style.top = `${r.top - pad}px`;
  hole.style.width = `${r.width + pad * 2}px`;
  hole.style.height = `${r.height + pad * 2}px`;
  // ふきだしは、光らせたところの下（下に場所がなければ上）
  const bh = bub.offsetHeight;
  const below = r.bottom + pad + 14;
  // bottom：ふきだしは画面のいちばん下に（光らせたところをかくさないように）
  const top = st.bottom ? innerHeight - bh - 8 : below + bh < innerHeight - 8 ? below : Math.max(8, r.top - pad - 14 - bh);
  bub.style.top = `${top}px`;
  bub.classList.toggle("up", top < r.top);
}
function tourGo(d) {
  const cur = TOUR_STEPS[tourStep];
  if (d > 0 && cur && cur.after) {
    // このあとに別の画面を開く説明：ここで終わりにして、開いたあとの説明につなぐ
    tourEnd();
    cur.after();
    return;
  }
  const n = tourStep + d;
  if (n < 0) return;
  if (n >= TOUR_STEPS.length) return tourEnd();
  // もどるときは、その説明の前にすること（設定を開く・閉じるなど）を、もう一度する
  if (d < 0) for (let i = n; i < TOUR_STEPS.length; i++) TOUR_STEPS[i].beforeDone = false;
  tourStep = n;
  tourShow();
}
// はじめてシェイクしたら、いっしょに瓶の棚へ
$("shake-ok").addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.firstShake) return;
  if (alreadyUsed("firstShake")) return markTourSeen("firstShake");
  setTimeout(() => {
    const busy = (tourEl && !tourEl.hidden) || document.querySelector(".modal-backdrop:not([hidden])");
    if (!busy) startTour_("firstShake");
  }, 500);
});
// はじめて大瓶に合成して「チャームを選ぶ」を押したら、着せ替えの説明
// 大瓶は「中身」も変えられるので、貯金瓶で着せ替えの説明を見ていても、はじめての大瓶でもう一度（大瓶用）
$("merge-ok").addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.charmBig) return;
  if (alreadyUsed("charmBig")) return markTourSeen("charmBig");
  setTimeout(() => {
    if (!$("charm-modal").hidden && !(tourEl && !tourEl.hidden)) startTour_("charmBig");
  }, 600);
});
// もうその機能を使っている人か（使っている人には、チュートリアルを自動では出さない）
function alreadyUsed(name) {
  const has = (o) => !!o && Object.keys(o).length > 0;
  const decoOn = (b) => !!b && ((Array.isArray(b.charms) && b.charms.length) || b.charm || b.ribbon);
  switch (name) {
    case "meals": return has(data.meals);
    case "body": return has(data.body) || (data.periods || []).length > 0;
    case "clothes": return (data.posture || []).length > 0; // 姿勢チェックをもう撮った人
    case "savings": return savingsStarted();
    case "firstLog": return (data.logs || []).length > 1;          // 今の1件より前にも記録がある
    case "firstShake": return Object.keys(data.shakes || {}).length > 1; // 今のシェイクより前にもシェイクしている
    case "gacha": { const g = data.gacha || {}; return (g.owned || []).length > 0 || (g.shards || 0) > 0 || !!g.freeDay; }
    case "charmBig": return (data.bigBottles || []).length > 1 || (data.bigBottles || []).some(decoOn); // 2本目からの人・もう飾った人には出さない（できたばかりの大瓶の中身は最初から「まぜる」）
    case "charm": return (data.bigBottles || []).some(decoOn) || decoOn(data.savings && data.savings.deco);
    default: return false;
  }
}
function markTourSeen(name) {
  if (!data.toursSeen) data.toursSeen = {};
  if (!data.toursSeen[tourSeenKey(name)]) {
    data.toursSeen[tourSeenKey(name)] = true;
    saveData();
  }
}
// 貯金瓶をもう使いはじめているか（金額・入れた記録・チャームのどれかがある）
function savingsStarted() {
  const s = data.savings;
  if (!s) return false;
  const d = s.deco || {};
  return !!(s.weekly || s.goal || (s.deposits && s.deposits.length) || (d.charms && d.charms.length) || d.ribbon);
}
// はじめて「基礎体温もつける」を押したら、入れ方の説明
$("temp-start-btn").addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.temp) return;
  setTimeout(() => {
    if (!$("temp-card").hidden && !(tourEl && !tourEl.hidden)) startTour_("temp");
  }, 400);
});
// はじめて「月で見る」を開いたら
document.querySelectorAll("[data-month-tab]").forEach((b) => b.addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.month) return;
  setTimeout(() => {
    if (!$("month-screen").hidden && !(tourEl && !tourEl.hidden)) startTour_("month");
  }, 600);
}));
// はじめてガチャの画面を開いたら（もうガチャをひいたことがある人には出さない）
$("coin-btn").addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.gacha) return;
  if (alreadyUsed("gacha")) return markTourSeen("gacha");
  setTimeout(() => {
    if (!$("gacha-screen").hidden && !(tourEl && !tourEl.hidden)) startTour_("gacha");
  }, 700);
});
// 着せ替えの画面をはじめて開いたら（貯金瓶の「着せ替え」から）、着せ替えの説明
$("savings-deco").addEventListener("click", () => {
  if (data.toursSeen && data.toursSeen.charm) return;
  if (alreadyUsed("charm")) return markTourSeen("charm");
  setTimeout(() => {
    if (!$("charm-modal").hidden && !(tourEl && !tourEl.hidden)) startTour_("charm");
  }, 600);
});
// はじめて運動を記録したら、記録のたまり方・満タン・シェイクを説明する
document.addEventListener("log-recorded", () => {
  if (data.toursSeen && data.toursSeen.firstLog) return;
  if (alreadyUsed("firstLog")) return markTourSeen("firstLog");
  setTimeout(() => {
    const busy = (tourEl && !tourEl.hidden) || document.querySelector(".modal-backdrop:not([hidden])");
    const home = document.getElementById("page-home");
    if (!busy && home && !home.hidden) startTour_("firstLog");
  }, 900);
});
// ごはん・からだ・服・貯金：はじめて開いたときにチュートリアル
document.querySelectorAll(".tabbar-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const page = btn.dataset.page;
    if (!["meals", "body", "clothes", "savings"].includes(page)) return; // 画面を開いたときに自動で出すのは、この4つだけ
    // 貯金：スイーツ貯金の説明をまだ見ていなければ、だれにでも1回だけ（新しくできたので）
    if (page === "savings" && !(data.toursSeen && data.toursSeen.sweets)) {
      // もう貯金箱を使っている人はスイーツ貯金の説明だけ、はじめての人は2つまとめて
      const name = alreadyUsed("savings") || (data.toursSeen && data.toursSeen.savings) ? "sweets" : "savingsNew";
      setTimeout(() => {
        const busy = (tourEl && !tourEl.hidden) || document.querySelector(".modal-backdrop:not([hidden])");
        if (!busy && !$("page-savings").hidden) startTour_(name);
      }, 450);
      return;
    }
    // 貯金：もう金額やチャームを設定している人には出さない（何度も出ないように「見た」にしておく）
    // もう記録がある人には出さない（何度も出ないように「見た」にしておく）
    if (alreadyUsed(page)) return markTourSeen(page);
    if (data.toursSeen && data.toursSeen[tourSeenKey(page)]) return;
    setTimeout(() => {
      const busy = (tourEl && !tourEl.hidden) || document.querySelector(".modal-backdrop:not([hidden])");
      const shown = document.getElementById(`page-${page}`);
      if (!busy && shown && !shown.hidden) startTour_(page);
    }, 450);
  });
});
function tourEnd() {
  if (tourEl) tourEl.hidden = true;
  if (!data.toursSeen) data.toursSeen = {};
  if (tourName === "savingsNew") { data.toursSeen.sweets = true; data.toursSeen.savings = true; } // 2つまとめて見た
  if (!data.toursSeen[tourSeenKey(tourName)]) {
    data.toursSeen[tourSeenKey(tourName)] = true;
    saveData();
  }
  document.documentElement.classList.remove("touring");
  window.scrollTo({ top: 0 });
}

// ---------- 使い方を見る：チュートリアルを選んで始める ----------
const openTab = (page) => {
  const btn = document.querySelector(`.tabbar-btn[data-page="${page}"]`);
  if (btn) btn.click();
};
// 着せ替えの説明は、いちばん新しい大瓶（なければ貯金瓶）の着せ替え画面で
function openDressUp() {
  const bigs = typeof bigBottlesOldestFirst === "function" ? bigBottlesOldestFirst() : [];
  if (bigs.length) {
    openTab("shelf");
    if (typeof showShelfView === "function") showShelfView("big");
    openCharmPicker(bigs[bigs.length - 1]);
  } else {
    openTab("savings");
    setTimeout(() => $("savings-deco").click(), 300);
  }
}
// バックアップ：だれにでも分かるように、ゆっくり・やさしく
const hideSettingsForTour = () => { $("settings-modal").hidden = true; };
const openSettingsNow = () => { if ($("settings-modal").hidden) $("settings-btn").click(); };
TOURS.backup = [
  {
    art: `<div class="ta-backup"><span>📱<i>スマホ</i></span><b>›</b><span>📄<i>ファイル</i></span><b>›</b><span>☁️<i>べつの場所</i></span></div>`,
    text: "<b>バックアップ</b>は、記録の<b>おまもり</b>だよ。<br>記録は、このスマホの中にしか入っていないの。スマホをなくしたり、<b>機種変更</b>したりすると、記録が<b>消えてしまう</b>ことがあるよ。<br>だから、記録を<b>1つのファイル</b>にして、べつの場所にしまっておこう",
  },
  { keep: true, before: hideSettingsForTour, sel: "#settings-btn", text: "やり方はかんたん。<br>まず、右上の<b>歯車のボタン</b>を押すよ" },
  { keep: true, before: openSettingsNow, sel: "#backup-save", text: "つぎに「<b>バックアップを保存</b>」を押すよ。<br>ボタンの下に、<b>前に保存した日</b>が出ているよ" },
  {
    keep: true,
    art: `<div class="ta-share"><p>iPhoneの画面が、下から出てくるよ</p><span class="on">📁 “ファイル”に保存</span><span>💬 メッセージ</span><span>✉️ メール</span></div>`,
    text: "押すと、iPhoneの画面が下から出てくるよ。<br>①「<b>“ファイル”に保存</b>」を押す<br>②「<b>iCloud Drive</b>」を選ぶ<br>③ 右上の「<b>保存</b>」を押す<br>これで<b>おしまい</b>！",
  },
  { keep: true, sel: "#backup-restore", text: "スマホを<b>新しくしたとき</b>は、こっち。<br>「<b>バックアップから戻す</b>」を押して、保存しておいたファイルを選ぶと、<b>記録がぜんぶ元にもどる</b>よ" },
  { keep: true, text: "<b>2週間に1回</b>くらい保存しておくと安心だよ。<br>しばらく保存していないと、ホームでキャラが<b>「そろそろバックアップしよう」</b>と教えてくれるよ" },
];
// ガチャ：はじめてガチャの画面を開いたとき
TOURS.gacha = [
  { sel: "#g-cats", text: "ガチャは<b>チャーム</b>と<b>リボン</b>の2種類。<br>ここで切りかえるよ" },
  { sel: "#g-tabs", text: "開催中のガチャはここ。<br><b>期間限定のシリーズ</b>が来ることもあるよ" },
  { sel: "#g-banners", text: "出てくるチャームの一覧だよ。<br><b>レア・スーパーレア</b>は出にくくて、<b>ピックアップ</b>は出やすいよ" },
  { sel: "#g-free", text: "<b>1日1回、無料</b>でひけるよ！<br>まずはここから、ひいてみよう" },
  { sel: ".gacha-buttons", text: `コイン${GACHA.costOne}枚で<b>1回</b>、コイン${GACHA.costMulti}枚で<b>${GACHA.multiCount}連</b>。<br>${GACHA.multiCount}連はピックアップが1個<b>確定</b>だよ` },
  { sel: ".g-shard-card", text: `同じものが出たら<b>かけら</b>になるよ。<br>かけら${GACHA.shardsForCharm}個で、<b>好きなチャームやリボン</b>と交換できるよ` },
  { sel: ".g-info", text: "<b>出る確率</b>と、<b>コインのもらい方</b>は<br>ここでいつでも見られるよ" },
];
// 月で見る：はじめて開いたとき（設定の「使い方を見る」からも）
TOURS.month = [
  { sel: "#month-screen .month-head", text: "<b>1か月ぶん</b>の記録が見られるよ。<br>‹ › で、前の月にも行けるよ" },
  { sel: "#month-screen .month-tabs", text: "「<b>ぜんぶ</b>」と、<b>運動・ごはん・からだ</b>だけの表示を<br>ここで切りかえるよ" },
  { sel: "#month-grid .month-cell.today", text: "1日のマスに、<b>その日の小瓶の色</b>や<br>✿（おやつがまん）、生理のしずくが出るよ。<br><b>日付をタップ</b>すると、その日の記録が下に出るよ" },
  { sel: "#month-legend", text: "マークの<b>意味</b>は、ここに書いてあるよ" },
  { sel: "#month-day", text: "選んだ日の記録だよ。<br>運動は「<b>直す</b>」で、時間を変えたり消したりできるよ。<br>体温も、からだのタブで直せるよ" },
  { sel: "#month-summary", text: "その月の<b>まとめ</b>だよ。<br>どれだけがんばったか、ひと目でわかるよ！" },
];
TOURS.shelf = TOURS.firstShake.slice(1);
TOURS.charmBig = TOURS.charm; // 大瓶の着せ替え（中身のタブもある）
// お知らせ「2026-11-running-month」のあとの案内（新しくなったところだけ）
const openTabNow = (page) => () => { const b = document.querySelector(`.tabbar-btn[data-page="${page}"]`); if (b) b.click(); window.scrollTo(0, 0); };
TOURS["news:2026-11-running-month"] = [
  { keep: true, before: openTabNow("home"), sel: '.sport-btn:has(.dot[style*="9fcb3f"])', text: "新しく<b>ランニング</b>が入ったよ！<br>走った日は、ここから記録してね" },
  { keep: true, sel: '#page-home .section-row .month-link', text: "「<b>月で見る</b>」で、1か月のカレンダーと<br>まとめが見られるよ。前の記録もここで直せるよ" },
  { keep: true, before: openTabNow("body"), sel: "#period-status", text: "からだの画面に、<b>次の生理</b>と<br><b>排卵日の目安</b>が出るようになったよ" },
  { keep: true, sel: ["#temp-start-btn", "#temp-card"], text: "<b>基礎体温</b>もつけられるよ（やりたい人だけ）。<br>続けると、予測の精度が上がるよ" },
  { keep: true, before: openSettingsNow, sel: "#settings-news", text: "<b>チュートリアル</b>は、設定の「使い方を見る」から<br>いつでも見られるよ" },
  { keep: true, before: () => { hideSettingsForTour(); openTabNow("home")(); }, text: "新しくなったところは、これでぜんぶ！<br>これからもいっしょにがんばろうね" },
]; // 瓶の棚と大瓶（シェイクのあとの説明の、棚を開くところから）
// お知らせ「2026-11-posture」のあと：姿勢タブを開いて、姿勢チェックの説明（同じ説明が、タブを開いたときにもう一度出ないように）
TOURS["news:2026-11-posture"] = [
  { keep: true, before: () => { markTourSeen("clothes"); openTabNow("clothes")(); }, sel: ".posture-card", text: "下のタブの「服」が<b>「姿勢」</b>になったよ！<br>写真を撮ると、<b>体のポイントが自動で</b>ついて、<br>姿勢の傾向を教えてくれるよ" },
  ...TOURS.clothes.slice(1, 5).map((st) => ({ ...st, keep: true })),
  { keep: true, sel: "#page-clothes .clothes-title", text: "<b>好きな服</b>は、いちばん下に引っこしたよ。<br>登録した服や写真は、そのまま残っているよ", last: true },
];
// お知らせ「2026-12-sound-weather」のあと：設定の音のところ → ホームの天気
TOURS["news:2026-12-sound-weather"] = [
  { keep: true, before: openSettingsNow, sel: ".sfx-pair", text: "<b>効果音</b>と<b>BGM</b>は、設定のここで調節できるよ。<br>スイッチで<b>オン・オフ</b>、バーで<b>音量</b>" },
  { keep: true, sel: "#bgm-song", text: "BGMの<b>曲</b>はここで選べるよ。<br>好きな曲にしてね" },
  { keep: true, before: () => { hideSettingsForTour(); openTabNow("home")(); }, sel: "#weather", nextLabel: "開いてみる", text: "ホームの<b>天気</b>をタップすると、<br><b>くわしい天気のページ</b>が開くよ" },
  { keep: true, before: () => typeof openWeatherDetail === "function" && openWeatherDetail(), sel: "#wx-detail-rain", up: ".wx-sec", text: "<b>このあとの雨</b>が、ひと目でわかるよ。<br>傘がいるかどうかも教えてくれるよ" },
  { keep: true, sel: "#wx-detail-hours", up: ".wx-sec", text: "<b>1時間ごと</b>の天気・気温・雨の確率。<br>横にスクロールすると、<b>明日の夜まで</b>見られるよ" },
  { keep: true, sel: "#wx-detail-days", up: ".wx-sec", text: "<b>今日と明日</b>の最高気温と、<br>どんな<b>服</b>がいいかのめやすも出るよ" },
  { keep: true, sel: "#wx-detail-pref", text: "地域は、ここから<b>変えられる</b>よ。<br>「‹ もどる」でホームにもどるよ" },
  // 最後は貯金のページへ。開いたら、スイーツ貯金の説明につづく（まだ見ていない人）
  { keep: true, before: () => { if (!$("wx-detail").hidden) $("wx-detail-close").click(); }, sel: '.tabbar-btn[data-page="savings"]', nextLabel: "見てみる", text: "それから、貯金のページに<br><b>「スイーツ貯金」</b>ができたよ！<br>のぞいてみよう", after: () => openTab("savings") },
];
const TOUR_MENU = [
  { name: "home", label: "アプリのはじめかた", sub: "ホームのボタン", open: () => {} },
  { name: "firstLog", label: "運動の記録と満タン", sub: "記録・満タン・シェイク", open: () => openTab("home") },
  { name: "shelf", label: "瓶の棚と大瓶", sub: "合成・色図鑑", open: () => {} },
  { name: "charmBig", label: "着せ替え", sub: "チャーム・リボン・中身", open: openDressUp, wait: 900 },
  { name: "meals", label: "ごはんの記録", sub: "花まる・おやつの星", open: () => openTab("meals") },
  { name: "body", label: "からだの記録", sub: "体調・お通じ・生理", open: () => openTab("body") },
  { name: "clothes", label: "姿勢チェックと好きな服", sub: "写真で姿勢・見くらべ", open: () => openTab("clothes") },
  { name: "sweets", label: "スイーツ貯金", sub: "がまん・ごほうび目標", open: () => openTab("savings") },
  { name: "savings", label: "貯金箱（貯金瓶）", sub: "目標・着せ替え", open: () => openTab("savings") },
  { name: "month", label: "月の記録", sub: "カレンダー・まとめ", open: () => openMonth("all"), wait: 700 },
  { name: "gacha", label: "ガチャ", sub: "無料・11連・かけら", open: () => openGacha(), wait: 700 },
  { name: "backup", label: "バックアップ", sub: "記録を守る保存のしかた", open: hideSettingsForTour },
];
function openTourMenu() {
  const list = $("tour-menu-list");
  list.replaceChildren();
  for (const m of TOUR_MENU) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "settings-item";
    b.innerHTML = `<span class="settings-label"></span><span class="settings-sub"></span>`;
    b.querySelector(".settings-label").textContent = m.label;
    b.querySelector(".settings-sub").textContent = m.sub;
    b.addEventListener("click", () => {
      $("tour-menu").hidden = true;
      markTourSeen(m.name); // 画面を開いたときの自動の説明と、二重にならないように
      m.open();
      setTimeout(() => startTour_(m.name), m.wait || 600);
    });
    list.append(b);
  }
  $("tour-menu").hidden = false;
}
$("tour-menu-close").addEventListener("click", () => ($("tour-menu").hidden = true));
