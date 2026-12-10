// =========================================================
// 本気モード（自分専用）
// ・設定画面の「アプリの版」を5回つづけてタップすると、合言葉の入力が出る（ほかの人には見えない）
// ・合言葉そのものはコードに書かない（ハッシュだけ）。オン・オフは data.honki.on
// ・オンのときだけ：記録画面に「強さ」「Apple Watch のカロリー」／ホームに本気モードのカード
// ・カロリーは「運動でふえた分」（安静時の分をのぞく＝Apple Watch のアクティブカロリーと同じ考え）
//     Apple Watch の数字があればそれを使う。なければ (METs − 1) × 体重 × 時間
// ・ピラティスは、レッスン全体の時間で計算する（記録の分数＝レッスンの時間）
// ・目標：毎月、脂肪1kg分（7,200kcal）を運動で使う。毎月1日に自動でリセット
// ・体重・体脂肪率の記録とグラフ、長期の体重目標
// =========================================================

const HONKI_PASS_HASH = "799fed9e028220d5ccd2548a88d37a350f97f8c31df701f6c2936f44a823468c";
const HONKI_MONTH_KCAL = 7200; // 月の目標（脂肪1kg分）
// 強さごとの METs（運動の強さ）。左から 軽め・ふつう・しっかり
const HONKI_METS = {
  pilates: [2.5, 3.0, 3.8],
  strength: [3.0, 3.5, 6.0],
  walking: [2.8, 3.5, 4.3],
  stepper: [3.3, 4.0, 8.0], // しっかり＝手も大きく動かして息が上がるくらい（12/3 Apple Watch とくらべて合わせた）
  stretch: [2.0, 2.3, 2.8],
  dance: [4.0, 5.0, 7.0],
  running: [6.0, 7.0, 9.8],
  chores: [2.5, 3.3, 4.0],
};
const HONKI_LEVELS = [["light", "軽め"], ["normal", "ふつう"], ["hard", "しっかり"]];
// 強さの目安：種目ごとの説明（ないときは、息のはずみ方と心拍数）
const HONKI_LV_HINT = {
  light: "軽め：おしゃべりがらくらくできる（心拍数 〜100くらい）",
  normal: "ふつう：息がはずむけど、会話はできる（心拍数 100〜130くらい）",
  hard: "しっかり：息が上がって、しゃべりにくい（心拍数 130〜くらい）",
};
const HONKI_LV_HINTS = {
  pilates: { // 心拍数は上がりにくいので、筋肉のきつさで
    light: "軽め：ストレッチ多め。呼吸しながら、らくに動ける",
    normal: "ふつう：おなかがプルプルする。少し汗ばむ",
    hard: "しっかり：汗をかいて、つらい。休みたくなるくらい",
  },
  strength: {
    light: "軽め：自分の体重だけでゆっくり。休みも長め（心拍数 〜100）",
    normal: "ふつう：少し息がはずむ。ダンベルなど軽い重さも使う（100〜130）",
    hard: "しっかり：休みを短くして、つづけて動く。息が上がる（130〜）",
  },
  walking: {
    light: "軽め：おさんぽ・お買いもの。のんびり歩く",
    normal: "ふつう：少し早歩き。会話はできる（心拍数 100〜120）",
    hard: "しっかり：大また・腕をふって早歩き、坂道。息がはずむ（120〜）",
  },
  stepper: {
    light: "軽め：ゆっくり踏むだけ。テレビを見ながらでもできる",
    normal: "ふつう：リズムよく踏む。少し汗ばむ（心拍数 100〜130）",
    hard: "しっかり：手も大きく動かす・歌うなど。息が上がる（130〜）",
  },
  stretch: {
    light: "軽め：寝ころんで、ゆったりのばす",
    normal: "ふつう：立って・座って、全身をしっかりのばす",
    hard: "しっかり：ヨガのように、ポーズをキープ。じんわり汗ばむ",
  },
  dance: {
    light: "軽め：ゆったりした曲で、体をゆらすくらい",
    normal: "ふつう：ふりつけを楽しく。息がはずむ（心拍数 110〜140）",
    hard: "しっかり：ジャンプ・大きな動き。汗だく、しゃべれない（140〜）",
  },
  running: {
    light: "軽め：ゆっくりジョギング。おしゃべりしながら走れる",
    normal: "ふつう：いつものペース。息がはずむ（心拍数 140〜160）",
    hard: "しっかり：速いペース・坂道。しゃべれない（160〜）",
  },
  chores: {
    light: "軽め：かたづけ・洗たくものをたたむなど",
    normal: "ふつう：掃除機・床ふき。少し汗ばむ",
    hard: "しっかり：大そうじ・布団干し・重いものを運ぶ。汗をかく",
  },
};
const levelIdx = (lv) => Math.max(0, HONKI_LEVELS.findIndex(([k]) => k === (lv || "normal")));

