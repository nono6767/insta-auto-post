// =========================================================
// 1週間のふりかえり
// ・その週にはじめてアプリを開いたとき（ふつうは月曜日）に1回だけ、先週（月〜日）のふりかえりをキャラが教えてくれる
// ・見たかどうかは data.weekReviewSeen（その週の月曜日の日付）。同じ週に2回は出さない
// ・先週1回も運動していない週は出さない
// ・「📅 月で見る」の画面の「先週のふりかえりを見る」からも開ける（こっちは何回でも）
// ・できたことだけを伝える。セリフは js/lines.js の WEEK_REVIEW_LINES
// ・コインはふやさない
// =========================================================

const REVIEW_LOTS_MIN = WEEK_GOAL_MIN; // この分数より多く動いた週（または満タン5日以上）は「とびはねてよろこぶ」ポーズ

const reviewAddDays = (key, n) => { const d = parseKey(key); d.setDate(d.getDate() + n); return dateKey(d); };
const reviewLogsOf = (keys) => data.logs.filter((l) => keys.includes(l.date));

// 1週間（start＝月曜日）のまとめ
function weekReview(start) {
  const keys = Array.from({ length: 7 }, (_, i) => reviewAddDays(start, i));
  const logs = reviewLogsOf(keys);
  const byDay = (k) => logs.filter((l) => l.date === k);
  const exDays = keys.filter((k) => byDay(k).length);
  const total = sumMin(logs);
  const full = exDays.filter((k) => sumMin(byDay(k)) >= DAILY_QUOTA_MIN).length;
  // いちばん多くやった種目（分数）
  const bySport = {};
  logs.forEach((l) => (bySport[l.type] = (bySport[l.type] || 0) + l.min));
  const topEntry = Object.entries(bySport).sort((a, b) => b[1] - a[1])[0];
  const top = topEntry ? (sportById(topEntry[0]) || { name: topEntry[0] }).name : "";
  // 花まる（おやつをがまんできた日）
  const hanamaru = typeof dayMeals === "function" ? keys.filter((k) => dayMeals(k).snack === "none").length : 0;
  // シェイクで出た色。その日より前に1回も出ていない色は「新しい色」
  const shakes = data.shakes || {};
  const colors = [];
  for (const k of keys) {
    const s = typeof dayShake === "function" ? dayShake(k) : shakes[k];
    if (!s || !s.name) continue;
    const first = data.colorBook && data.colorBook[s.name];
    const isNew = first ? first >= keys[0] : !Object.entries(shakes).some(([d, x]) => d < k && x && x.name === s.name);
    if (!colors.some((c) => c.name === s.name)) colors.push({ name: s.name, hex: s.hex, isNew });
  }
  // 大瓶に進化した数
  const bigs = (data.bigBottles || []).filter((b) => b.date >= keys[0] && b.date <= keys[6]).length;
  // カロリー（本気モードのときは、本気モードの計算になる。kcalOf は js/honki.js で切りかわる）
  const kcal = logs.reduce((t, l) => t + kcalOf(l), 0);
  // 先週（このまとめの1週間前）とくらべて、ふえた分だけ
  const prevTotal = sumMin(reviewLogsOf(keys.map((k) => reviewAddDays(k, -7))));
  const up = total > prevTotal && prevTotal > 0 ? total - prevTotal : 0;
  return {
    start, end: keys[6], total, days: exDays.length, full, top, topMin: topEntry ? topEntry[1] : 0,
    hanamaru, colors: colors.map((c) => c.name), colorList: colors, newColors: colors.filter((c) => c.isNew).map((c) => c.name),
    bigs, kcal: Math.round(kcal), fat: kcal / KCAL_PER_FAT_G, up,
    lots: total >= REVIEW_LOTS_MIN || full >= 5,
    honki: typeof honkiOn === "function" && honkiOn(),
  };
}
const lastWeekStart = () => reviewAddDays(weekStartKey(dateKey()), -7);

function reviewLine(c) {
  const pick = (list) => list.find((x) => !x.when || x.when(c));
  const main = pick(WEEK_REVIEW_LINES.main);
  const extra = pick(WEEK_REVIEW_LINES.extra);
  return [main && main.say(c), extra && extra.say(c)].filter(Boolean).join("\n");
}

