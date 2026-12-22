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
const DIET_STOP_PCT = 0.25; // 12/18 絶対ライン：赤字がその日に使うカロリーの25%をこえたら「食べなさすぎ」（これより食べてね）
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
// 絶対に食べてほしい量：赤字が「使うカロリーの25%」ちょうどになる食べる量（1200kcalより少なくはしない）
//   赤字 ≦ 25% × 使う  →  base − 0.9×食べる ≦ 0.25 ×（base ＋ 0.1×食べる） →  食べる ≧ 0.75×base ÷ 0.925
const dietMustEat = (base) => Math.max(DIET_MIN_EAT, Math.ceil(((1 - DIET_STOP_PCT) * base) / (1 - DIET_TEF + DIET_TEF * DIET_STOP_PCT)));

// その日の計算
function dietCalc(k = dateKey()) {
  const d = diet(), e = dietEntry(k), ex = dietExOf(k);
  const base = d.bmr + d.neat + ex;
  const eat = e ? e.kcal : null;
  const use = eat != null ? base + eat * DIET_TEF : null;
  const deficit = eat != null ? Math.round(use - eat) : null;
  const few = ex < DIET_FEW_EX;
  const mustEat = dietMustEat(base);
  const target = few ? { lo: dietEatFor(base, DIET_LOW), hi: null } : { lo: dietEatFor(base, DIET_HIGH), hi: dietEatFor(base, DIET_LOW) };
  target.lo = Math.max(target.lo, mustEat); // 目安の下のはしも、絶対ラインより下にしない
  if (target.hi != null && target.hi < target.lo) target.hi = target.lo;
  const cap = use != null ? use * DIET_STOP_PCT : null; // その日の絶対ライン（赤字）
  const kg = honkiWeight(k);
  return {
    ex, base, eat, use, deficit, few, target, mustEat, cap: cap != null ? Math.round(cap) : null,
    protein: e && e.protein >= 0 ? e.protein : null,
    proteinLo: Math.round(kg * DIET_PROTEIN[0]), proteinHi: Math.round(kg * DIET_PROTEIN[1]),
    // stop：赤字が使うカロリーの25%をこえた（食べなさすぎ）。25%が500より小さい日は、そこまでが「ちょうどいい」
    // 12/22 plus：赤字がマイナス（食べた分が使った分より多い）。あと何kcal動けばプラマイゼロかを出す
    verdict: deficit == null ? null : deficit < 0 ? "plus" : deficit < DIET_LOW ? "low" : deficit <= Math.min(DIET_HIGH, cap) ? "good" : deficit <= cap ? "over" : "stop",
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
const dietStopNote = (c) => (c.verdict === "stop" ? `<small class="hd-stop-note">${HONKI_DIET_LINES.stopMore(c.mustEat - c.eat, c.mustEat)}</small>` : c.verdict === "plus" ? `<small class="hd-plus-note">${HONKI_DIET_LINES.plusMove(-c.deficit, dietWalkMin(-c.deficit))}</small>` : "");
// プラマイゼロまでの kcal を、ウォーキングだと何分くらいか（本気モードの計算）
function dietWalkMin(kcal) {
  if (typeof honkiKcalOf !== "function") return null;
  const per10 = honkiKcalOf({ type: "walking", min: 10, date: dateKey() });
  return per10 > 0 ? Math.max(5, Math.ceil((kcal / per10) * 10 / 5) * 5) : null;
}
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
    <span class="hd-verdict">${dietVerdictText(c.verdict)}</span>${dietStopNote(c)}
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
  return `<div class="hd-pace"><span>直近${DIET_PACE_DAYS}日の平均 <b>${p.avg < 0 ? "−" : ""}${fmt(Math.abs(p.avg))}</b>kcal<small>（食事を入れた${p.n}日分）</small></span>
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

// ---------- 直近1週間・体重とくらべる ----------
const dietDaysBack = (n, end = dateKey()) => Array.from({ length: n }, (_, i) => { const d = parseKey(end); d.setDate(d.getDate() - (n - 1 - i)); return dateKey(d); });
// 1週間（end をふくむ7日）のまとめ
function dietWeek(end = dateKey()) {
  const keys = dietDaysBack(7, end);
  const days = keys.map((k) => ({ k, c: dietEntry(k) ? dietCalc(k) : null }));
  const has = days.filter((d) => d.c);
  const total = has.reduce((t, d) => t + d.c.deficit, 0);
  return { days, n: has.length, good: has.filter((d) => d.c.verdict === "good").length, total, fat: Math.max(0, total) / KCAL_PER_FAT_G };
}
// 7日の赤字のグラフ（点と線）。上＝食べ多め（ゆるやか）、まん中の緑＝ちょうどいい、下＝赤字が大きすぎ（食べ足りない）
// 「上にあがる＝たくさん食べた」に見えるように、赤字が大きいほど下に置く
function dietChartHtml(w, todayKey = dateKey()) {
  const vals = w.days.filter((d) => d.c).map((d) => d.c.deficit);
  const top = Math.min(0, ...vals) - 20, bottom = Math.max(760, ...vals) + 40;
  const W = 300, H = 126, T = 4, B = 108, L = 8, R = 8;
  const y = (v) => T + ((v - top) / (bottom - top)) * (B - T);
  const x = (i) => L + 4 + (i * (W - L - R - 8)) / 6;
  const WD = ["日", "月", "火", "水", "木", "金", "土"];
  const zone = (a, b, fill) => `<rect x="0" y="${y(a).toFixed(1)}" width="${W}" height="${(y(b) - y(a)).toFixed(1)}" fill="${fill}"/>`;
  let s = `<svg class="hd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="1週間の赤字のグラフ">`;
  s += zone(top, DIET_LOW, "#eef4fb", "ゆるやか（食べ多め）", "#6f94c4");
  s += zone(DIET_LOW, DIET_HIGH, "#e3f5ea", "ちょうどいい", "#3fa36b");
  s += zone(DIET_HIGH, bottom, "#fdecef", "赤字が大きすぎ（食べ足りない）", "#d0435f");
  const pts = w.days.map((d, i) => (d.c ? [x(i), y(d.c.deficit), d] : null)).filter(Boolean);
  if (pts.length > 1) s += `<polyline points="${pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ")}" fill="none" stroke="#d9b9c6" stroke-width="1.6" stroke-dasharray="3 3"/>`;
  const C = { plus: "#e39a3b", low: "#6f94c4", good: "#3fa36b", over: "#e0566f", stop: "#b8264a" };
  w.days.forEach((d, i) => {
    const cx = x(i).toFixed(1);
    if (d.c) s += `<circle cx="${cx}" cy="${y(d.c.deficit).toFixed(1)}" r="5.5" fill="${C[d.c.verdict]}" stroke="#fff" stroke-width="2"/>`;
    else s += `<circle cx="${cx}" cy="${y((DIET_LOW + DIET_HIGH) / 2).toFixed(1)}" r="4" fill="none" stroke="#cdb7c1" stroke-width="1.3" stroke-dasharray="2 2"/>`;
    const today = d.k === todayKey;
    s += `<text x="${cx}" y="${H - 3}" text-anchor="middle" font-size="10" font-weight="${today ? 900 : 600}" fill="${today ? "#e8668f" : "#a07080"}">${today ? "今日" : WD[parseKey(d.k).getDay()]}</text>`;
  });
  // どこが何かは、グラフの下に（点とかさならないように）
  return s + `</svg><div class="hd-legend"><span class="low"><i></i>上：ゆるやか（食べ多め）</span><span class="good"><i></i>ちょうどいい</span><span class="over"><i></i>下：赤字が大きすぎ（食べ足りない）</span><span class="stop"><i></i>こい赤：食べなさすぎ（使うカロリーの25%をこえた）</span><span class="plus"><i></i>オレンジ：プラスの日（あと少し動けばプラマイゼロ）</span></div>`;
}
function dietWeekHtml() {
  const w = dietWeek();
  if (!w.n) return "";
  return `<div class="hd-week"><div class="hd-week-t"><b>この1週間の赤字</b><small>点が緑の帯に入ればOK</small></div>${dietChartHtml(w)}</div>
    <div class="hd-sums"><div><small>ちょうどいい日</small><b>${w.good}/${w.n}日</b></div><div><small>1週間の赤字</small><b>${w.total < 0 ? "−" : ""}${fmt(Math.abs(w.total))}</b></div><div><small>脂肪にすると</small><b>約${fmt(w.fat)}g</b></div></div>`;
}
// 体重とくらべる：直近28日（食事を入れた最初の日から）の「赤字から計算した体重の変化」と「じっさいの体重の変化」
const DIET_CHECK_DAYS = 28;
function dietWeightCheck() {
  const keys = dietDaysBack(DIET_CHECK_DAYS).filter((k) => dietEntry(k));
  if (keys.length < DIET_PACE_MIN) return null;
  const start = keys[0], today = dateKey();
  const span = Math.round((parseKey(today) - parseKey(start)) / 86400000) + 1;
  if (span < 7) return null;
  const body = honki().body.filter((r) => r.kg > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
  // はじめの体重：食事を入れた最初の日か、その前のいちばん近い記録（なければ、3日あとまでの記録）
  const near = (r) => Math.round((parseKey(r.date) - parseKey(start)) / 86400000) <= 3;
  const first = [...body].reverse().find((r) => r.date <= start) || body.find((r) => r.date > start && near(r));
  const last = body.at(-1);
  if (!first || !last || last.date <= first.date || Math.round((parseKey(last.date) - parseKey(first.date)) / 86400000) < 7) return null;
  const avg = keys.reduce((t, k) => t + dietCalc(k).deficit, 0) / keys.length;
  const calc = (avg * span) / HONKI_MONTH_KCAL; // 入れていない日も同じくらいの赤字だったとして
  return { days: span, calc, real: first.kg - last.kg };
}
function dietWeightHtml() {
  const r = dietWeightCheck();
  if (!r) return "";
  const kg = (v) => `${v > 0 ? "−" : v < 0 ? "+" : "±"}${Math.abs(v).toFixed(1)}kg`;
  return `<div class="hd-wcheck"><b>体重とくらべる <small>（直近${r.days}日）</small></b><span>赤字から計算すると <em>${kg(r.calc)}</em>・じっさいの体重 <em>${kg(r.real)}</em></span><small>${HONKI_DIET_LINES.weightNote(r.calc, r.real)}</small></div>`;
}

// ---------- 計算のしかた（今日の数字で、ひとつずつ） ----------
function dietHowHtml(c) {
  const d = diet(), n = (v) => fmt(v);
  const base = d.bmr + d.neat + c.ex;
  const lo = Math.max(DIET_MIN_EAT, c.target.lo), hi = Math.max(DIET_MIN_EAT, c.target.hi ?? c.target.lo); // 絶対ライン（mustEat）より下にはしない
  const head = `<button type="button" class="hd-how-btn" id="hd-how">📐 計算のしかた ${dietUi.how ? "︿" : "›"}</button>`;
  if (!dietUi.how) return head;
  return head + `<div class="hd-how">
    <p class="hd-how-t">① 1日に使うカロリー</p>
    <table class="hd-how-tb">
      <tr><td>基礎代謝</td><td>${n(d.bmr)}</td><td>何もしなくても使う分（InBody の数字）</td></tr>
      <tr><td>生活活動</td><td>${n(d.neat)}</td><td>家事・通勤など、運動以外で動く分</td></tr>
      <tr><td>今日の運動</td><td>${n(c.ex)}</td><td>記録した運動（Apple Watch の数字があればそれ）</td></tr>
      <tr><td>食事で使う分</td><td>${c.eat != null ? n(c.eat * DIET_TEF) : "食べた量×10%"}</td><td>食べたものを消化するのに使う分（食べた量の10%）</td></tr>
      <tr class="sum"><td>合計</td><td>${c.eat != null ? n(c.use) : `${n(base)}＋食べた量×10%`}</td><td></td></tr>
    </table>
    <p class="hd-how-t">② 赤字</p>
    <p class="hd-how-p">赤字 ＝ 使うカロリー − 食べたカロリー${c.eat != null ? `<br>今日：${n(c.use)} − ${n(c.eat)} ＝ <b>${n(c.deficit)}kcal</b>` : ""}</p>
    <p class="hd-how-t">③ どのくらいがいい？</p>
    <ul class="hd-how-ul">
      <li><b>赤字 240〜500kcal</b> が「ちょうどいい」。むりなく脂肪がへるペース</li>
      <li>0〜240は「ゆるやか」、500をこえると食べ足りなくて、筋肉や体調に負担がかかりやすい</li>
      <li>赤字がマイナス（食べた分が使った分より多い）の日は「<b>プラスの日</b>」。あと何kcal動けばプラマイゼロになるかを出すよ${c.deficit != null && c.deficit < 0 ? `（今日はあと <b>${n(-c.deficit)}kcal</b>）` : ""}</li>
      <li>運動がまだ少ない日（運動 ${DIET_FEW_EX}kcal 未満）は、<b>赤字240</b> を目安に</li>
      <li>どんな日も、食べるのは <b>${DIET_MIN_EAT}kcal 以上</b>（最低ライン）</li>
      <li><b>絶対ライン</b>：赤字が<b>その日に使うカロリーの25%</b>をこえたら「食べなさすぎ」。今日は <b>${n(c.mustEat)}kcal</b> より少ないとこえるよ<br><small>（25%が500より小さい日は、そこまでが「ちょうどいい」）</small></li>
    </ul>
    <p class="hd-how-t">④ 今日の食べる目安の出し方</p>
    <p class="hd-how-p">食べる量 ＝（基礎代謝＋生活活動＋運動 − ほしい赤字）÷ 0.9<br>
      <small>÷0.9 は、食べた量の10%を消化で使うぶん</small><br>
      今日：（${n(d.bmr)}＋${n(d.neat)}＋${n(c.ex)} − 500）÷0.9 ＝ ${n(dietEatFor(base, DIET_HIGH))}<br>
      　　　（${n(d.bmr)}＋${n(d.neat)}＋${n(c.ex)} − 240）÷0.9 ＝ ${n(dietEatFor(base, DIET_LOW))}<br>
      → <b>${c.few ? `約${n(lo)}kcal` : `${n(lo)}〜${n(hi)}kcal`}</b>${lo === DIET_MIN_EAT || hi === DIET_MIN_EAT ? `（${DIET_MIN_EAT}kcal より少なくならないように）` : lo === c.mustEat ? `（絶対ラインより少なくならないように）` : ""}</p>
    <p class="hd-how-t">★ 運動の分は、ぜんぶ足しているよ</p>
    <p class="hd-how-p">今日の運動のカロリーは、半分ではなく<b>ぜんぶ</b>「使うカロリー」に入れています。<br>
      <small>本気モードの運動のカロリーは、もともと「運動でふえた分だけ」（何もしなくても使う分はのぞいてある）で、Apple Watch の数字で補正もしているので、そのまま足しても多すぎにならないよ</small></p>
    <p class="hd-how-t">★ 「今月の目標（脂肪1kg分）」とのちがい</p>
    <p class="hd-how-p">今月の目標は<b>運動で燃やした分だけ</b>を数える「運動の目標」。この赤字は<b>食事もふくめた、からだ全体の出入り</b>。<br>
      体脂肪がへるかどうかは、この赤字で決まるよ。運動はどちらにも入っているけど、運動した分たくさん食べると、目標は進んでも赤字はふえないよ</p>
    <p class="hd-how-t">⑤ たんぱく質</p>
    <p class="hd-how-p">体重 ${honkiWeight()}kg × 1.2〜1.6g ＝ <b>${c.proteinLo}〜${c.proteinHi}g</b>（へらす時期も筋肉を守るため）</p>
    <p class="hd-how-t">⑥ 体重にすると</p>
    <p class="hd-how-p">脂肪1kg ＝ 約7,200kcal。赤字300kcalの日が続くと、約24日で脂肪1kg分</p>
    <p class="hd-how-note">基礎代謝・生活活動の数字は「わたしのメニュー」→「わたしのこと」で変えられるよ</p>
  </div>`;
}

// ---------- ホームの「今日の食事」 ----------
// たたんだ四角の中の、この1週間の小さな点（緑＝ちょうどいい・水色＝ゆるやか・ピンク＝大きすぎ・点線＝まだ）
function dietFoldWeek() {
  const w = dietWeek();
  return `<span class="hd-fold-week"><small>この1週間</small><span>${w.days.map((d) => `<i class="${d.c ? d.c.verdict : "none"}${d.k === dateKey() ? " today" : ""}"></i>`).join("")}</span></span>`;
}
const dietUi = { edit: null, open: false, calc: false, full: false, how: false }; // how：計算のしかたを開いているか // full：カードを大きく開いているか（ふだんは1行にたたんで、運動のボタンをすぐ押せるように） // edit：入力する日（きのうを入れるとき）／open：食べたあとに「直す」を開いたか／calc：内訳を出すか
const dietYesterday = () => { const d = parseKey(dateKey()); d.setDate(d.getDate() - 1); return dateKey(d); };
function dietHeroHtml(c) {
  if (c.eat == null) {
    const t = c.target;
    const lo = Math.max(DIET_MIN_EAT, t.lo), hi = t.hi != null ? Math.max(DIET_MIN_EAT, t.hi) : null;
    return `<div class="hd-hero before"><small>今日の食べる目安</small><b>${hi != null && hi > lo ? `${fmt(lo)}〜${fmt(hi)}` : `約${fmt(lo)}`}<i>kcal</i></b><span>${c.few ? HONKI_DIET_LINES.beforeFew : HONKI_DIET_LINES.beforeMoved}</span></div>`;
  }
  const L = HONKI_DIET_LINES;
  return `<button type="button" class="hd-hero ${c.verdict}" id="hd-calc-btn"><span class="hd-num"><small>今日の赤字</small><b>${c.deficit < 0 ? "−" : ""}${fmt(Math.abs(c.deficit))}<i>kcal</i></b></span><span class="hd-chip"><span>${L.chip[c.verdict]}</span><small>${c.verdict === "stop" ? L.stopMore(c.mustEat - c.eat, c.mustEat) : c.verdict === "plus" ? L.plusMove(-c.deficit, dietWalkMin(-c.deficit)) : L.chipSub[c.verdict]}</small></span>
    ${dietUi.calc ? `<small class="hd-calc">使う ${fmt(c.use)}（基礎代謝${fmt(diet().bmr)}＋生活${fmt(diet().neat)}＋運動${fmt(c.ex)}＋食べた量の10% ${fmt(c.eat * DIET_TEF)}）− 食べた ${fmt(c.eat)}</small>` : `<small class="hd-calc">タップで内訳</small>`}</button>`;
}
function dietMetersHtml(c) {
  const t = c.target, lo = Math.max(DIET_MIN_EAT, t.lo), hi = t.hi != null ? Math.max(DIET_MIN_EAT, t.hi) : lo;
  const emax = Math.max(hi, c.eat) * 1.15, pmax = Math.max(c.proteinHi, c.protein || 0) * 1.15;
  const bar = (v, a, b, max, ok) => `<span class="hd-bar"><i class="${ok ? "ok" : ""}" style="width:${Math.min(100, (v / max) * 100).toFixed(1)}%"></i><em style="left:${((a / max) * 100).toFixed(1)}%;width:${Math.max(1.5, ((b - a) / max) * 100).toFixed(1)}%"></em></span>`;
  const p = c.protein;
  return `<div class="hd-meters">
    <div class="hd-m"><small>食べた</small><b>${fmt(c.eat)}<i>/ 目安 ${hi > lo ? `${fmt(lo)}〜${fmt(hi)}` : fmt(lo)}</i></b>${bar(c.eat, lo, hi, emax, c.eat >= lo && c.eat <= hi * 1.02)}</div>
    <div class="hd-m"><small>たんぱく質</small><b>${p != null ? p : "—"}<i>g / ${c.proteinLo}〜${c.proteinHi}g</i></b>${bar(p || 0, c.proteinLo, c.proteinHi, pmax, p >= c.proteinLo)}</div>
  </div>`;
}
function renderDietCard() {
  let card = $("honki-diet-card");
  if (!honkiOn()) { if (card) card.hidden = true; if ($("honki-row")) $("honki-row").hidden = true; return; }
  if (!card) {
    card = document.createElement("section");
    card.id = "honki-diet-card";
    card.className = "card honki-diet";
  }
  // 本気モードのカードと2つならべる（ふだんは四角が2つ。食事を開いたときは、下に大きく）
  let row = $("honki-row");
  if (!row) { row = document.createElement("div"); row.id = "honki-row"; row.className = "honki-row"; document.querySelector("#page-home .today.card").after(row); }
  row.hidden = false;
  if ($("honki-card") && $("honki-card").parentNode !== row) row.prepend($("honki-card"));
  if (card.parentNode !== row) row.append(card);
  // 入力中は書きなおさない（打っている数字が消えないように）
  if (card.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
  const k = dateKey(), c = dietCalc(k), y = dietYesterday();
  const editK = dietUi.edit || k;
  const showForm = editK !== k || c.eat == null || dietUi.open;
  const forgot = !dietEntry(y) && editK !== y;
  card.hidden = false;
  // たたんでいるとき：1行だけ（タップで開く）
  if (!dietUi.full && !dietUi.edit) {
    const t = c.target, lo = Math.max(DIET_MIN_EAT, t.lo), hi = t.hi != null ? Math.max(DIET_MIN_EAT, t.hi) : null;
    const main = c.eat == null
      ? `<span class="hd-mini-l">食べる目安</span><b>${hi != null && hi > lo ? `${fmt(lo)}〜${fmt(hi)}` : `約${fmt(lo)}`}</b><small>kcal</small>`
      : `<span class="hd-mini-l">赤字</span><b class="${c.verdict}">${c.deficit < 0 ? "−" : ""}${fmt(Math.abs(c.deficit))}</b><small>kcal</small><span class="hd-mini ${c.verdict} hd-fold-chip">${HONKI_DIET_LINES.chip[c.verdict]}</span>`;
    card.classList.add("folded");
    card.innerHTML = `<button type="button" class="hd-fold" id="hd-open"><span class="hd-fold-top"><span class="honki-card-tag">今日の食事</span>${forgot ? `<span class="hd-dot" title="きのうがまだ">きのう未</span>` : ""}</span><span class="hd-fold-main">${main}</span>${dietFoldWeek()}<span class="hd-go">${c.eat == null ? "入れる" : "ひらく"} ›</span></button>`;
    card.querySelector("#hd-open").addEventListener("click", () => { dietUi.full = true; renderDietCard(); });
    return;
  }
  card.classList.remove("folded");
  card.innerHTML = `<div class="hd-head"><span class="honki-card-tag">本気モード</span><b>今日の食事</b>${c.eat != null && !showForm ? `<button type="button" class="hd-edit" id="hd-edit">✎ 直す</button>` : ""}<button type="button" class="hd-close" id="hd-close" aria-label="たたむ">たたむ ︿</button></div>
    ${dietHeroHtml(c)}${dietKHtml()}${c.eat != null ? dietMetersHtml(c) : ""}
    ${showForm ? `${editK !== k ? `<p class="hd-for">きのう（${Number(editK.slice(5, 7))}/${Number(editK.slice(8))}）の食事を入れるよ <button type="button" class="hd-link" id="hd-back">今日にもどる</button></p>` : ""}${dietFormHtml(editK)}` : ""}
    ${forgot ? `<button type="button" class="hd-forgot" id="hd-forgot">💡 ${HONKI_DIET_LINES.forgot}</button>` : ""}
    ${dietWeekHtml()}${dietPaceHtml()}${dietWeightHtml()}${dietHowHtml(c)}`;
  const form = card.querySelector(".hd-form");
  if (form) bindDietForm(form, () => { dietUi.edit = null; dietUi.open = false; dietUi.full = true; document.activeElement && document.activeElement.blur(); renderAll(); });
  const on = (id, fn) => { const el = card.querySelector("#" + id); if (el) el.addEventListener("click", fn); };
  on("hd-edit", () => { dietUi.open = true; renderDietCard(); });
  on("hd-close", () => { dietUi.full = false; dietUi.open = false; dietUi.edit = null; dietUi.calc = false; renderDietCard(); });
  on("hd-calc-btn", () => { dietUi.calc = !dietUi.calc; renderDietCard(); });
  on("hd-forgot", () => { dietUi.edit = y; renderDietCard(); const f = card.querySelector(".hd-form input"); if (f) f.focus(); });
  on("hd-back", () => { dietUi.edit = null; renderDietCard(); });
  on("hd-how", () => { dietUi.how = !dietUi.how; renderDietCard(); });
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
    div.innerHTML = `<div class="md-diet-head"><span class="honki-card-tag">本気</span><b>食事</b>${c.eat != null ? `<span class="hd-mini ${c.verdict}">赤字 ${c.deficit < 0 ? "−" : ""}${fmt(Math.abs(c.deficit))}kcal・${HONKI_DIET_LINES.chip[c.verdict]}</span>` : `<small>まだ入れていないよ</small>`}</div>
      ${c.protein != null ? `<small class="md-diet-pro">たんぱく質 ${c.protein}g（目安 ${c.proteinLo}〜${c.proteinHi}g）</small>` : ""}${dietFormHtml(k, "small")}`;
    (box.querySelector(".md-honki-day") || box.querySelector("h3")).after(div);
    bindDietForm(div.querySelector(".hd-form"), () => { document.activeElement && document.activeElement.blur(); drawMonthDay(); renderDietCard(); });
  };
}