function honki() {
  if (!data.honki) data.honki = { on: false, body: [], goal: null };
  if (!Array.isArray(data.honki.body)) data.honki.body = [];
  return data.honki;
}
const honkiOn = () => !!(data.honki && data.honki.on);

// 体重：記録した体重のうち、いちばん新しいもの（なければ最初に入れた体重）
// date を渡すと、その日までに記録した体重のうち、いちばん新しいもの（それより前の記録がなければ、いちばん古い記録）
function honkiWeight(date) {
  const list = honki().body.filter((r) => r.kg > 0).sort((a, c) => (a.date < c.date ? -1 : 1));
  if (!list.length) return data.weight || 50;
  if (!date) return list.at(-1).kg;
  const before = list.filter((r) => r.date <= date);
  return (before.at(-1) || list[0]).kg;
}
// ふつうの自動計算（METs）：(METs − 1) × その日の体重 × 時間
function honkiRawKcal(log) {
  const mets = HONKI_METS[log.type];
  const sport = sportById(log.type);
  const met = mets ? mets[levelIdx(log.lv)] : sport ? sport.met : 3;
  return Math.max(0, met - 1) * honkiWeight(log.date) * (log.min / 60);
}
// Apple Watch の補正：Apple Watch を入れた記録の「Apple Watch ÷ 自動計算」を、種目ごとに直近5回まで
// （記録から毎回計算しなおすので、記録を直したり消したりしても、ずれない）
const HONKI_RATIO_N = 5;
const HONKI_RATIO_MIN = 0.4, HONKI_RATIO_MAX = 3.5; // 打ちまちがいで、とんでもない数字にならないように
function honkiRatios(type) {
  return data.logs
    .filter((l) => l.type === type && l.akcal > 0 && l.min > 0)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, HONKI_RATIO_N)
    .map((l) => { const raw = honkiRawKcal(l); return raw > 0 ? Math.min(HONKI_RATIO_MAX, Math.max(HONKI_RATIO_MIN, l.akcal / raw)) : null; })
    .filter((r) => r != null);
}
function honkiRatio(type) {
  const rs = honkiRatios(type);
  return rs.length ? rs.reduce((t, r) => t + r, 0) / rs.length : 1; // まだデータがない種目は、今までどおり（×1）
}
// 運動でふえたカロリー（アクティブカロリー）
function honkiKcalOf(log) {
  if (log.akcal > 0) return log.akcal;
  return honkiRawKcal(log) * honkiRatio(log.type);
}
// 本気モードのときは、アプリのカロリー表示も同じ計算にそろえる（ほかの人は今まで通り）
{
  const baseKcalOf = kcalOf;
  kcalOf = function (log) {
    return honkiOn() ? honkiKcalOf(log) : baseKcalOf(log);
  };
}

const monthKeyOf = (k) => k.slice(0, 7);
// スイーツ貯金：本気モードのときに記録したもの（hk）だけ。がまん＝＋（目標に近づく）、食べた＝−
function honkiSweetsKcal(pred) {
  const log = data.sweets && Array.isArray(data.sweets.log) ? data.sweets.log : [];
  return log.filter((e) => e.hk && e.kcal > 0 && pred(e)).reduce((t, e) => t + (e.kind === "skip" ? e.kcal : -e.kcal), 0);
}
function honkiMonth(month = monthKeyOf(dateKey())) {
  const logs = data.logs.filter((l) => monthKeyOf(l.date) === month);
  const ex = logs.reduce((t, l) => t + honkiKcalOf(l), 0);
  const sweet = honkiSweetsKcal((e) => monthKeyOf(e.date) === month);
  const kcal = ex + sweet;
  // 燃えた脂肪は、運動の分だけ
  return { kcal, ex, sweet, left: Math.max(0, HONKI_MONTH_KCAL - kcal), fat: ex / KCAL_PER_FAT_G, logs };
}
// 今日の目標：きのうまでの分をひいた「今月ののこり」を、今日をふくめたのこりの日数でわる
// （今日の運動で、今日の目標そのものは変わらない。1日がおわると、次の日の目標が決まりなおす）
function honkiToday() {
  const today = dateKey(), now = new Date();
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  const m = honkiMonth();
  const done = m.logs.filter((l) => l.date === today).reduce((t, l) => t + honkiKcalOf(l), 0) + honkiSweetsKcal((e) => e.date === today);
  const before = m.kcal - done;
  const goal = Math.max(0, Math.ceil((HONKI_MONTH_KCAL - before) / daysLeft));
  return { goal, done, left: Math.max(0, goal - done) };
}
const honkiTodayHtml = (t) => (t.off && !t.done
  ? `<span class="honki-today">今日は<b>お休みの日</b><span class="honki-today-now">ゆっくり休んでね</span><span class="honki-menu-go">メニュー ›</span></span>`
  : `<span class="honki-today">今日の目標 <b>${t.goal.toLocaleString()}</b>kcal${t.goal ? `<span class="honki-today-now">${t.left > 0 ? `いま ${Math.round(t.done)} ・あと <em>${Math.round(t.left)}</em>kcal` : `<em>今日の分クリア！</em>`}</span>` : ""}<span class="honki-menu-go">メニュー ›</span></span>`);