function openWeekReviewCard(start = lastWeekStart()) {
  const c = weekReview(start);
  $("review-range").textContent = `${shortDate(c.start)}（月）〜${shortDate(c.end)}（日）`;
  if (!c.total) {
    // 月で見るから開いたけど、先週は記録がなかったとき
    $("review-n").innerHTML = nCharacterHtml("wink");
    $("review-bubble").textContent = "先週の運動の記録は、まだないみたい。今週いっしょにがんばろうね！";
    $("review-up").hidden = true;
    $("review-tiles").innerHTML = "";
    $("review-colors").hidden = true;
    $("review-modal").hidden = false;
    return;
  }
  $("review-n").innerHTML = nCharacterHtml(c.lots ? "jump" : "hands"); // たくさん動いた週はとびはねて、ほかはハートでうれしそう
  $("review-bubble").textContent = reviewLine(c);
  $("review-up").hidden = !c.up;
  $("review-up").textContent = c.up ? `先週より${c.up}分多い！` : "";
  // できたことだけ（0のものは出さない）
  const tile = (icon, label, big, unit, sub, cls = "") => `<div class="review-tile${cls}"><span>${icon} ${label}</span><b>${big}<small>${unit}</small></b>${sub ? `<em>${sub}</em>` : ""}</div>`;
  const tiles = [
    tile("🏃", "運動", c.total.toLocaleString(), "分"),
    tile("📅", "運動した日", c.days, "日"),
    c.full ? tile("🫙", "満タン", c.full, "日") : "",
    c.top ? tile("⭐", "いちばん", c.top, "", `${c.topMin}分`, " name") : "",
    c.hanamaru ? tile("✿", "花まる", c.hanamaru, "日") : "",
    c.bigs ? tile("🏺", "大瓶に進化", c.bigs, "本") : "",
    c.kcal ? tile("🔥", c.honki ? "カロリー（本気）" : "カロリー", c.kcal.toLocaleString(), "kcal", `脂肪 約${c.fat.toFixed(1)}g`) : "",
  ].filter(Boolean);
  $("review-tiles").innerHTML = tiles.join("");
  const cl = $("review-colors");
  cl.hidden = !c.colorList.length;
  cl.innerHTML = c.colorList.length ? `<span class="review-colors-head">その日の色</span>${c.colorList.map((x) => `<span class="review-color"><i style="background:${x.hex}"></i>${x.name}${x.isNew ? `<b>新しい色</b>` : ""}</span>`).join("")}` : "";
  $("review-modal").hidden = false;
  if (typeof sfx === "function") sfx("kiran", { soft: true });
}
$("review-ok").addEventListener("click", () => ($("review-modal").hidden = true));
$("month-review-btn").addEventListener("click", () => openWeekReview());

