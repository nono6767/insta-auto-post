// =========================================================
// 本気モード：1日の赤字（食事と運動を合わせて）
// ・本気モードのときだけ。オフのときは何も出さない（今まで通り）
// ・食事は、その日の合計カロリー（kcal）とたんぱく質（g）の2つだけ入れる
//   （ホームの「今日の食事」と、「📅 月で見る」のその日から。前の日もあとから直せる）
// ・その日に使うカロリー ＝ 基礎代謝 ＋ 生活活動代謝 ＋ 食べた量の10%（食事誘発性熱産生）＋ その日の運動（本気モードの計算）
// ・その日の赤字 ＝ 使うカロリー − 食べたカロリー
// ・赤字の判定：240未満「ゆるやか」／240〜500「ちょうどいい！」／500をこえる「大きすぎる」
// ・これまでのペース：直近14日のうち、食事を入れた日の赤字の平均。7日以上あれば、長い目標に届く目安も
// 保存：data.honki.diet = { bmr, neat, days: { "YYYY-MM-DD": { kcal, protein } } }（バックアップにも入る）
// セリフは js/lines.js の HONKI_DIET_LINES
// =========================================================

const DIET_BMR = 1143;      // 基礎代謝のはじめの数字（InBody）
const DIET_NEAT = 300;      // 生活活動代謝のはじめの数字
const DIET_TEF = 0.1;       // 食事誘発性熱産生（食べた量の10%）
const DIET_LOW = 240;       // 赤字の目安（ここから）
const DIET_HIGH = 500;      // 赤字の目安（ここまで）
const DIET_MIN_EAT = 1200;  // 食べる量の最低ライン
const DIET_FEW_EX = 100;    // 今日の運動がこれより少ない日は「運動がまだ少ない日」（kcal）
const DIET_PROTEIN = [1.2, 1.6]; // たんぱく質の目安（体重1kgあたりg）
const DIET_PACE_DAYS = 14, DIET_PACE_MIN = 7;

function diet() {
  const h = honki();
  if (!h.diet || typeof h.diet !== "object") h.diet = {};
  const d = h.diet;
  if (!(d.bmr > 0)) d.bmr = DIET_BMR;
  if (!(d.neat >= 0)) d.neat = DIET_NEAT;
  if (!d.days || typeof d.days !== "object") d.days = {};
  return d;
}
const dietEntry = (k) => { const e = diet().days[k]; return e && e.kcal > 0 ? e : null; };
const dietExOf = (k) => data.logs.filter((l) => l.date === k).reduce((t, l) => t + honkiKcalOf(l), 0);
const dietEatFor = (base, deficit) => Math.round((base - deficit) / (1 - DIET_TEF)); // 赤字がこの数字になる「食べる量」