// ---------- 合言葉（設定の「アプリの版」を5回タップ） ----------
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
{
  let taps = [];
  $("app-version").addEventListener("click", () => {
    const now = Date.now();
    taps = taps.filter((t) => now - t < 3000);
    taps.push(now);
    if (taps.length < 5) return;
    taps = [];
    $("settings-modal").hidden = true;
    openHonkiPass();
  });
}
function openHonkiPass() {
  const on = honkiOn();
  $("honki-pass-title").textContent = on ? "本気モードをオフにする？" : "合言葉";
  $("honki-pass-text").textContent = on ? "記録はそのまま残るよ。合言葉でいつでもまたオンにできるよ。" : "";
  $("honki-pass-input").hidden = on;
  $("honki-pass-input").value = "";
  $("honki-pass-ok").textContent = on ? "オフにする" : "OK";
  $("honki-pass").hidden = false;
  if (!on) setTimeout(() => $("honki-pass-input").focus(), 50);
}
$("honki-pass-cancel").addEventListener("click", () => ($("honki-pass").hidden = true));
$("honki-pass-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (honkiOn()) {
    honki().on = false;
    saveData();
    $("honki-pass").hidden = true;
    renderHonkiCard();
    renderAll();
    return showToast("本気モードをオフにしたよ");
  }
  const v = $("honki-pass-input").value.trim();
  if (!v) return;
  let ok = false;
  try { ok = (await sha256("n-app:" + v)) === HONKI_PASS_HASH; } catch (err) {}
  if (!ok) { $("honki-pass-text").textContent = "ちがうみたい"; return; }
  honki().on = true;
  saveData();
  $("honki-pass").hidden = true;
  renderHonkiCard();
  renderAll();
  showToast("本気モード、オン！いっしょにがんばろう");
});

