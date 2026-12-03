// =========================================================
// スイーツ貯金（貯金のページの「スイーツ貯金」。ページを開くと、はじめはこっち）
// ・おやつを買いたくなったら開く（がまんできたら、そのおやつ代はまるごと自分のもの） → おやつを選ぶ → 「がまんする」「食べる」
// ・がまんしたら、そのおやつの値段分を仮想の貯金に（本物のお金は動かさない）。「ちょりん」＋Kがほめる
// ・食べても責めない。Kが「おいしく食べてね」
// ・ごほうびの目標（「あと○○円で美容院」）。達成したらお祝い
// ・本気モードのときだけカロリーも：がまん＝その分を「今月あと何kcal」からひく／食べた＝足す
//   （記録したときに本気モードだったものだけ。記録に hk: true）
// 保存：data.sweets = { items: [{ id, icon, name, yen, kcal }], log: [{ id, date, ts, kind: "skip"|"eat", name, icon, yen, kcal, hk? }],
//                      goal: { name, yen, base, ts, doneAt? } | null, done: [{ name, yen, date }] }
//   goal.base：目標を決めたときの合計。目標までは「合計 − base」で数える
// 貯金箱（今までの貯金瓶）の機能・データはそのまま
// =========================================================

const SWEETS_DEFAULT = [
  { icon: "🍨", name: "アイス", yen: 300, kcal: 200 },
  { icon: "🍫", name: "チョコ", yen: 200, kcal: 280 },
  { icon: "🍰", name: "ケーキ", yen: 500, kcal: 380 },
  { icon: "🍩", name: "ドーナツ", yen: 200, kcal: 250 },
];
const SWEETS_ICONS = ["🍨", "🍦", "🍫", "🍰", "🍩", "🍪", "🍮", "🧁", "🍡", "🍬", "🥐", "🍟", "🥤", "🧋", "🍿", "🍙"];
const sid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function sweets() {
  if (!data.sweets) data.sweets = { items: SWEETS_DEFAULT.map((x) => ({ id: sid(), ...x })), log: [], goal: null, done: [] };
  const s = data.sweets;
  if (!Array.isArray(s.items)) s.items = [];
  if (!Array.isArray(s.log)) s.log = [];
  if (!Array.isArray(s.done)) s.done = [];
  return s;
}
const sweetsTotal = () => sweets().log.reduce((t, e) => t + (e.kind === "skip" ? e.yen : 0), 0);
// 今の瓶に入っているコイン（がまんした記録。目標を決めたら、そこから新しい瓶）
const sweetsCoins = () => { const s = sweets(), from = s.goal ? s.goal.ts || 0 : 0; return s.log.filter((e) => e.kind === "skip" && e.ts >= from).sort((a, b) => a.ts - b.ts); };
const sweetsGoalSaved = () => (sweets().goal ? sweetsCoins().reduce((t, e) => t + e.yen, 0) : 0);
const sweetsYen = (n) => Number(n).toLocaleString("ja-JP");

const sw = { view: "sweets", pick: null, edit: false, k: null };

// ---------- 切りかえ（スイーツ貯金 / 貯金箱） ----------
function showSavingsView(view) {
  sw.view = view;
  document.querySelectorAll(".sv-switch-btn").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sv === view)));
  $("sweets-view").hidden = view !== "sweets";
  $("savings-jar-view").hidden = view !== "jar";
  $("page-savings").classList.toggle("sweets-mode", view === "sweets");
  if (view === "sweets") renderSweets();
  else if (typeof renderSavings === "function") { lastCoinCount = null; renderSavings(); }
}
document.querySelectorAll(".sv-switch-btn").forEach((b) => b.addEventListener("click", () => showSavingsView(b.dataset.sv)));
// ページを開いたときは、スイーツ貯金から
document.addEventListener("pagechange", (e) => {
  if (e.detail === "savings") { sweetsLastCoins = null; sw.pick = null; sw.edit = false; sw.k = null; showSavingsView("sweets"); }
});

// ---------- 表示 ----------
function sweetsSay(pose, text) {
  sw.k = { pose, text };
  $("sweets-k").innerHTML = nCharacterHtml(pose);
  $("sweets-bubble").textContent = text;
  const b = $("sweets-bubble");
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
}
function sweetsIdle() {
  const s = sweets();
  const today = s.log.filter((e) => e.date === dateKey() && e.kind === "skip").length;
  if (today) return ["wink", `今日は${today}回がまんできたね。えらい！`];
  if (s.goal && !s.goal.doneAt) return ["pointSide", `おやつを買いたくなったら、ここに来てね。${s.goal.name}に近づくよ`];
  return ["pointSide", "おやつを買いたくなったら、ここに来てね"];
}

