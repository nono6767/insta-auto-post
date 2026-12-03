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
    const isNew = !Object.entries(shakes).some(([d, x]) => d < k && x && x.name === s.name);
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

function openWeekReview(start = lastWeekStart()) {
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

// ---------- その週にはじめて開いたとき ----------
// ほかの画面（お知らせ・チュートリアル・使い方ガイドなど）が出ているあいだは待って、なくなってから出す
function reviewBusy() {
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
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkWeekReview(); });