// ---------- 記録画面：強さと Apple Watch のカロリー ----------
const hs = { lv: "normal" }; // 次に記録するときの強さ
function honkiBox() {
  let box = $("honki-rec");
  if (box) return box;
  box = document.createElement("div");
  box.id = "honki-rec";
  box.className = "honki-rec";
  box.innerHTML = `
    <div class="honki-rec-row"><span class="honki-rec-label">強さ</span>
      <div class="honki-lv" role="group" aria-label="強さ">${HONKI_LEVELS.map(([k, t]) => `<button type="button" data-lv="${k}">${t}</button>`).join("")}</div></div>
    <p class="honki-lv-hint" id="honki-lv-hint"></p>
    <label class="honki-rec-row"><span class="honki-rec-label">Apple Watch</span>
      <span class="honki-akcal"><input type="number" inputmode="numeric" min="0" max="3000" step="1" id="honki-akcal" placeholder="なくてもOK"> kcal</span></label>`;
  box.querySelectorAll("[data-lv]").forEach((b) =>
    b.addEventListener("click", () => {
      hs.lv = b.dataset.lv;
      const e = currentEntry && currentEntry();
      if (e && !$("sheet-done").hidden) { e.lv = hs.lv; saveData(); updateDone(); renderAll(); }
      paintHonkiBox();
    })
  );
  box.querySelector("#honki-akcal").addEventListener("input", (ev) => {
    const e = currentEntry && currentEntry();
    if (e && !$("sheet-done").hidden) {
      const v = Math.round(Number(ev.target.value));
      if (v > 0) e.akcal = v; else delete e.akcal;
      saveData();
      $("done-burn").textContent = burnText(kcalOf(e));
      renderHonkiCard();
    }
  });
  return box;
}
function paintHonkiBox() {
  honkiBox().querySelectorAll("[data-lv]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lv === hs.lv)));
  const hint = $("honki-lv-hint");
  const sp = (typeof sheet !== "undefined" && sheet.sport && sheet.sport.id) || "";
  if (hint) hint.textContent = (HONKI_LV_HINTS[sp] || HONKI_LV_HINT)[hs.lv] || "";
}
// 記録画面を開いたとき（強さは「ふつう」から）
{
  const baseOpen = openSheet;
  openSheet = function (sport) {
    baseOpen(sport);
    const box = honkiBox();
    box.hidden = !honkiOn();
    if (!honkiOn()) return;
    hs.lv = "normal";
    box.querySelector("#honki-akcal").value = "";
    $("preset-row").before(box);
    paintHonkiBox();
  };
  const baseEdit = openEditSheet;
  openEditSheet = function (log) {
    baseEdit(log);
    const box = honkiBox();
    box.hidden = !honkiOn();
    if (!honkiOn()) return;
    hs.lv = log.lv || "normal";
    box.querySelector("#honki-akcal").value = log.akcal || "";
    $("done-burn").after(box);
    paintHonkiBox();
  };
  // 時間をタップして記録したとき：強さと Apple Watch の数字を記録に入れる
  const baseRecord = record;
  record = function (min) {
    baseRecord(min);
    if (!honkiOn()) return;
    const e = currentEntry();
    if (!e) return;
    e.lv = hs.lv;
    const v = Math.round(Number($("honki-akcal").value));
    if (v > 0) e.akcal = v;
    saveData();
    $("done-burn").after(honkiBox());
    updateDone();
    renderHonkiCard();
  };
}

// ---------- ホームのカード ----------
function renderHonkiCard() {
  let card = $("honki-card");
  if (!honkiOn()) { if (card) card.hidden = true; return; }
  if (!card) {
    card = document.createElement("button");
    card.type = "button";
    card.id = "honki-card";
    card.className = "card honki-card";
    card.addEventListener("click", openHonkiPage);
    document.querySelector("#page-home .today.card").after(card);
  }
  const m = honkiMonth();
  const pct = Math.min(100, (m.kcal / HONKI_MONTH_KCAL) * 100);
  card.hidden = false;
  // ホームでは、今日の食事と2つならべる四角（js/diet.js）。今日の目標のところをタップするとメニュー
  const t = honkiToday();
  card.innerHTML = `<span class="honki-card-tag">本気モード</span>
    <span class="honki-card-main">${m.left > 0 ? `今月あと<b>${Math.round(m.left).toLocaleString()}</b>kcal` : `<b>今月クリア！</b>`}</span>
    <span class="honki-bar"><i style="width:${pct.toFixed(1)}%"></i></span>
    <span class="honki-today hk-tile-today">${t.off && !t.done ? `今日は<b>お休み</b>` : `今日 <b>${t.goal.toLocaleString()}</b>kcal<small>${t.goal ? (t.left > 0 ? `あと${Math.round(t.left)}` : "クリア！") : ""}</small>`}<span class="honki-menu-go">メニュー ›</span></span>`;
}

// ---------- 本気モードのページ ----------
function openHonkiPage() {
  renderHonkiPage();
  $("honki-page").hidden = false;
  $("honki-page").scrollTop = 0;
}
$("honki-back").addEventListener("click", () => ($("honki-page").hidden = true));

function renderHonkiPage() {
  const h = honki();
  const m = honkiMonth();
  const now = new Date();
  const month = now.getMonth() + 1;
  const daysLeft = new Date(now.getFullYear(), month, 0).getDate() - now.getDate() + 1;
  const kg = honkiWeight();
  // 1. 今月：あと何kcal（残りがへっていく）・燃えた脂肪
  const leftPct = (m.left / HONKI_MONTH_KCAL) * 100;
  const fatLeft = Math.max(0, 1000 - m.fat);
  const td = honkiToday();
  $("honki-month").innerHTML = `<div class="honki-today-box">${honkiTodayHtml(td)}<span class="honki-bar"><i style="width:${td.goal ? Math.min(100, (td.done / td.goal) * 100).toFixed(1) : 100}%"></i></span></div>
    <div class="honki-big">
      <div class="honki-ring" style="--p:${(100 - leftPct).toFixed(1)}">
        <div class="honki-ring-in">${m.left > 0 ? `<small>${month}月 あと</small><b>${Math.round(m.left).toLocaleString()}</b><small>kcal</small>` : `<b class="clear">クリア！</b><small>${month}月の目標</small>`}</div>
      </div>
      <div class="honki-fat">
        <div class="honki-fat-jar"><i style="height:${Math.min(100, m.fat / 10).toFixed(1)}%"></i></div>
        <div><small>燃えた脂肪</small><b>${Math.round(m.fat)}<small>g</small></b><small>1kgまであと ${Math.round(fatLeft)}g</small></div>
      </div>
    </div>
    <p class="honki-line">今月 ${Math.round(m.kcal).toLocaleString()} / ${HONKI_MONTH_KCAL.toLocaleString()}kcal（脂肪1kg分）・のこり${daysLeft}日${m.left > 0 && td.goal ? `・今日の目標 ${td.goal.toLocaleString()}kcal（休みの日をのぞいて、のこりの日にならした数字。ホームと同じ）` : ""}</p>${m.sweet ? `<p class="honki-line">うち スイーツ貯金 ${m.sweet > 0 ? "+" : "−"}${Math.abs(Math.round(m.sweet)).toLocaleString()}kcal（がまん＝＋・食べた＝−）</p>` : ""}`;
  // 2. 目安：あと何分
  const per = (type, lv = 1) => Math.max(0.1, HONKI_METS[type][lv] - 1) * kg / 60 * honkiRatio(type); // Apple Watch の補正もかける
  const ex = [["walking", "ウォーキング"], ["running", "ランニング"], ["pilates", "ピラティス"], ["dance", "ダンス"]];
  const fix = SPORTS.map((sp) => [sp, honkiRatios(sp.id)]).filter(([, rs]) => rs.length);
  $("honki-fix").innerHTML = fix.length
    ? `<div class="honki-fix-list">${fix.map(([sp, rs]) => `<div><span class="dot" style="--c:${sp.color}"></span>${sp.name}<b>×${(rs.reduce((t, r) => t + r, 0) / rs.length).toFixed(2)}</b><small>${rs.length}回分</small></div>`).join("")}</div>`
    : `<p class="honki-line">Apple Watch のカロリーを入れた種目から、自動計算を合わせていくよ</p>`;
  $("honki-guide").innerHTML = m.left > 0
    ? `<p class="honki-hint">今月のこりを、それだけでやるなら（ふつうの強さ）</p><div class="honki-guide-grid">${ex.map(([t, n]) => {
        const all = Math.round(m.left / per(t));
        const day = Math.round(td.goal / per(t)); // 1日の目安は、ホームの「今日の目標」と同じ数字から
        return `<div class="honki-guide-item"><span class="dot" style="--c:${sportById(t).color}"></span><b>${n}</b><span>あと ${all >= 60 ? `${Math.floor(all / 60)}時間${all % 60 ? `${all % 60}分` : ""}` : `${all}分`}</span><small>今日の目標なら 約${day}分</small></div>`;
      }).join("")}</div>`
    : `<p class="honki-hint">今月の目標はクリア！ここからは、ぜんぶボーナスだよ</p>`;
  // 3. 体重・体脂肪率
  const list = [...h.body].sort((a, b) => (a.date < b.date ? -1 : 1));
  const today = list.find((r) => r.date === dateKey());
  $("honki-kg").value = today ? today.kg : "";
  $("honki-fatp").value = today && today.fat ? today.fat : "";
  $("honki-graph").innerHTML = honkiGraph(list);
  // 4. 長い目標
  const g = h.goal;
  const latest = list.filter((r) => r.kg > 0).at(-1);
  if (g && g.startKg && g.lossKg) {
    const done = latest ? Math.max(0, g.startKg - latest.kg) : 0;
    const p = Math.min(100, (done / g.lossKg) * 100);
    $("honki-goal-view").innerHTML = `
      <div class="honki-goal-line"><span>${g.startKg}kg から</span><b>−${g.lossKg}kg</b><span>${(g.startKg - g.lossKg).toFixed(1)}kg まで</span></div>
      <div class="honki-goal-bar"><i style="width:${p.toFixed(1)}%"></i><span style="left:${p.toFixed(1)}%">${latest ? latest.kg : g.startKg}kg</span></div>
      <p class="honki-line">${done > 0 ? `いま <b>−${done.toFixed(1)}kg</b>（${Math.round(p)}%）。あと ${Math.max(0, g.lossKg - done).toFixed(1)}kg！` : "体重を記録すると、進み具合が出るよ"}${g.lossKg ? `　脂肪にすると、あと約${Math.round(Math.max(0, g.lossKg - done) * HONKI_MONTH_KCAL).toLocaleString()}kcal` : ""}</p>`;
    $("honki-goal-loss").value = g.lossKg;
    $("honki-goal-start").value = g.startKg;
  } else {
    $("honki-goal-view").innerHTML = `<p class="honki-line">「何kgへらしたいか」を決めると、どのくらい進んだかが見えるよ</p>`;
    $("honki-goal-start").value = latest ? latest.kg : data.weight || "";
    $("honki-goal-loss").value = "";
  }
}

// 体重（線）と体脂肪率（点線）のグラフ（最近の20件）
function honkiGraph(list) {
  const rows = list.filter((r) => r.kg > 0).slice(-20);
  if (rows.length < 2) { const lm = [...list].reverse().find((r) => r.muscle); return `<p class="honki-line">2回以上記録すると、グラフが出るよ</p>${lm ? `<p class="honki-line">骨格筋量 <b>${lm.muscle}</b>kg（InBody）</p>` : ""}`; }
  const W = 320, H = 150, L = 34, R = 34, T = 12, B = 24;
  const kgs = rows.map((r) => r.kg), fats = rows.filter((r) => r.fat > 0).map((r) => r.fat);
  const kmin = Math.floor(Math.min(...kgs) - 0.5), kmax = Math.ceil(Math.max(...kgs) + 0.5);
  const fmin = fats.length ? Math.floor(Math.min(...fats) - 1) : 0, fmax = fats.length ? Math.ceil(Math.max(...fats) + 1) : 1;
  const x = (i) => L + (i / (rows.length - 1)) * (W - L - R);
  const yk = (v) => T + (1 - (v - kmin) / (kmax - kmin || 1)) * (H - T - B);
  const yf = (v) => T + (1 - (v - fmin) / (fmax - fmin || 1)) * (H - T - B);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="honki-svg" role="img" aria-label="体重と体脂肪率のグラフ">`;
  for (let k = 0; k <= 2; k++) {
    const y = T + (k / 2) * (H - T - B);
    s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="#f1dbe3"/>`;
    s += `<text x="${L - 4}" y="${y + 3}" text-anchor="end" font-size="9" fill="#e8668f">${(kmax - (k / 2) * (kmax - kmin)).toFixed(1)}</text>`;
    if (fats.length) s += `<text x="${W - R + 4}" y="${y + 3}" font-size="9" fill="#8a6fcf">${(fmax - (k / 2) * (fmax - fmin)).toFixed(0)}%</text>`;
  }
  const fp = rows.map((r, i) => (r.fat > 0 ? `${x(i).toFixed(1)},${yf(r.fat).toFixed(1)}` : null)).filter(Boolean);
  if (fp.length > 1) s += `<polyline points="${fp.join(" ")}" fill="none" stroke="#a991e3" stroke-width="2" stroke-dasharray="4 3"/>`;
  s += `<polyline points="${rows.map((r, i) => `${x(i).toFixed(1)},${yk(r.kg).toFixed(1)}`).join(" ")}" fill="none" stroke="#e8668f" stroke-width="2.4" stroke-linejoin="round"/>`;
  rows.forEach((r, i) => {
    const cx = x(i), cy = yk(r.kg);
    // InBody で測った日：小さなひし形の印（ふだんは白い丸）
    if (r.inbody) s += `<path d="M${cx.toFixed(1)} ${(cy - 5).toFixed(1)} l4.5 5 -4.5 5 -4.5 -5Z" fill="#8a6fcf" stroke="#fff" stroke-width="1.2"/>`;
    else s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" fill="#fff" stroke="#e8668f" stroke-width="2"/>`;
  });
  [0, rows.length - 1].forEach((i) => { const d = rows[i].date; s += `<text x="${x(i)}" y="${H - 6}" text-anchor="${i ? "end" : "start"}" font-size="9" fill="#9a7584">${Number(d.slice(5, 7))}/${Number(d.slice(8))}</text>`; });
  const ib = rows.filter((r) => r.inbody);
  const lastMus = [...list].reverse().find((r) => r.muscle);
  return s + `</svg><div class="honki-legend"><span class="k">— 体重</span>${fats.length ? `<span class="f">┄ 体脂肪率</span>` : ""}${ib.length ? `<span class="ib">◆ InBody</span>` : ""}</div>${lastMus ? `<p class="honki-line">骨格筋量 <b>${lastMus.muscle}</b>kg（${Number(lastMus.date.slice(5, 7))}/${Number(lastMus.date.slice(8))} InBody）</p>` : ""}`;
}