// その日の計算
function dietCalc(k = dateKey()) {
  const d = diet(), e = dietEntry(k), ex = dietExOf(k);
  const base = d.bmr + d.neat + ex;
  const eat = e ? e.kcal : null;
  const use = eat != null ? base + eat * DIET_TEF : null;
  const deficit = eat != null ? Math.round(use - eat) : null;
  const few = ex < DIET_FEW_EX;
  const target = few ? { lo: dietEatFor(base, DIET_LOW), hi: null } : { lo: dietEatFor(base, DIET_HIGH), hi: dietEatFor(base, DIET_LOW) };
  const kg = honkiWeight(k);
  return {
    ex, base, eat, use, deficit, few, target,
    protein: e && e.protein >= 0 ? e.protein : null,
    proteinLo: Math.round(kg * DIET_PROTEIN[0]), proteinHi: Math.round(kg * DIET_PROTEIN[1]),
    verdict: deficit == null ? null : deficit < DIET_LOW ? "low" : deficit <= DIET_HIGH ? "good" : "over",
  };
}
// 直近14日（今日をふくむ）のうち、食事を入れた日の赤字の平均
function dietPace() {
  const today = dateKey();
  const days = Array.from({ length: DIET_PACE_DAYS }, (_, i) => { const d = parseKey(today); d.setDate(d.getDate() - i); return dateKey(d); }).filter((k) => dietEntry(k));
  if (!days.length) return { n: 0, avg: null, when: null };
  const avg = days.reduce((t, k) => t + dietCalc(k).deficit, 0) / days.length;
  let when = null;
  const g = honki().goal;
  if (days.length >= DIET_PACE_MIN && g && g.startKg && g.lossKg && avg > 0) {
    const kg = honkiWeight();
    const left = g.lossKg - Math.max(0, g.startKg - kg); // あと何kg
    if (left > 0) {
      const d = new Date();
      d.setDate(d.getDate() + Math.ceil((left * HONKI_MONTH_KCAL) / avg));
      when = `${d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}年` : ""}${d.getMonth() + 1}月`;
    }
  }
  return { n: days.length, avg: Math.round(avg), when };
}
// セリフ用（js/lines.js の talkContext から）
const dietLowToday = () => honkiOn() && !!dietEntry(dateKey()) && dietEntry(dateKey()).kcal < DIET_MIN_EAT;
function dietBigMove() {
  if (!honkiOn()) return false;
  const t = honkiToday();
  return t.goal > 0 && t.done >= t.goal * 2;
}

// 食事を記録する（kcal が空なら、その日の記録を消す）
function dietSave(k, kcal, protein) {
  const d = diet();
  if (!(kcal > 0)) delete d.days[k];
  else {
    const e = { kcal: Math.round(kcal) };
    if (protein >= 0 && protein !== "" && !Number.isNaN(protein)) e.protein = Math.round(protein * 10) / 10;
    d.days[k] = e;
  }
  saveData();
}
const dietNum = (v) => (v === "" || v == null ? NaN : Number(v));
function dietCheck(kcal, protein) {
  if (!Number.isNaN(kcal) && !(kcal >= 300 && kcal <= 6000)) return "カロリーは 300〜6000kcal で入れてね";
  if (!Number.isNaN(protein) && !(protein >= 0 && protein <= 400)) return "たんぱく質は 0〜400g で入れてね";
  if (Number.isNaN(kcal) && !Number.isNaN(protein)) return "カロリーも入れてね";
  return "";
}

// ---------- 表示のパーツ ----------
const fmt = (n) => Math.round(n).toLocaleString();
const dietVerdictText = (v) => HONKI_DIET_LINES.verdict[v];
function dietResultHtml(c) {
  if (c.eat == null) {
    const t = c.target;
    const lo = Math.max(DIET_MIN_EAT, t.lo), hi = t.hi != null ? Math.max(DIET_MIN_EAT, t.hi) : null;
    return `<div class="hd-guide"><small>今日の食べる目安</small>
      <b>${hi != null && hi > lo ? `${fmt(lo)}〜${fmt(hi)}` : `約${fmt(lo)}`}<small>kcal</small></b>
      <span>${c.few ? HONKI_DIET_LINES.beforeFew : HONKI_DIET_LINES.beforeMoved}</span>
      <small class="hd-calc">使うカロリー ＝ 基礎代謝${fmt(diet().bmr)} ＋ 生活${fmt(diet().neat)} ＋ 運動${fmt(c.ex)} ＋ 食べた量の10%</small></div>`;
  }
  return `<div class="hd-res ${c.verdict}"><small>今日の赤字</small>
    <b>${c.deficit < 0 ? "−" : ""}${fmt(Math.abs(c.deficit))}<small>kcal</small></b>
    <span class="hd-verdict">${dietVerdictText(c.verdict)}</span>
    <small class="hd-calc">使う ${fmt(c.use)}（基礎代謝${fmt(diet().bmr)}＋生活${fmt(diet().neat)}＋運動${fmt(c.ex)}＋食べた量の10% ${fmt(c.eat * DIET_TEF)}）− 食べた ${fmt(c.eat)}</small></div>`;
}
function dietProteinHtml(c) {
  const p = c.protein;
  const max = c.proteinHi * 1.15;
  const pct = p != null ? Math.min(100, (p / max) * 100) : 0;
  const line = p == null ? "" : p >= c.proteinLo ? HONKI_DIET_LINES.proteinOk : HONKI_DIET_LINES.proteinShort(Math.ceil(c.proteinLo - p));
  return `<div class="hd-pro"><span class="hd-pro-head">たんぱく質 ${p != null ? `<b>${p}</b>g` : "—"}<small>目安 ${c.proteinLo}〜${c.proteinHi}g（体重×1.2〜1.6）</small></span>
    <span class="hd-pro-bar"><i class="${p != null && p >= c.proteinLo ? "ok" : ""}" style="width:${pct.toFixed(1)}%"></i><em style="left:${((c.proteinLo / max) * 100).toFixed(1)}%;width:${(((c.proteinHi - c.proteinLo) / max) * 100).toFixed(1)}%"></em></span>${line ? `<small>${line}</small>` : ""}</div>`;
}
function dietKHtml() {
  const say = dietLowToday() ? HONKI_DIET_LINES.low1200 : dietBigMove() ? HONKI_DIET_LINES.bigMove : "";
  if (!say) return "";
  return `<div class="hd-k"><span class="hd-k-img">${nCharacterHtml(dietLowToday() ? "hands" : "jump")}</span><p class="hd-k-bub">${say}</p></div>`;
}
function dietPaceHtml() {
  const p = dietPace();
  if (!p.n) return "";
  const goal = honki().goal && honki().goal.lossKg > 0;
  return `<div class="hd-pace"><span>これまでのペース：直近${DIET_PACE_DAYS}日の赤字の平均 <b>${p.avg < 0 ? "−" : ""}${fmt(Math.abs(p.avg))}</b>kcal<small>（食事を入れた${p.n}日分）</small></span>
    ${goal ? `<small>${p.when ? HONKI_DIET_LINES.paceGoal(p.when) : p.n < DIET_PACE_MIN ? HONKI_DIET_LINES.paceFew(p.n) : ""}</small>` : ""}</div>`;
}
const dietFormHtml = (k, cls) => {
  const e = diet().days[k] || {};
  return `<form class="hd-form ${cls || ""}" data-k="${k}">
    <label><span>カロリー</span><input type="number" inputmode="numeric" min="300" max="6000" step="1" name="kcal" value="${e.kcal ?? ""}" placeholder="1400"><small>kcal</small></label>
    <label><span>たんぱく質</span><input type="number" inputmode="decimal" min="0" max="400" step="0.1" name="protein" value="${e.protein ?? ""}" placeholder="60"><small>g</small></label>
    <button class="primary-btn small" type="submit">${e.kcal ? "直す" : "記録"}</button></form>`;
};
function bindDietForm(form, after) {
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const kcal = dietNum(form.kcal.value), protein = dietNum(form.protein.value);
    const bad = dietCheck(kcal, protein);
    if (bad) return showToast(bad);
    dietSave(form.dataset.k, kcal, protein);
    showToast(Number.isNaN(kcal) ? "食事の記録を消したよ" : "食事を記録したよ");
    after();
  });
}

// ---------- ホームの「今日の食事」 ----------
function renderDietCard() {
  let card = $("honki-diet-card");
  if (!honkiOn()) { if (card) card.hidden = true; return; }
  if (!card) {
    card = document.createElement("section");
    card.id = "honki-diet-card";
    card.className = "card honki-diet";
    ($("honki-card") || document.querySelector("#page-home .today.card")).after(card);
  }
  // 入力中は書きなおさない（打っている数字が消えないように）
  if (card.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
  const k = dateKey(), c = dietCalc(k);
  card.hidden = false;
  card.innerHTML = `<div class="hd-head"><span class="honki-card-tag">本気モード</span><b>今日の食事</b><small>1日の赤字</small></div>
    ${dietResultHtml(c)}${dietKHtml()}${c.protein != null ? dietProteinHtml(c) : ""}${dietFormHtml(k)}${dietPaceHtml()}`;
  bindDietForm(card.querySelector(".hd-form"), () => { document.activeElement && document.activeElement.blur(); renderAll(); });
}
{
  const base = renderAll;
  renderAll = function () {
    base();
    renderDietCard();
  };
  const baseCard = renderHonkiCard;
  renderHonkiCard = function () {
    baseCard();
    renderDietCard();
  };
}
renderDietCard();

// ---------- 月で見る：その日の食事（前の日もあとから入れる・直す） ----------
{
  const baseDay = drawMonthDay;
  drawMonthDay = function () {
    baseDay();
    if (!honkiOn() || !monthPick || monthPick > dateKey()) return;
    if (!(monthTab === "all" || monthTab === "meals" || monthTab === "exercise")) return; // ホームの「📅 月で見る」は運動のタブで開くので、運動のタブにも出す
    const box = $("month-day");
    if (box.hidden) return;
    const k = monthPick, c = dietCalc(k);
    const div = document.createElement("div");
    div.className = "md-diet";
    div.innerHTML = `<div class="md-diet-head"><span class="honki-card-tag">本気</span><b>食事</b>${c.eat != null ? `<span class="hd-mini ${c.verdict}">赤字 ${c.deficit < 0 ? "−" : ""}${fmt(Math.abs(c.deficit))}kcal・${dietVerdictText(c.verdict)}</span>` : `<small>まだ入れていないよ</small>`}</div>
      ${c.protein != null ? `<small class="md-diet-pro">たんぱく質 ${c.protein}g（目安 ${c.proteinLo}〜${c.proteinHi}g）</small>` : ""}${dietFormHtml(k, "small")}`;
    (box.querySelector(".md-honki-day") || box.querySelector("h3")).after(div);
    bindDietForm(div.querySelector(".hd-form"), () => { document.activeElement && document.activeElement.blur(); drawMonthDay(); renderDietCard(); });
  };
}