function renderSweets() {
  const s = sweets();
  const honkiNow = typeof honkiOn === "function" && honkiOn();
  if (!sw.k) { const [p, t] = sweetsIdle(); sweetsSay(p, t); }
  $("sweets-total").innerHTML = `${sweetsYen(sweetsTotal())}<small>円</small>`;
  renderSweetsJar();
  // ごほうびの目標
  const g = s.goal;
  const gb = $("sweets-goal");
  if (!g) gb.innerHTML = `<span class="sweets-goal-line">＋ ごほうびの目標を決める</span><small>「あと○○円で美容院」みたいに出るよ</small>`;
  else if (g.doneAt) gb.innerHTML = `<span class="sweets-goal-line">🎉 <b>${escapeHtml(g.name)}</b> 達成！</span><small>タップして、次のごほうびを決めよう</small>`;
  else {
    const saved = sweetsGoalSaved();
    const p = Math.min(100, (saved / g.yen) * 100);
    gb.innerHTML = `<span class="sweets-goal-line">あと <b>${sweetsYen(Math.max(0, g.yen - saved))}</b>円で <b>${escapeHtml(g.name)}</b></span>
      <span class="sweets-bar"><i style="width:${p.toFixed(1)}%"></i></span>`;
  }
  // おやつのボタン
  $("sweets-edit-toggle").textContent = sw.edit ? "おわる" : "編集";
  $("sweets-pick").classList.toggle("editing", sw.edit);
  $("sweets-items").innerHTML = s.items.map((it) => `<button type="button" class="sweets-item" data-id="${it.id}">
      <span class="sweets-icon">${it.icon || "🍬"}</span><b>${escapeHtml(it.name)}</b>
      <small>${sweetsYen(it.yen)}円${honkiNow && it.kcal ? `<br>${it.kcal}kcal` : ""}</small>${sw.edit ? `<i class="sweets-pen">✎</i>` : ""}</button>`).join("")
    + `<button type="button" class="sweets-item add" id="sweets-add"><span class="sweets-icon">＋</span><b>登録する</b></button>`;
  $("sweets-items").querySelectorAll(".sweets-item[data-id]").forEach((b) => b.addEventListener("click", () => {
    const it = s.items.find((x) => x.id === b.dataset.id);
    if (!it) return;
    if (sw.edit) openSweetsItem(it); else askSweets(it);
  }));
  $("sweets-add").addEventListener("click", () => openSweetsItem(null));
  // がまんする？食べる？
  $("sweets-pick").hidden = !!sw.pick;
  $("sweets-ask").hidden = !sw.pick;
  if (sw.pick) {
    const it = sw.pick;
    $("sweets-ask-item").innerHTML = `<span class="sweets-icon big">${it.icon || "🍬"}</span><b>${escapeHtml(it.name)}</b><small>${sweetsYen(it.yen)}円${honkiNow && it.kcal ? `・${it.kcal}kcal` : ""}</small>`;
  }
  // 最近の記録
  const recent = [...s.log].sort((a, b) => b.ts - a.ts).slice(0, 10);
  $("sweets-history-card").hidden = !recent.length;
  $("sweets-history").innerHTML = recent.map((e) => `<li class="${e.kind}">
      <span class="sweets-icon">${e.icon || "🍬"}</span>
      <span class="sweets-h-main"><b>${escapeHtml(e.name)}</b><small>${shortDateLong(e.date)}・${e.kind === "skip" ? "がまんした" : "買った"}${honkiNow && e.hk && e.kcal ? `・${e.kind === "skip" ? "−" : "＋"}${e.kcal}kcal` : ""}</small></span>
      <span class="sweets-h-yen">${e.kind === "skip" ? `+${sweetsYen(e.yen)}円` : "おいしかった"}</span>
      <button type="button" class="text-btn small sweets-del" data-id="${e.id}">消す</button></li>`).join("");
  $("sweets-history").querySelectorAll(".sweets-del").forEach((b) => b.addEventListener("click", () => {
    if (!b.classList.contains("armed")) {
      b.classList.add("armed");
      b.textContent = "本当に消す";
      setTimeout(() => { if (b.isConnected) { b.classList.remove("armed"); b.textContent = "消す"; } }, 4000);
      return;
    }
    const e = s.log.find((x) => x.id === b.dataset.id);
    if (!e) return;
    s.log = s.log.filter((x) => x !== e);
    sweetsGoalCheck(false);
    saveData();
    sweetsAfterChange();
    showToast("記録を消したよ", { label: "もとに戻す", run: () => { s.log.push(e); sweetsGoalCheck(false); saveData(); sweetsAfterChange(); } });
  }));
  // かなえたごほうび
  $("sweets-done-card").hidden = !s.done.length;
  $("sweets-done").innerHTML = [...s.done].reverse().map((d) => `<li class="skip"><span class="sweets-icon">🎉</span><span class="sweets-h-main"><b>${escapeHtml(d.name)}</b><small>${shortDateLong(d.date)}</small></span><span class="sweets-h-yen">${sweetsYen(d.yen)}円</span></li>`).join("");
}
// 瓶：がまんした1回ごとにコイン1枚（貯金箱と同じ瓶・同じコイン）
let sweetsLastCoins = null;
let sweetsHoldJar = false;
function renderSweetsJar() {
  if (typeof renderCoinJar !== "function" || sweetsHoldJar) return;
  const s = sweets(), coins = sweetsCoins();
  // 目標までに入りそうな枚数：のこりの金額 ÷ 今までの1回あたり（なければ、おやつの平均）
  let planned = coins.length;
  if (s.goal && !s.goal.doneAt) {
    const per = coins.length ? sweetsGoalSaved() / coins.length : s.items.length ? s.items.reduce((t, i) => t + i.yen, 0) / s.items.length : 300;
    planned += Math.ceil(Math.max(0, s.goal.yen - sweetsGoalSaved()) / Math.max(50, per));
  }
  const last = sweetsLastCoins;
  sweetsLastCoins = coins.length;
  renderCoinJar($("sweets-jar"), coins.map((e) => ({ ...e, type: e.yen >= 500 ? "extra" : "weekly" })), { planned, store: s, last, deco: sweetsDeco(), label: "スイーツ貯金の瓶", height: SWEETS_JAR_H });
}
const SWEETS_JAR_H = 170; // 下のおやつのボタンまで見えるように、貯金箱より小さめ
// 着せ替え（貯金箱と同じ画面。記録は data.sweets.deco）
function sweetsDeco() {
  const s = sweets();
  if (!s.deco) s.deco = { charms: [] };
  return s.deco;
}
$("sweets-deco").addEventListener("click", (e) => {
  e.stopPropagation();
  if (typeof openCharmPicker !== "function") return;
  openCharmPicker({ ...sweetsDeco(), id: "sweets-jar", bottle: SAVINGS_BOTTLE_ID, layers: [], flowers: 0, savings: "sweets" });
});
$("sweets-jar").addEventListener("click", (e) => bounceCoins(e, $("sweets-jar")));
$("sweets-jar").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bounceCoins(null, $("sweets-jar")); } });

