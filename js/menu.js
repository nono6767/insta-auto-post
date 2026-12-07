// =========================================================
// わたしのメニュー（本気モードだけ）
// ・本気モードの「今日の目標」をタップすると開く。タブ：今日／1週間／わたしのこと
// ・燃やす：今月ののこりkcalから、その日の目標を出す（休み・みじかめの日の分は、ほかの日にふり分け）
//           Apple Watch の補正をかけて、いちばん効率よく燃える種目をえらぶ
// ・育てる：筋トレは週3回（へらす時期も筋肉を守る）
// ・整える：いちばん新しい姿勢チェックの結果に合わせて、ピラティスの意識するところを出す
// ・1日の上限（はじめ60分）・運動する日（はじめ週6）は「わたしのこと」で変えられる
// 保存：data.honki.plan = { age, height, maxMin, days, week: { "YYYY-MM-DD": { mode, memo } } }
//   mode は normal（ふつう）／short（みじかめ・20分）／off（休み）
// =========================================================

const MENU_SHORT_MIN = 20;
const MENU_STRENGTH_WEEK = 3;
const MENU_STRENGTH_MIN = 15;
const MENU_BURN = ["stepper", "walking", "running", "dance"];
const MENU_MODES = [["normal", "ふつう"], ["short", "みじかめ"], ["off", "休み"]];
const MENU_TAGS = { burn: ["おまけ", "#a991e3"], grow: ["育てる", "#e8668f"], fix: ["整える", "#d8a92a"] }; // burn（ウォーキング・ステッパーなど）は「おまけ」として、筋トレ・ピラティスのあとに
const MENU_WD = ["日", "月", "火", "水", "木", "金", "土"];
// 姿勢の結果 → ピラティスで意識するところ
const MENU_FOCUS = {
  "rounded-shoulders": ["巻き肩", "胸を開く・肩甲骨を寄せる"],
  "forward-head": ["頭が前", "首の後ろをのばす・あごを引く"],
  "kyphosis-lordosis": ["猫背＋反り腰", "背中をのばす・おなかで骨盤を立てる"],
  "flat-back": ["フラットバック", "背骨を1つずつ動かす"],
  "posture-sway-back": ["スウェイバック", "おしりとおなかで骨盤を整える"],
  "posture-round-back": ["猫背", "背中（胸のうしろ）をのばす"],
  shoulder: ["肩の左右差", "片側ずつ、左右をそろえる"],
  pelvis: ["骨盤の左右差", "片脚ずつ、左右をそろえる"],
};

function menuPlan() {
  const h = honki();
  if (!h.plan) h.plan = {};
  const p = h.plan;
  if (!(p.maxMin > 0)) p.maxMin = 60;
  if (!(p.days >= 4 && p.days <= 7)) p.days = 6;
  if (!p.week || typeof p.week !== "object") p.week = {};
  return p;
}
const keyToDate = (k) => new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8)));
const addDays = (k, n) => { const d = keyToDate(k); d.setDate(d.getDate() + n); return dateKey(d); };
const shortDay = (k) => `${Number(k.slice(5, 7))}/${Number(k.slice(8))}`;
const wdOf = (k) => MENU_WD[keyToDate(k).getDay()];
// 月曜はじまりの1週間
function menuWeek(k = dateKey()) {
  const wd = (keyToDate(k).getDay() + 6) % 7;
  const mon = addDays(k, -wd);
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
}
// 決めていない日は、運動する日の数から自動で休み（週6：日曜／週5：水・日／週4：火・木・日）
const MENU_DEFAULT_OFF = { 7: [], 6: [0], 5: [3, 0], 4: [2, 4, 0] };
function menuMode(k) {
  const p = menuPlan();
  const set = p.week[k];
  if (set && set.mode) return set.mode;
  return MENU_DEFAULT_OFF[p.days].includes(keyToDate(k).getDay()) ? "off" : "normal";
}
const menuCap = (k) => ({ normal: menuPlan().maxMin, short: MENU_SHORT_MIN, off: 0 })[menuMode(k)];
const menuLogs = (k) => data.logs.filter((l) => l.date === k);