$("honki-body-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const kg = Number($("honki-kg").value), fat = Number($("honki-fatp").value), mus = Number($("honki-muscle").value);
  if (!(kg >= 25 && kg <= 200)) return showToast("体重を入れてね");
  const h = honki(), d = dateKey();
  const inbody = honkiInbodyOn;
  const coinsBefore = data.gacha ? data.gacha.coins : 0;
  const prev = h.body.find((r) => r.date === d);
  h.body = h.body.filter((r) => r.date !== d);
  const rec = { date: d, kg: Math.round(kg * 10) / 10 };
  if (fat > 0 && fat < 70) rec.fat = Math.round(fat * 10) / 10;
  // InBody：ふだんの記録で上書きしても、その日に InBody で測ったことは消さない
  if (inbody || (prev && prev.inbody)) rec.inbody = true;
  if (inbody && mus > 5 && mus < 80) rec.muscle = Math.round(mus * 10) / 10;
  else if (prev && prev.muscle) rec.muscle = prev.muscle;
  h.body.push(rec);
  data.weight = Math.round(kg * 10) / 10; // カロリー計算にも使う
  if (!h.goal) h.goal = { startKg: data.weight, lossKg: 0 };
  saveData();
  renderHonkiPage();
  renderHonkiCard();
  renderAll();
  if (inbody) praiseInbody(coinsBefore); else showToast("記録したよ");
  setInbodyMode(false);
});