// ---------- ときめくふりかえり（12/6）：画面いっぱいのページを、タップでめくる ----------
// ① 先週の瓶が1本ずつ棚にならぶ ② 合計の分数がカウントアップ ③ がんばったこと（運動した日・満タン・花まる・いちばん・新しい色）
// ④ 燃えたカロリーと脂肪 ⑤ Kのメッセージ。めくるたびにキラン
const RW_WD = ["月", "火", "水", "木", "金", "土", "日"];
function openWeekReview(start = lastWeekStart()) {
  const c = weekReview(start);
  if (!c.total) return openWeekReviewCard(start); // 記録がない週は、今までのカード（やさしいひとこと）
  const keys = Array.from({ length: 7 }, (_, i) => reviewAddDays(start, i));
  const newSet = new Set(c.newColors);
  const shelf = (anim) => `<div class="rw-shelf">${keys.map((d, i) => {
    const has = data.logs.some((l) => l.date === d);
    const s = typeof dayShake === "function" ? dayShake(d) : null;
    const bottle = has ? bottleHtml(dayBottleLayers(d), smallBottleShape(d), daySnackFree(d) ? 1 : 0, SMALL_FULL_MIN, s ? s.hex : null, false) : `<span class="rw-empty"></span>`;
    return `<div class="rw-day${s && newSet.has(s.name) ? " new" : ""}${has ? "" : " rest"}"${anim ? ` style="animation-delay:${0.25 + i * 0.18}s"` : ""}>${bottle}<small>${RW_WD[i]}</small></div>`;
  }).join("")}</div>`;
  // 勲章：がんばったことに名前をつける（数字が「ごほうび」に見えるように）
  const medals = [];
  const medal = (ic, name, what, col) => medals.push({ ic, name, what, col });
  medal("📅", c.days >= 7 ? "皆勤賞" : "こつこつ賞", `運動した日 ${c.days}日`, "#f4b740");
  if (c.full) medal("🫙", "満タン賞", `満タンの日 ${c.full}日`, "#7cc3e8");
  if (c.hanamaru) medal("✿", "花まる賞", `おやつがまん ${c.hanamaru}日`, "#f28bb0");
  if (c.bigs) medal("🏺", "大瓶賞", `大瓶に進化 ${c.bigs}本`, "#b58ae0");
  if (c.top) medal("👑", `${c.top}名人`, `いちばんやった ${c.topMin}分`, (SPORTS.find((x) => x.name === c.top) || {}).color || "#f6a5c1");
  const newCols = c.colorList.filter((x) => x.isNew);
  if (newCols.length) medal("🎨", "色さがし賞", `新しい色 ${newCols.length}色`, newCols[0].hex);
  const medalHtml = medals.map((m, i) => `<div class="rw-medal" style="--mc:${m.col};animation-delay:${0.2 + i * 0.15}s"><span class="rw-medal-ic"><i>${m.ic}</i></span><div><b>${m.name}</b><small>${m.what}</small></div></div>`).join("");
  const week = `<div class="rw-week">${keys.map((d, i) => `<span class="${data.logs.some((l) => l.date === d) ? "on" : ""}"><i>${data.logs.some((l) => l.date === d) ? "✓" : ""}</i>${RW_WD[i]}</span>`).join("")}</div>`;
  const dayWord = c.days >= 7 ? "毎日動いたね！" : c.days >= 5 ? `${c.days}日も動いたね！` : `${c.days}日、ちゃんと動いたね！`;
  const butter = Math.round(c.fat / 10) / 10; // 脂肪の量を、バター（10gの小さいもの）に
  const pages = [
    `<span class="rw-tag">YOUR WEEKLY MAGIC ✦ ${shortDate(c.start)}〜${shortDate(c.end)}</span><h2 class="rw-h rw-cover">1週間、<br>よくがんばったね！</h2><p class="rw-sub">あなたが積み重ねた、7日間の魔法</p>${shelf(true)}<div class="rw-num"><small>先週の魔法</small><b><span class="rw-count" data-to="${c.days}">0</span><em>本</em></b><small>${c.colorList.length >= 2 ? "毎日ちがう色の瓶が、こんなに増えたよ" : "小さな積み重ねが、こんなに増えたよ"}</small></div>`,
    `<span class="rw-tag">ACHIEVEMENT</span><h2 class="rw-h">先週はこんなに動いたよ！</h2><div class="rw-halo"><span class="rw-rays"></span><i>★</i><i>✦</i><i>★</i><i>✧</i><div class="rw-big"><span class="rw-count" data-to="${c.total}">0</span><small>分</small></div></div>${c.up ? `<span class="rw-up"><small>先週より</small>＋${c.up}分 アップ！</span>` : ""}${week}<p class="rw-sub2">運動した日 <b>${c.days}</b>日 ── ${dayWord}</p>`,
    `<span class="rw-tag">MEDALS</span><h2 class="rw-h">先週の勲章</h2><div class="rw-medals">${medalHtml}</div><p class="rw-sub">がんばったことに、名前がついたよ</p>`,
    `<span class="rw-tag">CRYSTAL</span><h2 class="rw-h">がんばりの結晶</h2><div class="rw-gem"><span class="rw-gem-in"></span><i>✦</i><i>✧</i><i>✦</i></div><div class="rw-big kcal"><span class="rw-count" data-to="${c.kcal}">0</span><small>kcal</small></div><p class="rw-sub2">先週、あなたが燃やしたエネルギー</p><div class="rw-fat"><span class="rw-fat-jar"><i style="height:${Math.min(100, c.fat / 2).toFixed(0)}%"></i></span><div><small>脂肪にすると（目安）</small><b>約<span class="rw-count" data-to="${Math.round(c.fat)}">0</span>g分</b><small>${butter >= 0.5 ? `小さいバター約${butter}個分！` : "少しずつ、ちゃんと燃えてるよ"}</small></div></div>${c.honki ? `<p class="rw-sub">本気モードの計算だよ</p>` : ""}`,
    `<span class="rw-tag">MESSAGE</span><h2 class="rw-h rw-final">先週も、あなたの魔法が<br>たくさん生まれたね</h2><div class="rw-k"><div class="kimg">${nCharacterHtml(c.lots ? "jump" : "hands")}</div><p class="rw-bub">${reviewLine(c).replace(/\n/g, "<br>")}</p></div>${shelf(false)}<button type="button" class="rw-btn">今週も魔法をかけよう！</button>`,
  ];
  let el = $("rw");
  if (!el) { el = document.createElement("div"); el.id = "rw"; el.className = "rw"; document.body.append(el); }
  let n = 0;
  const sparks = Array.from({ length: 12 }, (_, i) => `<span class="rw-spark" style="left:${6 + ((i * 37) % 88)}%;top:${10 + ((i * 53) % 76)}%;font-size:${11 + (i % 3) * 6}px;animation-delay:${(i * 0.37) % 2.4}s">✦</span>`).join("");
  const count = (box) => box.querySelectorAll(".rw-count").forEach((x) => {
    const to = +x.dataset.to, t0 = performance.now(), dur = reduceMotionRw() ? 0 : 1100;
    const step = (t) => { const k = dur ? Math.min(1, (t - t0) / dur) : 1; x.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  const draw = () => {
    el.innerHTML = `<div class="rw-dots">${pages.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div><button type="button" class="rw-x" aria-label="とじる">✕</button>${sparks}<div class="rw-in rw-page">${pages[n]}</div>${n < pages.length - 1 ? `<p class="rw-hint">タップで次へ ›</p>` : ""}`;
    count(el);
    if (typeof sfx === "function") sfx(n === 0 ? "fanfare" : "kiran", { soft: true });
    const btn = el.querySelector(".rw-btn");
    if (btn) btn.addEventListener("click", (e) => { e.stopPropagation(); close(); });
    el.querySelector(".rw-x").addEventListener("click", (e) => { e.stopPropagation(); close(); });
  };
  const close = () => { el.hidden = true; el.onclick = null; };
  el.onclick = () => { if (n < pages.length - 1) { n++; draw(); } };
  el.hidden = false;
  draw();
}
const reduceMotionRw = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- その週にはじめて開いたとき ----------
// ほかの画面（お知らせ・チュートリアル・使い方ガイドなど）が出ているあいだは待って、なくなってから出す
function reviewBusy() {
  if ($("rw") && !$("rw").hidden) return true;
  if (document.querySelector(".modal-backdrop:not([hidden]), .news-backdrop:not([hidden])")) return true;
  const tour = document.querySelector(".tour");
  if (tour && !tour.hidden) return true;
  if (document.querySelector(".wx-page:not([hidden]), .gacha-screen:not([hidden]), .pcam:not([hidden])")) return true;
  if (document.querySelector(".sheet:not([hidden])")) return true;
  return false;
}
let reviewWaiting = false;
function checkWeekReview() {
  if (reviewWaiting || !data.weight || !data.guideSeen) return; // はじめての人は、使い方ガイドのあと（次の週から）
  const week = weekStartKey(dateKey());
  if (data.weekReviewSeen === week) return;
  const c = weekReview(lastWeekStart());
  if (!c.total) return; // 先週1回も運動していない週は出さない
  reviewWaiting = true;
  let tries = 0;
  const wait = () => {
    if (data.weekReviewSeen === week) return void (reviewWaiting = false);
    if (reviewBusy() && tries++ < 120) return void setTimeout(wait, 1500);
    reviewWaiting = false;
    if (reviewBusy()) return; // ずっと何か出ていたら、また次に開いたときに
    data.weekReviewSeen = week;
    saveData();
    openWeekReview();
  };
  setTimeout(wait, 1800);
}
checkWeekReview();
// 本気モードのページ：ふりかえりのおためし（今週の分で見る。見ても月曜の自動のふりかえりは消えない）
$("honki-review-try").addEventListener("click", () => {
  const start = weekStartKey(dateKey());
  if (!weekReview(start).total) return showToast("今週の記録がまだないよ");
  openWeekReview(start);
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkWeekReview(); });