const escapeHtml = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function askSweets(it) {
  sw.pick = it;
  sweetsSay("surprise", `${it.name}、買いたくなっちゃった？`);
  renderSweets();
}
$("sweets-ask-cancel").addEventListener("click", () => { sw.pick = null; const [p, t] = sweetsIdle(); sweetsSay(p, t); renderSweets(); });

function sweetsAfterChange() {
  renderSweets();
  if (typeof renderHonkiCard === "function") renderHonkiCard();
  if ($("honki-page") && !$("honki-page").hidden && typeof renderHonkiPage === "function") renderHonkiPage();
}

function addSweetsLog(kind) {
  const it = sw.pick;
  if (!it) return;
  const s = sweets();
  const hk = typeof honkiOn === "function" && honkiOn();
  const e = { id: sid(), date: dateKey(), ts: Date.now(), kind, name: it.name, icon: it.icon, yen: it.yen, kcal: it.kcal || 0 };
  if (hk && e.kcal) e.hk = true;
  s.log.push(e);
  sw.pick = null;
  const reached = kind === "skip" && sweetsGoalCheck(true);
  saveData();
  const kc = hk && e.kcal ? (typeof honkiMonth === "function" ? honkiMonth() : null) : null;
  if (kind === "skip") {
    // 先に瓶が見えるところまで上にもどってから、コインを落とす
    const jar = $("sweets-jar");
    const r = jar.getBoundingClientRect();
    const away = r.top < 40 || r.bottom > innerHeight - 80;
    if (away) jar.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    sweetsHoldJar = true;
    renderSweets(); // おやつの選び直し画面をとじる（コインはまだ落とさない）
    sweetsHoldJar = false;
    setTimeout(() => {
      sfx("chorin");
      sweetsSay("jump", `えらい！ ${sweetsYen(e.yen)}円たまったよ${kc ? `\n${e.kcal}kcal分、今月の目標に近づいたよ（あと${Math.round(kc.left).toLocaleString()}kcal）` : ""}`);
      sweetsAfterChange();
      sweetsCoinDrop(e.yen);
    }, away ? 450 : 0);
  } else {
    sweetsSay("hands", `おいしく食べてね♪${kc ? `\n${e.kcal}kcalは、今月の目標に足しておいたよ。ゆっくり取りもどそう` : ""}`);
    sweetsAfterChange();
  }
  showToast(kind === "skip" ? `${e.name}をがまん！ +${sweetsYen(e.yen)}円` : `${e.name}、おいしく食べてね`, {
    label: "取り消す",
    run: () => { s.log = s.log.filter((x) => x !== e); sweetsGoalCheck(false); saveData(); sw.k = null; sweetsAfterChange(); showToast("取り消したよ"); },
  });
  if (reached) setTimeout(sweetsCelebrate, 1600);
}
$("sweets-skip").addEventListener("click", () => addSweetsLog("skip"));
$("sweets-eat").addEventListener("click", () => addSweetsLog("eat"));