// 1分あたりのkcal（Apple Watch の補正つき）
function menuPerMin(type, lv = "normal") {
  const mets = HONKI_METS[type] || [3, 3, 3];
  return Math.max(0.1, mets[levelIdx(lv)] - 1) * honkiWeight() / 60 * honkiRatio(type);
}
// いつもの強さ（直近5回でいちばん多いもの）
function menuUsualLv(type) {
  const n = {};
  data.logs.filter((l) => l.type === type).sort((a, b) => b.ts - a.ts).slice(0, 5).forEach((l) => (n[l.lv || "normal"] = (n[l.lv || "normal"] || 0) + 1));
  const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : "normal";
}
// 燃やす種目：最近（60日）やっている種目の中で、1分あたりがいちばん大きいもの
function menuBurnSport() {
  const since = addDays(dateKey(), -60);
  const used = MENU_BURN.filter((t) => data.logs.some((l) => l.type === t && l.date >= since));
  const list = (used.length ? used : ["stepper"]).map((t) => { const lv = menuUsualLv(t); return { type: t, lv, per: menuPerMin(t, lv) }; });
  return list.sort((a, b) => b.per - a.per)[0];
}
// 姿勢：いちばん新しい「横から」「後ろから」の結果
function menuPosture() {
  if (typeof postureOf !== "function" || typeof postureFindings !== "function") return null;
  const out = [];
  let date = null;
  for (const view of ["side", "back"]) {
    const rec = postureOf(view)[0];
    if (!rec) continue;
    if (!date || rec.date > date) date = rec.date;
    try {
      for (const f of postureFindings(rec)) {
        if (f.good) continue;
        const id = f.id.split(":")[0];
        if (MENU_FOCUS[id] && !out.includes(id)) out.push(id);
      }
    } catch (e) { /* 古い記録で計算できないときは、なしでOK */ }
  }
  return date ? { date, ids: out } : null;
}
// 心拍数のめやす（年れいがあるとき）：最大心拍 208 − 0.7 × 年れい
function menuHr(lv) {
  const age = menuPlan().age;
  if (!(age > 0)) return "";
  const max = 208 - 0.7 * age;
  const [a, b] = lv === "hard" ? [0.7, 0.85] : lv === "light" ? [0.5, 0.6] : [0.6, 0.7];
  return `心拍 ${Math.round(max * a)}〜${Math.round(max * b)}くらい`;
}

// 今月ののこり（その日より前の分をひいたもの）を、のこりの日の「使える分数」でふり分ける
function menuDayTarget(k) {
  const month = k.slice(0, 7);
  const before = data.logs.filter((l) => l.date.slice(0, 7) === month && l.date < k).reduce((t, l) => t + honkiKcalOf(l), 0)
    + honkiSweetsKcal((e) => e.date.slice(0, 7) === month && e.date < k);
  const left = Math.max(0, HONKI_MONTH_KCAL - before);
  const d = keyToDate(k);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: last - d.getDate() + 1 }, (_, i) => addDays(k, i));
  const total = days.reduce((t, x) => t + menuCap(x), 0);
  if (!total) return Math.ceil(left / days.length);
  return Math.ceil((left * menuCap(k)) / total);
}
// 筋トレの日：今週あと何回を、のこりの「ふつう」の日に、なるべく間をあけて
function menuStrengthDays(k = dateKey()) {
  const today = dateKey();
  const week = menuWeek(k);
  const doneDays = week.filter((x) => x < today && menuLogs(x).some((l) => l.type === "strength"));
  const future = week.filter((x) => x >= today && menuMode(x) === "normal");
  const need = Math.max(0, MENU_STRENGTH_WEEK - doneDays.length);
  const pick = new Set();
  for (let i = 0; i < Math.min(need, future.length); i++) pick.add(future[Math.floor((i * future.length) / need)]);
  return { pick, done: doneDays.length, need };
}

