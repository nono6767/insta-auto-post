// =========================================================
// 1週間のふりかえり
// ・その週にはじめてアプリを開いたとき（ふつうは月曜日）に1回だけ、先週（月〜日）のふりかえりをキャラが教えてくれる
// ・見たかどうかは data.weekReviewDone（その週の月曜日の日付）。✕か最後のボタンで閉じたときに「見た」にする。同じ週に2回は出さない
//   （前の版の weekReviewSeen は、出そうとした時点で「見た」にしていて、見られずに終わることがあったので使わない）
// ・先週1回も運動していない週は出さない
// ・「📅 月で見る」の画面の「先週のふりかえりを見る」からも開ける（こっちは何回でも）
// ・できたことだけを伝える。セリフは js/lines.js の WEEK_REVIEW_LINES
// ・コインはふやさない
// =========================================================

const REVIEW_LOTS_MIN = WEEK_GOAL_MIN; // この分数より多く動いた週（または満タン5日以上）は「とびはねてよろこぶ」ポーズ

const reviewAddDays = (key, n) => { const d = parseKey(key); d.setDate(d.getDate() + n); return dateKey(d); };
const reviewLogsOf = (keys) => data.logs.filter((l) => keys.includes(l.date));

// ---------- 脂肪の量を、手に取れるものにたとえる（12/15） ----------
// バター：小さいバター（10g）と、ふつうのバターの箱（200g）。脂肪が燃えた感じがするので、いつも出す
const BUTTER_SMALL_G = 10, BUTTER_BOX_G = 200;
function butterSay(g) {
  if (g < BUTTER_BOX_G * 0.2) return `小さいバター約${Math.max(1, Math.round(g / BUTTER_SMALL_G))}個`;
  const n = g / BUTTER_BOX_G, f = Math.floor(n), r = n - f;
  const part = r < 0.2 || r >= 0.85 ? "" : r < 0.4 ? "4分の1" : r < 0.65 ? "半分" : "4分の3";
  const full = r >= 0.85 ? f + 1 : f;
  return full ? `バター${full}箱${part ? "と" + part : ""}` : `バター${part}箱`;
}
// バターの箱の絵（200gで1箱。最後の箱は、減った分だけバターが入っている）
let rwBoxId = 0;
function butterBoxesHtml(g, big) {
  const box = (fill) => {
    const id = "rwbx" + rwBoxId++;
    return `<svg class="rw-bx${big ? " big" : ""}" viewBox="0 0 60 40" aria-hidden="true"><defs><clipPath id="${id}"><rect x="2" y="${(4 + 34 * (1 - fill)).toFixed(1)}" width="56" height="36"/></clipPath></defs>`
      + `<rect x="3" y="5" width="54" height="32" rx="5" fill="#fff" stroke="#ecd9a8" stroke-width="2"${fill < 1 ? ' stroke-dasharray="3 3"' : ""}/>`
      + `<g clip-path="url(#${id})"><rect x="3" y="5" width="54" height="32" rx="5" fill="#ffe9a6" stroke="#e8c15e" stroke-width="2"/><rect x="3" y="15" width="54" height="11" fill="#fff6d6"/><text x="30" y="23.5" text-anchor="middle" font-size="8" font-weight="800" fill="#d9a43a" font-family="sans-serif" letter-spacing="1">BUTTER</text><path d="M9 9h14" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g></svg>`;
  };
  const full = Math.min(30, Math.floor(g / BUTTER_BOX_G)), rest = (g % BUTTER_BOX_G) / BUTTER_BOX_G;
  return `<div class="rw-bxs${big ? "" : " sm"}">${Array.from({ length: full }, () => box(1)).join("")}${rest > 0.05 || !full ? box(Math.max(0.08, +rest.toFixed(2))) : ""}</div>`;
}
// 重さでくらべる、ちょっと楽しいもの（いちばん重いもので「1こ以上」になるものをえらぶ）
const FUN_WEIGHTS = [
  { g: 5000, ic: "🍚", name: "お米の袋（5kg）", unit: "袋" },
  { g: 4500, ic: "🎳", name: "ボウリングの球", unit: "個" },
  { g: 2000, ic: "🧴", name: "2リットルのペットボトル", unit: "本" },
  { g: 1000, ic: "🐱", name: "子猫", unit: "匹" },
  { g: 500, ic: "🥤", name: "500mlのペットボトル", unit: "本" },
  { g: 300, ic: "🍎", name: "りんご", unit: "個" },
  { g: 100, ic: "🐹", name: "ハムスター", unit: "匹" },
];
function funWeight(g) {
  const w = FUN_WEIGHTS.find((x) => g >= x.g) || null;
  if (!w) return null;
  const n = g / w.g;
  return { ...w, n: n >= 10 ? Math.round(n) : Math.round(n * 10) / 10 };
}
const funWeightHtml = (g) => { const w = funWeight(g); return w ? `<p class="rw-fun"><span>${w.ic}</span>${w.name}<b>約${w.n}${w.unit}</b>ぶんの重さ！</p>` : ""; };
// 食事を記録した日の「ほんとうに減った脂肪」（赤字から）。運動の分と、食事の分に分ける
function reviewFatResult(dw, end) {
  const fat = Math.round(dw.fat);
  const ex = dw.days.filter((d) => d.c).reduce((t, d) => t + d.c.ex, 0);
  const exG = Math.min(fat, Math.round(ex / KCAL_PER_FAT_G)), mealG = Math.max(0, fat - exG);
  const all = Object.keys(diet().days).filter((k) => k <= end && dietEntry(k)).reduce((t, k) => t + dietCalc(k).deficit, 0);
  return { fat, exG, mealG, allG: Math.round(Math.max(0, all) / KCAL_PER_FAT_G) };
}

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
function openWeekReview(start = lastWeekStart(), onClose = null) {
  const c = weekReview(start);
  if (!c.total) return openWeekReviewCard(start); // 記録がない週は、今までのカード（やさしいひとこと）
  const keys = Array.from({ length: 7 }, (_, i) => reviewAddDays(start, i));
  const newSet = new Set(c.newColors);
  const shelf = (anim) => `<div class="rw-shelf${anim ? " anim" : ""}">${keys.map((d, i) => {
    const has = data.logs.some((l) => l.date === d);
    const s = typeof dayShake === "function" ? dayShake(d) : null;
    const bottle = has ? bottleHtml(dayBottleLayers(d), smallBottleShape(d), daySnackFree(d) ? 1 : 0, SMALL_FULL_MIN, s ? s.hex : null, false) : `<span class="rw-empty"></span>`;
    // 瓶の形で横幅がちがうので、どの瓶も「横42px・たて64px」のわくに収まる大きさにそろえる
    const sh = has ? smallBottleShape(d) : null;
    const bh = sh ? Math.min(64, (42 * sh.h) / sh.w).toFixed(1) : 64;
    return `<div class="rw-day${s && newSet.has(s.name) ? " new" : ""}${has ? "" : " rest"}" style="--bh:${bh}px${anim ? `;animation-delay:${0.25 + i * 0.18}s` : ""}">${bottle}<small>${RW_WD[i]}</small></div>`;
  }).join("")}</div>`;
  // 勲章：がんばったことに名前をつける（数字が「ごほうび」に見えるように）
  const medals = [];
  const medal = (ic, name, what, col) => medals.push({ ic, name, what, col });
  // メダルの中の絵（かわいい手描き風。満タン・大瓶は本物の瓶、色さがしは見つけた色）
  const svg = (inner) => `<svg viewBox="0 0 40 40" aria-hidden="true">${inner}</svg>`;
  const icCal = svg(`<rect x="5" y="8" width="30" height="27" rx="7" fill="#fff" stroke="#f08aa8" stroke-width="2.5"/><path d="M5 16a8 8 0 0 1 8-8h14a8 8 0 0 1 8 8v1H5z" fill="#f08aa8"/><rect x="12" y="4" width="3.6" height="8" rx="1.8" fill="#c85a80"/><rect x="24.4" y="4" width="3.6" height="8" rx="1.8" fill="#c85a80"/><path d="M20 31.5c-4.6-3.1-6.8-5.3-6.8-7.8a3.4 3.4 0 0 1 6.8-.9 3.4 3.4 0 0 1 6.8.9c0 2.5-2.2 4.7-6.8 7.8z" fill="#ff6f9f"/><circle cx="17.6" cy="23.4" r="1" fill="#fff" opacity=".8"/>`);
  const petals = Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * Math.PI * 2; return `<circle cx="${(20 + Math.cos(t) * 11.5).toFixed(1)}" cy="${(20 + Math.sin(t) * 11.5).toFixed(1)}" r="6.4" fill="#ffb8cf"/>`; }).join("");
  const icHana = svg(`${petals}<circle cx="20" cy="20" r="11.5" fill="#fff"/><path d="M20 20.5a1.6 1.6 0 1 1 1.8-1.6 3.6 3.6 0 1 1-3.9-3.4 5.8 5.8 0 1 1-5.6 6.6" fill="none" stroke="#e8668f" stroke-width="2.2" stroke-linecap="round"/>`);
  const icCrown = (col) => svg(`<path d="M7 29 5.5 13.5l8 7L20 8l6.5 12.5 8-7L33 29z" fill="#ffd96a" stroke="#e5a83a" stroke-width="2" stroke-linejoin="round"/><rect x="7" y="27.5" width="26" height="6" rx="3" fill="#f6c24c" stroke="#e5a83a" stroke-width="2"/><circle cx="5.5" cy="12.5" r="2.6" fill="#ff8fb3"/><circle cx="20" cy="7" r="2.8" fill="#ff8fb3"/><circle cx="34.5" cy="12.5" r="2.6" fill="#ff8fb3"/><circle cx="20" cy="22" r="3.6" fill="${col}" stroke="#fff" stroke-width="1.5"/><circle cx="13" cy="30.5" r="1.4" fill="#fff"/><circle cx="27" cy="30.5" r="1.4" fill="#fff"/>`);
  const icPal = (hexes) => svg(`<path d="M20 5.5C11 5.5 4.5 11.5 4.5 20S11 34.5 18 34.5c3 0 3.4-2.6 2-4.2s-.8-4.3 2.4-4.3H27c5 0 8.5-3 8.5-7.2C35.5 11.5 28.6 5.5 20 5.5z" fill="#fff8ef" stroke="#e9b98a" stroke-width="2"/>${[[12, 14], [20, 10.5], [28, 13.5], [11, 23]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${hexes[i % hexes.length]}" stroke="#fff" stroke-width="1"/>`).join("")}`);
  // その週でいちばん長く動いた日の瓶（満タン賞の絵）
  const bestDay = keys.filter((d) => data.logs.some((l) => l.date === d)).sort((x, y) => sumMin(data.logs.filter((l) => l.date === y)) - sumMin(data.logs.filter((l) => l.date === x)))[0];
  const bestShake = bestDay && typeof dayShake === "function" ? dayShake(bestDay) : null;
  const icFull = bestDay ? bottleHtml(dayBottleLayers(bestDay), smallBottleShape(bestDay), 0, SMALL_FULL_MIN, bestShake ? bestShake.hex : null, false) : "🫙";
  const weekBig = (data.bigBottles || []).filter((x) => x.date >= keys[0] && x.date <= keys[6]).pop();
  const icBig = `<img src="big/${weekBig && weekBig.bottle ? weekBig.bottle : "heart"}.webp" alt="">`;
  medal(icCal, c.days >= 7 ? "皆勤賞" : "こつこつ賞", `運動した日 ${c.days}日`, "#f4b740");
  if (c.full) medal(icFull, "満タン賞", `満タンの日 ${c.full}日`, "#7cc3e8");
  if (c.hanamaru) medal(icHana, "花まる賞", `おやつがまん ${c.hanamaru}日`, "#f28bb0");
  if (c.bigs) medal(icBig, "大瓶賞", `大瓶に進化 ${c.bigs}本`, "#b58ae0");
  const topCol = (SPORTS.find((x) => x.name === c.top) || {}).color || "#f6a5c1";
  if (c.top) medal(icCrown(topCol), `${c.top}名人`, `いちばんやった ${c.topMin}分`, topCol);
  const newCols = c.colorList.filter((x) => x.isNew);
  if (newCols.length) medal(icPal(newCols.map((x) => x.hex)), "色さがし賞", `新しい色 ${newCols.length}色`, newCols[0].hex);
  // 本気モード：食事（1日の赤字）をがんばった週（js/diet.js）
  const dw = typeof dietWeek === "function" && honkiOn() ? dietWeek(c.end) : null;
  const icPlate = svg(`<ellipse cx="20" cy="27" rx="15" ry="6" fill="#fff" stroke="#f0a7bd" stroke-width="2"/><path d="M9 26c0-7 5-12 11-12s11 5 11 12z" fill="#bfe6c9"/><circle cx="15" cy="21" r="3.2" fill="#ff9db8"/><circle cx="24" cy="19" r="3" fill="#ffd36e"/><path d="M19 24c2-3 6-3 8 0" stroke="#5cc08a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M28 7c-2 2-2 4 0 6M32 8c-2 2-2 4 0 6" stroke="#f6b0c6" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  if (dw && dw.good) medal(icPlate, "ちょうどいい赤字賞", `ちょうどいい日 ${dw.good}日`, "#5cc08a");
  const medalHtml = medals.map((m, i) => `<div class="rw-medal" style="--mc:${m.col};animation-delay:${0.2 + i * 0.15}s"><span class="rw-medal-ic"><i>${m.ic}</i></span><div><b>${m.name}</b><small>${m.what}</small></div></div>`).join("");
  const week = `<div class="rw-week">${keys.map((d, i) => `<span class="${data.logs.some((l) => l.date === d) ? "on" : ""}"><i>${data.logs.some((l) => l.date === d) ? "✓" : ""}</i>${RW_WD[i]}</span>`).join("")}</div>`;
  const dayWord = c.days >= 7 ? "毎日動いたね！" : c.days >= 5 ? `${c.days}日も動いたね！` : `${c.days}日、ちゃんと動いたね！`;
  const fr = dw && dw.n && dw.fat >= 1 ? reviewFatResult(dw, c.end) : null; // 本気モードで食事を記録した週：ほんとうに減った脂肪
  const kgText = (g) => (g >= 1000 ? `${(g / 1000).toFixed(1)}kg` : `${g}g`);
  const pages = [
    `<span class="rw-tag">1週間のがんばり ✦ ${shortDate(c.start)}〜${shortDate(c.end)}</span><h2 class="rw-h rw-cover">1週間、<br>よくがんばったね！</h2><p class="rw-sub">あなたが積み重ねた、7日間の努力</p>${shelf(true)}<div class="rw-num"><small>先週のがんばり</small><b><span class="rw-count" data-to="${c.days}">0</span><em>本</em></b><small>${c.colorList.length >= 2 ? "毎日ちがう色の瓶が、こんなに増えたよ" : "小さな努力が、こんなに増えたよ"}</small></div>`,
    `<span class="rw-tag">ACHIEVEMENT</span><h2 class="rw-h">先週はこんなに動いたよ！</h2><div class="rw-halo"><span class="rw-rays"></span><i>★</i><i>✦</i><i>★</i><i>✧</i><div class="rw-big"><span class="rw-count" data-to="${c.total}">0</span><small>分</small></div></div>${c.up ? `<span class="rw-up"><small>先週より</small>＋${c.up}分 アップ！</span>` : ""}${week}<p class="rw-sub2">運動した日 <b>${c.days}</b>日 ── ${dayWord}</p>`,
    `<span class="rw-tag">MEDALS</span><h2 class="rw-h">先週の勲章</h2><div class="rw-medals">${medalHtml}</div><p class="rw-sub">がんばったことに、名前がついたよ</p>`,
    `<span class="rw-tag">CRYSTAL</span><h2 class="rw-h">がんばりの結晶</h2><div class="rw-gem"><span class="rw-gem-in"></span><i>✦</i><i>✧</i><i>✦</i></div><div class="rw-big kcal"><span class="rw-count" data-to="${c.kcal}">0</span><small>kcal</small></div><p class="rw-sub2">先週、あなたが燃やしたエネルギー</p><div class="rw-fat"><span class="rw-fat-jar"><i style="height:${Math.min(100, c.fat / 2).toFixed(0)}%"></i></span><div><small>脂肪にすると（目安）</small><b>約<span class="rw-count" data-to="${Math.round(c.fat)}">0</span>g分</b><small>${c.fat >= 5 ? `${butterSay(c.fat)}ぶん！` : "少しずつ、ちゃんと燃えてるよ"}</small></div></div>${c.honki ? `<p class="rw-sub">本気モードの計算だよ</p>` : ""}`,
    ...(dw && dw.n ? [`<span class="rw-tag">MEAL</span><h2 class="rw-h">${HONKI_DIET_LINES.reviewTitle}</h2><div class="rw-diet">${dietChartHtml(dw, null)}</div><div class="hd-sums rw-diet-sums"><div><small>ちょうどいい日</small><b>${dw.good}/${dw.n}日</b></div><div><small>1週間の赤字</small><b>${dw.total < 0 ? "−" : ""}${Math.round(Math.abs(dw.total)).toLocaleString()}kcal</b></div><div><small>脂肪にすると</small><b>約${Math.round(dw.fat)}g</b></div></div><p class="rw-sub2">${HONKI_DIET_LINES.reviewGood(dw.good)}</p>`] : []),
    // 12/15 RESULT：食事も入れた「ほんとうに減った脂肪」。バターの箱と、重さでくらべるもの
    ...(fr ? [`<span class="rw-tag">RESULT</span><h2 class="rw-h">先週、減った脂肪</h2><div class="rw-big rw-res"><small>約</small><span class="rw-count" data-to="${fr.fat}">0</span><small>g</small></div>${butterBoxesHtml(fr.fat, true)}<p class="rw-sub2"><b>${butterSay(fr.fat)}</b>ぶん、<br>ほんとうに減った計算だよ</p>${funWeightHtml(fr.fat)}<div class="rw-split"><div class="rw-split-bar"><i style="flex:${fr.exG};background:#f49ab8"></i><i style="flex:${fr.mealG};background:#7fcf9e"></i></div><div class="rw-split-leg"><span><i style="background:#f49ab8"></i>運動で 約${fr.exG}g</span><span><i style="background:#7fcf9e"></i>食事で 約${fr.mealG}g</span></div></div>${fr.allG > fr.fat ? `<div class="rw-total"><small>食事を記録しはじめてから、ぜんぶで</small><div class="rw-total-row"><b>約${kgText(fr.allG)}</b>${butterBoxesHtml(fr.allG, false)}</div><small>${butterSay(fr.allG)}ぶん！${funWeight(fr.allG) ? `<br>${funWeight(fr.allG).ic} ${funWeight(fr.allG).name} 約${funWeight(fr.allG).n}${funWeight(fr.allG).unit}ぶんの重さ` : ""}</small></div>` : ""}`] : []),
    `<span class="rw-tag">MESSAGE</span><h2 class="rw-h rw-final">先週の努力が、<br>ちゃんと瓶になったね</h2><div class="rw-k"><div class="kimg">${nCharacterHtml(c.lots ? "jump" : "hands")}</div><p class="rw-bub">${reviewLine(c).replace(/\n/g, "<br>")}</p></div>${shelf(false)}<button type="button" class="rw-btn">今週もいっしょにがんばろう！</button>`,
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
  const close = () => { el.hidden = true; el.onclick = null; if (onClose) onClose(); };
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
  // はじめての人（記録がまだなくて、使い方ガイドも見ていない人）は出さない。
  // 使い方ガイドができる前から使っている人は guideSeen がないので、記録があれば出す
  if (reviewWaiting || !data.weight || (!data.guideSeen && !(data.logs || []).length)) return;
  const week = weekStartKey(dateKey());
  if (data.weekReviewDone === week) return;
  const c = weekReview(lastWeekStart());
  if (!c.total) return; // 先週1回も運動していない週は出さない
  reviewWaiting = true;
  const wait = () => {
    if (data.weekReviewDone === week) return void (reviewWaiting = false);
    // ほかの画面が出ているあいだは、閉じるまで待つ（アプリが裏にあるあいだは待たない。前に戻ったときにまた見る）
    if (reviewBusy() && !document.hidden) return void setTimeout(wait, 1500);
    reviewWaiting = false;
    if (document.hidden) return;
    try {
      // ✕か「今週もいっしょにがんばろう！」で閉じたときに「見た」にする
      openWeekReview(lastWeekStart(), () => { data.weekReviewDone = week; saveData(); });
    } catch (e) {
      showToast("ふりかえりが出せなかったよ：" + (e && e.message ? e.message : e));
    }
  };
  setTimeout(wait, 1800);
}
checkWeekReview();
// 本気モードのページ：先週のふりかえりを、もう一度見る
$("honki-review-try").addEventListener("click", () => {
  const start = lastWeekStart();
  if (!weekReview(start).total) return showToast("先週の記録がないよ");
  try { openWeekReview(start); } catch (e) { showToast("ふりかえりが出せなかったよ：" + (e && e.message ? e.message : e)); }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkWeekReview(); });