// 目標を達成したか（取り消し・消したときは、達成も取り消す）
function sweetsGoalCheck(fromSkip) {
  const s = sweets(), g = s.goal;
  if (!g) return false;
  const ok = sweetsGoalSaved() >= g.yen;
  if (ok && !g.doneAt && fromSkip) {
    g.doneAt = dateKey();
    s.done.push({ name: g.name, yen: g.yen, date: g.doneAt });
    return true;
  }
  if (!ok && g.doneAt) {
    const i = s.done.findIndex((d) => d.name === g.name && d.yen === g.yen && d.date === g.doneAt);
    if (i >= 0) s.done.splice(i, 1);
    delete g.doneAt;
  }
  return false;
}

// がまんしたとき：コインが落ちて、合計がふえる
function sweetsCoinDrop(amount) {
  const d = $("sweets-drop");
  d.textContent = `+${sweetsYen(amount)}`;
  d.classList.remove("go");
  void d.offsetWidth;
  d.classList.add("go");
  const t = $("sweets-total");
  t.classList.remove("bump");
  void t.offsetWidth;
  t.classList.add("bump");
}

function sweetsCelebrate() {
  const g = sweets().goal;
  if (!g) return;
  $("sweets-yay-n").innerHTML = nCharacterHtml("jump");
  $("sweets-yay-text").textContent = `がまんして貯めた ${sweetsYen(g.yen)}円で、「${g.name}」！ ほんとうにおめでとう。楽しんできてね`;
  const c = $("sweets-confetti");
  const colors = ["#f6a5c1", "#ffd36e", "#b9a3e3", "#8ed8b8", "#9cc8f2", "#ff8fa8"];
  c.innerHTML = Array.from({ length: 40 }, (_, i) =>
    `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${colors[i % colors.length]};animation-delay:${(Math.random() * 0.8).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.4).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg"></i>`).join("");
  $("sweets-yay").hidden = false;
  sfx("fanfareBig");
}
$("sweets-yay-ok").addEventListener("click", () => { $("sweets-yay").hidden = true; renderSweets(); });