// その日のメニュー
function menuDay(k) {
  const mode = menuMode(k);
  const target = menuDayTarget(k);
  if (mode === "off") return { mode, target: 0, items: [], kcal: 0, min: 0, rest: 0 };
  const cap = menuCap(k);
  const burn = menuBurnSport();
  const posture = menuPosture();
  const items = [];
  const pilMin = mode === "short" ? 5 : posture && posture.ids.length ? 15 : 10;
  if (mode === "normal" && menuStrengthDays(k).pick.has(k)) items.push({ type: "strength", lv: "normal", min: MENU_STRENGTH_MIN, tag: "grow" });
  items.push({ type: "pilates", lv: "normal", min: pilMin, tag: "fix" });
  const used = items.reduce((t, i) => t + i.min, 0);
  const fixed = items.reduce((t, i) => t + i.min * menuPerMin(i.type, i.lv), 0);
  const room = Math.max(5, cap - used);
  let bmin = Math.ceil(Math.max(0, target - fixed) / burn.per / 5) * 5;
  bmin = Math.min(room, Math.max(10, bmin));
  items.push({ type: burn.type, lv: burn.lv, min: bmin, tag: "burn" }); // 筋トレ・ピラティスを先に。燃やす種目は「おまけ」としてあと
  items.forEach((i) => (i.kcal = Math.round(i.min * menuPerMin(i.type, i.lv))));
  const kcal = items.reduce((t, i) => t + i.kcal, 0);
  return { mode, target, items, kcal, min: items.reduce((t, i) => t + i.min, 0), rest: Math.max(0, target - kcal) };
}

// 今日の目標も、休み・みじかめの日をふまえたふり分けにする（ホームのカードと本気モードのページ）
honkiToday = function () {
  const k = dateKey();
  const done = menuLogs(k).reduce((t, l) => t + honkiKcalOf(l), 0) + honkiSweetsKcal((e) => e.date === k);
  const goal = menuDayTarget(k);
  return { goal, done, left: Math.max(0, goal - done), off: menuMode(k) === "off" };
};

// ---------- 画面 ----------
const ms = { tab: "today", open: null };
function openMenuPage(tab) {
  if (!honkiOn()) return;
  if (tab) ms.tab = tab;
  ms.open = null;
  renderMenuPage();
  $("menu-page").hidden = false;
  $("menu-page").scrollTop = 0;
}
$("menu-back").addEventListener("click", () => ($("menu-page").hidden = true));
document.querySelectorAll("#menu-tabs [data-tab]").forEach((b) =>
  b.addEventListener("click", () => { ms.tab = b.dataset.tab; renderMenuPage(); $("menu-page").scrollTop = 0; })
);