// ---------- InBody で測った ----------
const INBODY_COIN = 3, INBODY_COIN_MONTH = 2; // 1回3コイン、月2回まで
let honkiInbodyOn = false;
function setInbodyMode(on) {
  honkiInbodyOn = on;
  $("honki-inbody-btn").setAttribute("aria-pressed", String(on));
  $("honki-muscle-row").hidden = !on;
  $("honki-body-save").textContent = on ? "InBody の結果を記録" : "今日の分を記録";
}
$("honki-inbody-btn").addEventListener("click", () => setInbodyMode(!honkiInbodyOn));
// コイン：InBody の記録の日ごとに3コイン。月に2回まで（消して入れなおしても、ふえない）
{
  const baseRewards = rewardList;
  rewardList = function () {
    const out = baseRewards();
    const g = data.gacha || { given: {} };
    const days = [...new Set(honki().body.filter((r) => r.inbody).map((r) => r.date))].sort();
    const byMonth = {};
    for (const d of days) (byMonth[d.slice(0, 7)] ||= []).push(d);
    for (const [m, list] of Object.entries(byMonth)) {
      const given = Object.keys(g.given || {}).filter((k) => k.startsWith("ib:" + m));
      let room = Math.max(0, INBODY_COIN_MONTH - given.length);
      for (const d of list) {
        const key = "ib:" + d;
        if (g.given && g.given[key]) { out.push({ key, amount: INBODY_COIN, label: "InBodyで測った", day: d }); continue; }
        if (room > 0) { out.push({ key, amount: INBODY_COIN, label: "InBodyで測った", day: d }); room--; }
      }
    }
    return out;
  };
}
function praiseInbody(before) {
  if (typeof checkCoinRewards === "function") checkCoinRewards();
  const got = (data.gacha ? data.gacha.coins : 0) - before;
  $("inbody-n").innerHTML = nCharacterHtml("jump");
  const todayGiven = got <= 0 && data.gacha && data.gacha.given && data.gacha.given["ib:" + dateKey()];
  $("inbody-text").textContent = got > 0 ? `コイン+${got}！` : todayGiven ? "今日の InBody のコインは、もうもらったよ。記録はばっちり！" : `今月の InBody のコインは、もう${INBODY_COIN_MONTH}回もらったよ。記録はばっちり！`;
  $("inbody-modal").hidden = false;
  if (got > 0) sfx("kiran");
}
$("inbody-ok").addEventListener("click", () => ($("inbody-modal").hidden = true));
$("honki-goal-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const startKg = Number($("honki-goal-start").value), lossKg = Number($("honki-goal-loss").value);
  if (!(startKg >= 25 && lossKg > 0 && lossKg < 50)) return showToast("はじめの体重と、へらしたい分を入れてね");
  honki().goal = { startKg: Math.round(startKg * 10) / 10, lossKg: Math.round(lossKg * 10) / 10 };
  saveData();
  renderHonkiPage();
  showToast("目標を決めたよ！");
});