// ---------- おやつの登録・編集 ----------
let sweetsEditing = null, sweetsIcon = "🍨";
function paintSweetsIcons() {
  $("sweets-icons").innerHTML = SWEETS_ICONS.map((ic) => `<button type="button" data-ic="${ic}" aria-pressed="${ic === sweetsIcon}">${ic}</button>`).join("");
  $("sweets-icons").querySelectorAll("[data-ic]").forEach((b) => b.addEventListener("click", () => { sweetsIcon = b.dataset.ic; paintSweetsIcons(); }));
}
function openSweetsItem(it) {
  sweetsEditing = it;
  sweetsIcon = it ? it.icon || "🍬" : "🍨";
  $("sweets-item-title").textContent = it ? "おやつを直す" : "おやつを登録";
  $("sweets-name").value = it ? it.name : "";
  $("sweets-yen").value = it ? it.yen : "";
  $("sweets-kcal").value = it && it.kcal ? it.kcal : "";
  $("sweets-kcal-row").hidden = !(typeof honkiOn === "function" && honkiOn()); // カロリーは本気モードのときだけ
  const del = $("sweets-item-del");
  del.hidden = !it;
  del.classList.remove("armed");
  del.textContent = "このおやつを消す";
  paintSweetsIcons();
  $("sweets-item-modal").hidden = false;
}
$("sweets-item-cancel").addEventListener("click", () => ($("sweets-item-modal").hidden = true));
$("sweets-item-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("sweets-name").value.trim().slice(0, 10);
  const yenV = Math.round(Number($("sweets-yen").value));
  const kcalRaw = $("sweets-kcal").value;
  if (!name) return showToast("名前を入れてね");
  if (!(yenV > 0)) return showToast("金額を入れてね");
  const s = sweets();
  const it = sweetsEditing || { id: sid() };
  it.icon = sweetsIcon;
  it.name = name;
  it.yen = yenV;
  if (!$("sweets-kcal-row").hidden) { const k = Math.round(Number(kcalRaw)); if (k > 0) it.kcal = k; else delete it.kcal; }
  if (!sweetsEditing) s.items.push(it);
  saveData();
  $("sweets-item-modal").hidden = true;
  renderSweets();
  showToast(sweetsEditing ? "直したよ" : `${name}を登録したよ`);
});
// 消すのは2回タップ（今までの記録は消えない）
$("sweets-item-del").addEventListener("click", () => {
  const del = $("sweets-item-del");
  if (!del.classList.contains("armed")) { del.classList.add("armed"); del.textContent = "本当に消す"; return; }
  const s = sweets();
  const it = sweetsEditing;
  const idx = s.items.indexOf(it);
  s.items = s.items.filter((x) => x !== it);
  saveData();
  $("sweets-item-modal").hidden = true;
  renderSweets();
  showToast(`${it.name}を消したよ`, { label: "もとに戻す", run: () => { s.items.splice(Math.max(0, idx), 0, it); saveData(); renderSweets(); } });
});
$("sweets-edit-toggle").addEventListener("click", () => { sw.edit = !sw.edit; renderSweets(); });

// ---------- ごほうびの目標 ----------
$("sweets-goal").addEventListener("click", () => {
  const g = sweets().goal;
  const again = !g || g.doneAt;
  $("sweets-goal-name").value = again ? "" : g.name;
  $("sweets-goal-yen").value = again ? "" : g.yen;
  $("sweets-goal-note").textContent = again
    ? "新しい瓶で、ここから貯めた分を数えるよ（今までの合計はそのまま）"
    : "金額を変えても、今まで貯めた分はそのまま数えるよ";
  $("sweets-goal-modal").hidden = false;
});
$("sweets-goal-cancel").addEventListener("click", () => ($("sweets-goal-modal").hidden = true));
$("sweets-goal-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("sweets-goal-name").value.trim().slice(0, 14);
  const yenV = Math.round(Number($("sweets-goal-yen").value));
  if (!name || !(yenV > 0)) return showToast("ごほうびと金額を入れてね");
  const s = sweets(), g = s.goal;
  if (g && !g.doneAt) { g.name = name; g.yen = yenV; }
  else { s.goal = { name, yen: yenV, base: sweetsTotal(), ts: Date.now() }; delete s.coinPlan; sweetsLastCoins = 0; } // 新しい目標は、新しい瓶から
  const reached = sweetsGoalCheck(true);
  saveData();
  $("sweets-goal-modal").hidden = true;
  sweetsSay("guts", `「${name}」めざして、いっしょにがんばろう！`);
  renderSweets();
  if (reached) setTimeout(sweetsCelebrate, 400);
});

if (!$("page-savings").hidden) showSavingsView("sweets");
else { $("page-savings").classList.add("sweets-mode"); }

// 演出がおわったら、しるしをはずす（ほかの画面から戻ったときに、また「+300」が落ちてこないように。
// 画面がかくれて、また出ると、ついたままのアニメーションは最初から動きなおしてしまう）
for (const id of ["sweets-drop", "sweets-total", "sweets-bubble"]) {
  $(id).addEventListener("animationend", (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove("go", "bump", "pop"); });
}
for (const id of ["sweets-jar", "savings-jar"]) {
  $(id).addEventListener("animationend", (e) => { if (e.target.classList.contains("coin")) e.target.classList.remove("drop"); });
}