function renderMenuPage() {
  document.querySelectorAll("#menu-tabs [data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === ms.tab)));
  const body = $("menu-body");
  body.innerHTML = ms.tab === "week" ? menuWeekHtml() : ms.tab === "me" ? menuMeHtml() : menuTodayHtml();
  if (ms.tab === "today") bindToday(body);
  if (ms.tab === "week") bindWeek(body);
  if (ms.tab === "me") bindMe(body);
}
const sec = (title, inner, extra = "") => `<section class="card wx-sec menu-sec"${extra}><h3>${title}</h3>${inner}</section>`;
const tagHtml = (tag) => `<span class="menu-tag" style="--t:${MENU_TAGS[tag][1]}">${MENU_TAGS[tag][0]}</span>`;

function itemNote(it, k) {
  if (it.tag === "burn") {
    const hint = it.lv === "hard" && it.type === "stepper" ? "しっかり（手も動かして）" : lvName(it.lv);
    const hr = menuHr(it.lv);
    return `${hint}${hr ? `・${hr}` : ""}`;
  }
  if (it.tag === "grow") {
    const s = menuStrengthDays(k);
    const left = Math.max(0, MENU_STRENGTH_WEEK - s.done - 1);
    return `下半身とおしりを中心に。${left ? `今週あと${left}回` : "今週はこれで3回目"}`;
  }
  const p = menuPosture();
  if (p && p.ids.length) {
    const ex = typeof postureCareExercises === "function" ? postureCareExercises(p.ids).slice(0, 4) : [];
    return p.ids.slice(0, 2).map((id) => `${MENU_FOCUS[id][0]} → ${MENU_FOCUS[id][1]}`).join("／") + (ex.length ? `<br>おすすめ：${ex.join("・")}` : "");
  }
  return "体幹（おなかの奥）を意識して";
}

function menuTodayHtml() {
  const k = dateKey();
  const d = menuDay(k);
  const logs = menuLogs(k);
  const doneKcal = logs.reduce((t, l) => t + honkiKcalOf(l), 0);
  const head = `${shortDay(k)}（${wdOf(k)}）のメニュー`;
  if (d.mode === "off") {
    return sec(head, `<p class="menu-off">今日はお休みの日。ゆっくり休んでね<br><small>動いた分は、ちゃんとボーナスになるよ</small></p>
      <button type="button" class="choice-btn menu-wide" id="menu-today-on">やっぱり今日も動く</button>`) + menuWhyHtml(d);
  }
  // 今日の運動が目標の2倍以上：もう追加の運動はすすめない（やった種目だけ出す）
  const big = typeof dietBigMove === "function" && dietBigMove();
  const shown = big ? d.items.filter((it) => logs.some((l) => l.type === it.type)) : d.items;
  const items = (big ? `<div class="hd-k menu-big"><span class="hd-k-img">${nCharacterHtml("jump")}</span><p class="hd-k-bub">${HONKI_DIET_LINES.bigMove}</p></div>` : "") + shown.map((it) => {
    const sp = sportById(it.type);
    const doneMin = logs.filter((l) => l.type === it.type).reduce((t, l) => t + l.min, 0);
    const done = doneMin >= it.min - 2; // ほぼやったら「やった」
    const more = Math.max(5, Math.ceil((it.min - doneMin) / 5) * 5); // 途中までなら、のこりの分だけ
    return `<div class="menu-item${done ? " done" : doneMin ? " half" : ""}">
      <span class="menu-dot" style="--c:${sp.color}">${done ? "✓" : ""}</span>
      <b class="menu-name">${sp.name} <em>${it.min}分</em> ${tagHtml(it.tag)}</b>
      <button type="button" class="menu-do" data-type="${it.type}" data-lv="${it.lv}" data-min="${doneMin ? more : it.min}"${done ? " disabled" : ""}>${done ? `やった<small>${doneMin}分</small>` : doneMin ? `あと${more}分<small>${doneMin}分やった</small>` : "やる"}</button>
      <span class="menu-note">${itemNote(it, k)}・約${it.kcal}kcal</span>
    </div>`;
  }).join("");
  const walk = menuPerMin("walking", "light");
  if (big) return sec(`${head}`, items + `<div class="menu-sum">今日の目標 <b>${d.target.toLocaleString()}kcal</b> → いま <b>${Math.round(doneKcal).toLocaleString()}kcal</b><small>今日はもう十分！追加の運動はしなくて大丈夫だよ</small></div>`) + menuWhyHtml(d);
  const sum = `<div class="menu-sum">今日の目標 <b>${d.target.toLocaleString()}kcal</b> → このメニューで <b>約${d.kcal.toLocaleString()}kcal</b>
    ${d.rest > 0 ? `<small>のこり${d.rest}kcalは、お買いものの歩きでもOK（約${Math.ceil(d.rest / walk / 5) * 5}分）</small>` : d.target === 0 ? `<small>今月の目標はクリア！ここからはぜんぶボーナス</small>` : ""}
    <small>いま ${Math.round(doneKcal)}kcal ${doneKcal >= d.target && d.target ? "・今日の分クリア！" : ""}</small></div>`;
  return sec(`${head} <small>約${d.min}分${d.mode === "short" ? "（みじかめ）" : ""}</small>`, items + sum) + menuWhyHtml(d);
}

function menuWhyHtml(d) {
  const m = honkiMonth();
  const burn = menuBurnSport();
  const r = honkiRatios(burn.type);
  const lastMus = [...honki().body].sort((a, b) => (a.date < b.date ? -1 : 1)).reverse().find((x) => x.muscle);
  const p = menuPosture();
  const lines = [
    `<b>おまけ</b>：今月あと${Math.round(m.left).toLocaleString()}kcal。${sportById(burn.type).name}（${lvName(burn.lv)}）が、いちばん効率よく燃える${r.length ? `（Apple Watch で ×${(r.reduce((t, x) => t + x, 0) / r.length).toFixed(1)}）` : ""}。筋トレ・ピラティスのあと、時間があればどうぞ`,
    `<b>育てる</b>：へらす時期は筋肉も落ちやすいから、筋トレは週${MENU_STRENGTH_WEEK}回${lastMus ? `。骨格筋量 ${lastMus.muscle}kg をキープ` : ""}`,
    p ? `<b>整える</b>：${Number(p.date.slice(5, 7))}月の姿勢チェックで${p.ids.length ? p.ids.slice(0, 3).map((id) => `「${MENU_FOCUS[id][0]}」`).join("") : "大きな偏りはなし。体幹をキープ"}` : `<b>整える</b>：姿勢チェックをすると、ピラティスで意識するところが出るよ`,
  ];
  if (d.mode === "off") lines.unshift("休みの日の分は、ほかの日に少しずつふり分けているよ");
  return sec("なぜこのメニュー？", `<ul class="menu-why">${lines.map((l) => `<li>${l}</li>`).join("")}</ul>`);
}

function bindToday(body) {
  body.querySelectorAll(".menu-do:not([disabled])").forEach((b) =>
    b.addEventListener("click", () => {
      const sp = sportById(b.dataset.type);
      openSheet(sp);
      hs.lv = b.dataset.lv;
      paintHonkiBox();
      record(Number(b.dataset.min));
    })
  );
  const on = body.querySelector("#menu-today-on");
  if (on) on.addEventListener("click", () => setDayMode(dateKey(), "normal"));
}

function setDayMode(k, mode) {
  const p = menuPlan();
  const memo = p.week[k] && p.week[k].memo;
  p.week[k] = { mode };
  if (memo) p.week[k].memo = memo;
  // 古い予定は、2か月分だけ残す（データがふくらまないように）
  const old = addDays(dateKey(), -62);
  for (const x of Object.keys(p.week)) if (x < old) delete p.week[x];
  saveData();
  renderMenuPage();
  renderHonkiCard();
  if (!$("honki-page").hidden) renderHonkiPage();
}

function menuWeekHtml() {
  const today = dateKey();
  const week = menuWeek();
  let total = 0;
  let changed = false;
  const rows = week.map((k) => {
    const mode = menuMode(k);
    const pc = mode === "off" ? "#b9aab2" : mode === "short" ? "#d8a92a" : "#e8668f";
    const memo = (menuPlan().week[k] || {}).memo || "";
    if (menuPlan().week[k] && menuPlan().week[k].mode) changed = true;
    let list, right = memo;
    if (k < today) {
      const logs = menuLogs(k);
      total += logs.reduce((t, l) => t + honkiKcalOf(l), 0);
      const by = {};
      logs.forEach((l) => (by[l.type] = (by[l.type] || 0) + l.min));
      list = Object.entries(by).map(([t, m]) => [t, m]);
      right = (logs.length ? "やった ✓ " : "") + memo;
    } else {
      const d = menuDay(k);
      total += k === today ? Math.max(d.kcal, menuLogs(k).reduce((t, l) => t + honkiKcalOf(l), 0)) : d.kcal;
      list = d.items.map((i) => [i.type, i.min]);
      if (k === today) right = `今日${memo ? " " + memo : ""}`;
    }
    const chips = list.length
      ? list.map(([t, m]) => `<span class="menu-chip"><i style="background:${(sportById(t) || {}).color || "#ccc"}"></i>${m}分</span>`).join("")
      : `<span class="menu-chip">${mode === "off" ? "ゆっくり休もう" : "—"}</span>`;
    const edit = k >= today && ms.open === k
      ? `<div class="menu-edit">
          <div class="menu-modes">${MENU_MODES.map(([m, t]) => `<button type="button" data-mode="${m}" aria-pressed="${m === mode}">${t}</button>`).join("")}</div>
          <label class="menu-memo"><span>メモ</span><input type="text" maxlength="12" value="${memo.replace(/"/g, "&quot;")}" placeholder="残業・お友だちと など"></label>
        </div>`
      : "";
    return `<div class="menu-row${k === today ? " today" : ""}${k < today ? " past" : ""}" data-k="${k}">
      <button type="button" class="menu-row-head"${k < today ? " disabled" : ""}>
        <b>${wdOf(k)} ${shortDay(k)}</b><span class="menu-mode" style="--c:${pc}">${MENU_MODES.find(([m]) => m === mode)[1]}</span>
        <span class="menu-chips">${chips}${right ? `<small>${right.replace(/</g, "&lt;")}</small>` : ""}</span>
      </button>${edit}</div>`;
  }).join("");
  const sumTxt = `今週の合計 <b>約${Math.round(total).toLocaleString()}kcal</b>（脂肪 約${Math.round(total / KCAL_PER_FAT_G)}g）
    <small>${changed ? "みじかめ・休みにした分は、ほかの日に少しずつふり分けたよ" : "休みの日の分は、ほかの日に少しずつふり分けているよ"}（1日${menuPlan().maxMin}分まで）</small>`;
  return sec(`${shortDay(week[0])}〜${shortDay(week[6])} <small>日にちをタップして変えられるよ</small>`, rows + `<div class="menu-sum">${sumTxt}</div>`) +
    sec("予定の変え方", `<p class="menu-how">日にちをタップ → <b>ふつう</b>（${menuPlan().maxMin}分まで）・<b>みじかめ</b>（${MENU_SHORT_MIN}分）・<b>休み</b> から選ぶ。「残業」「お友だちと」などのメモもつけられるよ</p>`);
}

function bindWeek(body) {
  body.querySelectorAll(".menu-row").forEach((row) => {
    const k = row.dataset.k;
    row.querySelector(".menu-row-head").addEventListener("click", () => { ms.open = ms.open === k ? null : k; renderMenuPage(); });
    row.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => setDayMode(k, b.dataset.mode)));
    const memo = row.querySelector(".menu-memo input");
    if (memo) memo.addEventListener("change", () => {
      const p = menuPlan();
      const v = memo.value.trim().slice(0, 12);
      p.week[k] = { ...(p.week[k] || {}) };
      if (v) p.week[k].memo = v; else delete p.week[k].memo;
      if (!Object.keys(p.week[k]).length) delete p.week[k];
      saveData();
      renderMenuPage();
    });
  });
}