// 記録がかわったら、カードも描き直す
{
  const baseRender = renderAll;
  renderAll = function () {
    baseRender();
    renderHonkiCard();
    if (!$("honki-page").hidden) renderHonkiPage();
  };
}
renderHonkiCard();

// ---------- 月で見る（本気モードのときだけ）：その日の運動の強さ・カロリー、体重、月のまとめ ----------
const lvName = (lv) => (HONKI_LEVELS.find(([k]) => k === (lv || "normal")) || HONKI_LEVELS[1])[1];
{
  const baseDay = drawMonthDay;
  drawMonthDay = function () {
    baseDay();
    if (!honkiOn() || !monthPick || monthPick > dateKey()) return;
    const box = $("month-day"), key = monthPick;
    if (box.hidden) return;
    // 運動の1つずつに、強さとカロリー
    const logs = [...dayLogs(key)].sort((a, b) => a.ts - b.ts);
    box.querySelector(".md-logs")?.classList.add("honki");
    // まとめた行は合計のカロリー（強さは、全部同じときだけ）。開いた1つずつには、それぞれの強さとカロリー
    box.querySelectorAll(".md-logs li").forEach((li) => {
      const ls = (li.dataset.ids || "").split(",").map((id) => logs.find((l) => l.id === id)).filter(Boolean);
      if (!ls.length) return;
      const kc = ls.reduce((t, l) => t + honkiKcalOf(l), 0);
      const lvs = [...new Set(ls.map((l) => l.lv || "normal"))];
      const watch = ls.every((l) => l.akcal > 0) ? "⌚" : ls.some((l) => l.akcal > 0) ? "⌚" : "";
      const tag = document.createElement("span");
      tag.className = "md-honki";
      tag.textContent = `${lvs.length === 1 ? lvName(lvs[0]) + "・" : ""}${Math.round(kc)}kcal${watch}`;
      li.querySelector(".md-min").after(tag);
    });
    // その日の本気の合計と、体重
    const kc = logs.reduce((t, l) => t + honkiKcalOf(l), 0);
    const w = honki().body.find((r) => r.date === key);
    if (!kc && !w) return;
    const div = document.createElement("div");
    div.className = "md-honki-day";
    div.innerHTML = `<span class="honki-card-tag">本気</span>${kc ? `<span>運動 <b>${Math.round(kc)}</b>kcal（脂肪 ${(kc / KCAL_PER_FAT_G).toFixed(1)}g）</span>` : ""}${w ? `<span>体重 <b>${w.kg}</b>kg${w.fat ? `・体脂肪 ${w.fat}%` : ""}</span>` : ""}`;
    box.querySelector("h3").after(div);
  };
  const baseSum = drawMonthSummary;
  drawMonthSummary = function () {
    baseSum();
    if (!honkiOn() || !(monthTab === "all" || monthTab === "exercise" || monthTab === "body")) return;
    const m = honkiMonth(monthOf);
    const ws = honki().body.filter((r) => r.date.startsWith(monthOf) && r.kg > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
    const diff = ws.length >= 2 ? ws.at(-1).kg - ws[0].kg : null;
    const pct = Math.min(100, (m.kcal / HONKI_MONTH_KCAL) * 100);
    const el = document.createElement("div");
    el.className = "ms-honki";
    el.innerHTML = `<div class="ms-honki-head"><span class="honki-card-tag">本気モード</span><span>${Math.round(m.kcal).toLocaleString()} / ${HONKI_MONTH_KCAL.toLocaleString()}kcal</span></div>
      <span class="honki-bar"><i style="width:${pct.toFixed(1)}%"></i></span>
      <div class="ms-honki-row"><span>燃えた脂肪 <b>${Math.round(m.fat)}</b>g</span>${ws.length ? `<span>体重 <b>${ws.at(-1).kg}</b>kg${diff != null ? `（${diff <= 0 ? "" : "+"}${diff.toFixed(1)}kg）` : ""}</span>` : ""}</div>`;
    $("month-summary").append(el);
  };
}

// 設定で体重を変えたとき（本気モード）：今日の体重として記録する（自動計算は、いつも記録した最新の体重で）
$("weight-form").addEventListener("submit", () => {
  if (!honkiOn() || !(data.weight > 0)) return;
  const h = honki(), d = dateKey();
  const old = h.body.find((r) => r.date === d);
  if (old) old.kg = data.weight; else h.body.push({ date: d, kg: data.weight });
  saveData();
  renderHonkiCard();
});