// 基礎代謝の目安：体脂肪率があれば Katch-McArdle、なければ身長・年れいから（男女の中間）
function menuBmr() {
  const p = menuPlan();
  const list = [...honki().body].sort((a, b) => (a.date < b.date ? -1 : 1));
  const kg = honkiWeight();
  const fat = [...list].reverse().find((r) => r.fat > 0);
  if (fat) return Math.round(370 + 21.6 * kg * (1 - fat.fat / 100));
  if (p.height > 0 && p.age > 0) return Math.round(10 * kg + 6.25 * p.height - 5 * p.age - 78);
  return 0;
}

function menuMeHtml() {
  const p = menuPlan();
  const list = [...honki().body].sort((a, b) => (a.date < b.date ? -1 : 1));
  const kg = honkiWeight();
  const fat = [...list].reverse().find((r) => r.fat > 0);
  const mus = [...list].reverse().find((r) => r.muscle);
  const pos = menuPosture();
  const bmr = menuBmr();
  const row = (label, id, val, unit, note, attrs) => `<label class="menu-me-row"><b>${label}</b><span><input id="${id}" ${attrs} value="${val ?? ""}"><small>${unit}</small></span><small class="menu-me-note">${note}</small></label>`;
  const sel = (label, id, opts, val, note) => `<label class="menu-me-row"><b>${label}</b><span><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v == val ? " selected" : ""}>${t}</option>`).join("")}</select></span><small class="menu-me-note">${note}</small></label>`;
  return sec("メニューを作るための情報",
    row("年れい", "menu-age", p.age, "歳", "心拍数のめやすに使う（あると正確）", 'type="number" inputmode="numeric" min="10" max="99" placeholder="—"') +
    row("身長", "menu-height", p.height, "cm", "基礎代謝の目安に使う（なくてもOK）", 'type="number" inputmode="decimal" min="100" max="220" step="0.1" placeholder="—"') +
    sel("1日の上限", "menu-max", [[30, "30分"], [45, "45分"], [60, "60分"], [75, "75分"], [90, "90分"]], p.maxMin, "続けられる長さに") +
    sel("運動する日", "menu-days", [[7, "週7"], [6, "週6"], [5, "週5"], [4, "週4"]], p.days, "休みの日は1週間でならす")) +
    (typeof diet === "function" ? sec("1日の赤字の計算に使う数字",
      row("基礎代謝", "menu-bmr", diet().bmr, "kcal", "InBody の数字（はじめは1143）", 'type="number" inputmode="numeric" min="800" max="3000" step="1"') +
      row("生活活動代謝", "menu-neat", diet().neat, "kcal", "家事・通勤など、運動以外で動く分（はじめは300）", 'type="number" inputmode="numeric" min="0" max="1500" step="1"') +
      `<p class="hint">食事誘発性熱産生は、食べた量の10%で自動計算。たんぱく質の目安は、最新の体重 ${honkiWeight()}kg × 1.2〜1.6g ＝ ${Math.round(honkiWeight() * 1.2)}〜${Math.round(honkiWeight() * 1.6)}g</p>`) : "") +
    sec("自動で使っている記録", `<ul class="menu-why">
      <li>体重 <b>${kg}</b>kg${fat ? `・体脂肪率 <b>${fat.fat}</b>%` : ""}</li>
      <li>骨格筋量 ${mus ? `<b>${mus.muscle}</b>kg（${shortDay(mus.date)} InBody）` : "まだなし（InBody で測ると出るよ）"}</li>
      <li>姿勢チェック ${pos ? `${shortDay(pos.date)}：${pos.ids.length ? pos.ids.map((id) => MENU_FOCUS[id][0]).join("・") : "大きな偏りなし"}` : "まだなし"}</li>
      <li>基礎代謝の目安 ${bmr ? `<b>約${bmr.toLocaleString()}</b>kcal/日` : "（体脂肪率か、身長と年れいがあると出るよ）"}</li>
    </ul><p class="hint">体重・体脂肪率・骨格筋量・姿勢チェックの結果は、記録したものを自動で使うよ</p>`);
}

function bindMe(body) {
  const p = menuPlan();
  const num = (id, key, lo, hi) => body.querySelector("#" + id).addEventListener("change", (e) => {
    const v = Number(e.target.value);
    if (v >= lo && v <= hi) p[key] = Math.round(v * 10) / 10; else delete p[key];
    saveData();
    renderMenuPage();
  });
  num("menu-age", "age", 10, 99);
  num("menu-height", "height", 100, 220);
  // 1日の赤字の計算に使う数字（data.honki.diet）
  const dnum = (id, key, lo, hi) => { const el = body.querySelector("#" + id); if (el) el.addEventListener("change", (e) => {
    const v = Number(e.target.value);
    if (v >= lo && v <= hi) { diet()[key] = Math.round(v); saveData(); showToast("変えたよ"); } else showToast(`${lo}〜${hi}で入れてね`);
    renderMenuPage(); renderAll();
  }); };
  dnum("menu-bmr", "bmr", 800, 3000);
  dnum("menu-neat", "neat", 0, 1500);
  body.querySelector("#menu-max").addEventListener("change", (e) => { p.maxMin = Number(e.target.value); saveData(); renderMenuPage(); renderHonkiCard(); });
  body.querySelector("#menu-days").addEventListener("change", (e) => { p.days = Number(e.target.value); saveData(); renderMenuPage(); renderHonkiCard(); });
}

// ---------- 入口：「今日の目標」をタップ ----------
// ホームのカード（カード全体は本気モードのページ。今日の目標のところだけメニューへ）
document.addEventListener("click", (e) => {
  if (!honkiOn()) return;
  const t = e.target.closest("#honki-card .honki-today, #honki-month .honki-today-box, #honki-menu-btn");
  if (!t) return;
  e.stopPropagation();
  openMenuPage("today");
}, true);

// 記録したあとや、日がかわったときも、開いていれば書きなおす
{
  const base = renderAll;
  renderAll = function () {
    base();
    if (!$("menu-page").hidden && honkiOn()) renderMenuPage();
  };
}
if (honkiOn()) renderHonkiCard();
