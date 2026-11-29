// =========================================================
// 貯金瓶
// 毎週の分は「今週の分を入れた」を週1回だけ。追加の分は何回でも。
// 入れるたびにコインが1枚、まんまるの瓶にたまっていく。
// 表示するのは「目標まであと○回」だけ（未入金・遅れなどは出さない）。
// 金額・目標・期限は設定画面で入力（記録と同じ n-app-data に保存＝バックアップにも入る）
// =========================================================

const SAVINGS_BOTTLE_ID = "round"; // 貯金瓶に使う瓶

function savings() {
  if (!data.savings) data.savings = { weekly: null, goal: null, deadline: null, deposits: [] };
  if (!Array.isArray(data.savings.deposits)) data.savings.deposits = [];
  return data.savings;
}
const savingsReady = () => savings().weekly > 0 && savings().goal > 0;
const savedTotal = () => savings().deposits.reduce((t, d) => t + d.amount, 0);
const thisWeeksDeposit = () =>
  savings().deposits.find((d) => d.type === "weekly" && d.week === weekStartKey(dateKey())) || null;

// 目標まであと何回（残りの金額 ÷ 毎週の金額、切り上げ）
function timesLeft() {
  const s = savings();
  const rest = Math.max(0, s.goal - savedTotal());
  return Math.ceil(rest / s.weekly);
}

const yen = (n) => `${Number(n).toLocaleString("ja-JP")}円`;

// ---------- コインの置き場所（瓶の形の中に、下から順に） ----------

let maskGrid = null; // { w, h, inside(x, y) }
function loadMaskGrid() {
  if (maskGrid) return Promise.resolve(maskGrid);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      const inside = (x, y) => {
        const xi = Math.round(x), yi = Math.round(y);
        if (xi < 0 || yi < 0 || xi >= c.width || yi >= c.height) return false;
        return px[(yi * c.width + xi) * 4 + 3] > 140;
      };
      maskGrid = { w: c.width, h: c.height, inside };
      resolve(maskGrid);
    };
    img.onerror = () => resolve(null);
    img.src = `big/${SAVINGS_BOTTLE_ID}-mask.webp`;
  });
}

const slotCache = {};
function coinSlots(r) {
  if (slotCache[r]) return slotCache[r];
  const g = maskGrid;
  const fits = (x, y) => {
    if (!g.inside(x, y)) return false;
    for (let a = 0; a < 12; a++) {
      const t = (a / 12) * Math.PI * 2;
      if (!g.inside(x + Math.cos(t) * r * 1.14, y + Math.sin(t) * r * 1.14)) return false; // 瓶のふちから少し内側に
    }
    return true;
  };
  const slots = [];
  // 少し重なるくらいにつめて、段ごとに横位置をずらす（横一列にそろいすぎないように）
  const rowH = r * 1.62;
  const rnd = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  let row = 0;
  for (let y = g.h - r - 2; y > r; y -= rowH, row++) {
    const rowSlots = [];
    const shift = (row % 2 ? r * 0.95 : 0) + (rnd(row, 1) - 0.5) * r * 0.5;
    for (let x = r + shift; x < g.w - r; x += r * (1.82 + rnd(x, row) * 0.16)) {
      // ばらつき：横に±0.2、たてに±0.18（コインの半径に対して）
      const jx = (rnd(row + 1, x) - 0.5) * r * 0.45;
      const jy = (rnd(x, row + 3) - 0.5) * r * 0.5;
      // 底の曲面に沿わせる：入らない場所は、少しだけ上にずらしてもう一度ためす
      let px = x + jx, py = y + jy;
      if (!fits(px, py) && fits(px, py - r * 0.3)) py -= r * 0.3;
      if (fits(px, py)) rowSlots.push([px, py]);
    }
    // まん中から外へ向かって積む
    rowSlots.sort((a, b) => Math.abs(a[0] - g.w / 2) - Math.abs(b[0] - g.w / 2));
    slots.push(...rowSlots);
  }
  slotCache[r] = slots;
  return slots;
}

// 目標の回数ぶんのコインがちょうど瓶に入るくらいの大きさを選ぶ
function pickCoinRadius(needed) {
  for (let r = 22; r >= 6; r--) {
    if (coinSlots(r).length >= needed) return r;
  }
  return 6;
}

function coinHtml(dep, slot, r, g, isNew) {
  const left = (slot[0] / g.w) * 100;
  const top = (slot[1] / g.h) * 100;
  const size = ((r * 2) / g.w) * 100;
  const tilt = Math.round(Math.sin(slot[0] * 1.7 + slot[1]) * 25);
  // 光の当たる位置を、コインごとに少しずつ変える（同じものが並んで見えないように）
  const hx = 28 + Math.round((Math.sin(slot[0] * 0.37 + slot[1] * 0.11) + 1) * 4);
  const hy = 24 + Math.round((Math.cos(slot[1] * 0.29 + slot[0] * 0.07) + 1) * 4);
  return `<span class="coin${dep.type === "extra" ? " special" : ""}${isNew ? " drop" : ""}"
    style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${size.toFixed(2)}%;--tilt:${tilt}deg;--hx:${hx}%;--hy:${hy}%"></span>`;
}

// 貯金瓶の飾り（チャーム・リボン）。大瓶と同じ形 { charms, hang, chainAt, ribbon }
function savingsDeco() {
  const s = savings();
  if (!s.deco) s.deco = { charms: [] };
  return s.deco;
}
// 着せ替え：大瓶と同じ画面を開く
function openSavingsDeco() {
  if (typeof openCharmPicker !== "function") return;
  const d = savingsDeco();
  openCharmPicker({ ...d, id: SAVINGS_DECO_ID, bottle: SAVINGS_BOTTLE_ID, layers: [], flowers: 0, savings: true });
}
const SAVINGS_DECO_ID = "savings-jar";

let lastCoinCount = null;
async function renderSavingsJar() {
  // 瓶とチャームのしくみ（js/bigbottles.js・js/shelf.js）を読みこんでから描く
  if (typeof bigBottleById !== "function" || typeof charmsHtml !== "function") return void setTimeout(renderSavingsJar, 0);
  const s = savings();
  // 瓶の絵は、大瓶の「まんまる」（チャームとリボンをつけられる形）。大きさは今までと同じ高さ270px
  const bottle = bigBottleById(SAVINGS_BOTTLE_ID);
  const g = await loadMaskGrid();
  const deps = [...s.deposits].sort((a, b) => a.ts - b.ts);
  let coins = "";
  if (g) {
    const planned = deps.length + (savingsReady() ? timesLeft() : 0);
    // コインの大きさは、いちど小さくしたら大きくもどさない（目標に近づいたときに、急に大きくならないように）
    const need = Math.max(planned, deps.length, 8, s.coinPlan || 0);
    if (need !== s.coinPlan) { s.coinPlan = need; saveData(); }
    const r = pickCoinRadius(need);
    const slots = coinSlots(r);
    deps.forEach((d, i) => {
      if (i < slots.length) coins += coinHtml(d, slots[i], r, g, lastCoinCount !== null && i >= lastCoinCount);
    });
  }
  lastCoinCount = deps.length;
  const mask = `url(big/${bottle.id}-mask.webp)`;
  // 幅もピクセルで指定しておく（iPhone の Safari で幅が0になって瓶が見えなくなるのを防ぐ）
  const jarWidth = ((270 * bottle.w) / bottle.h).toFixed(1);
  // チャームとリボン（大瓶と同じしくみ。記録は data.savings.deco）
  const deco = savingsDeco();
  const ch = typeof charmsHtml === "function" ? charmsHtml(bottle, charmsOf(deco), ribbonOf(deco), hangsOf(deco), chainAtOf(deco)) : { html: "", hasTop: false };
  $("savings-jar").innerHTML = `<div class="bottle big-bottle savings-bottle" style="aspect-ratio:${bottle.w}/${bottle.h};width:${jarWidth}px${ch.baseDrop > 0 ? `;margin-bottom:${((270 * ch.baseDrop) / 100 + 4).toFixed(0)}px` : ""}" role="img" aria-label="貯金瓶（コイン${deps.length}枚）">
    <img class="glass" src="big/${bottle.id}.webp" alt="" width="${bottle.w}" height="${bottle.h}"${ch.hasTop ? ` style="clip-path:inset(${ch.topClip ?? bottle.cap}% 0 0 0)"` : ""}>
    <div class="liquid coin-layer" style="-webkit-mask-image:${mask};mask-image:${mask}">${coins}</div>
    ${ch.html}
  </div>`;
}

// ---------- 瓶をタップすると、コインがポンポン跳ねる ----------

const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

function bounceCoins() {
  const jar = $("savings-jar");
  const bottle = jar.querySelector(".bottle");
  if (!bottle || reduceMotion()) return;

  // 瓶がぷるんと揺れる（下を支点に）
  bottle.animate(
    [
      { transform: "scale(1, 1)" },
      { transform: "scale(1.04, 0.95)", offset: 0.22 },
      { transform: "scale(0.98, 1.03)", offset: 0.5 },
      { transform: "scale(1.01, 0.99)", offset: 0.75 },
      { transform: "scale(1, 1)" },
    ],
    { duration: 520, easing: "ease-out" }
  );

  // コインは小さく揺れて、数枚だけ軽くポンと跳ねる（やわらかく、短く）
  const coins = [...jar.querySelectorAll(".liquid .coin")];
  const hop = new Set();
  const nHop = Math.min(coins.length, Math.max(1, Math.round(coins.length * 0.15)), 5);
  while (hop.size < nHop) hop.add(Math.floor(Math.random() * coins.length));
  coins.forEach((coin, i) => {
    const size = coin.getBoundingClientRect().width || 16;
    if (hop.has(i)) {
      const h = size * (0.5 + Math.random() * 0.5);
      const turn = (Math.random() - 0.5) * 30;
      coin.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", easing: "cubic-bezier(.2,.75,.4,1)" },
          { transform: `translate(0, ${-h}px) rotate(${turn}deg)`, offset: 0.42, easing: "cubic-bezier(.6,0,.85,.45)" },
          { transform: "translate(0, 0) rotate(0deg)", offset: 0.8 },
          { transform: `translate(0, ${-size * 0.08}px)`, offset: 0.9 },
          { transform: "translate(0, 0)" },
        ],
        { duration: 560, delay: Math.random() * 120 }
      );
    } else {
      const w = (Math.random() - 0.5) * 10;
      coin.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: `translate(0, ${-size * 0.06}px) rotate(${w}deg)`, offset: 0.35 },
          { transform: `rotate(${-w * 0.5}deg)`, offset: 0.7 },
          { transform: "rotate(0deg)" },
        ],
        { duration: 420, delay: Math.random() * 80, easing: "ease-out" }
      );
    }
  });
}
$("savings-jar").addEventListener("click", bounceCoins);
$("savings-deco").addEventListener("click", (e) => {
  e.stopPropagation();
  openSavingsDeco();
});
$("savings-jar").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    bounceCoins();
  }
});

// ---------- 画面 ----------

function renderSavings() {
  const s = savings();
  const ready = savingsReady();
  $("savings-setup").hidden = ready;
  $("savings-actions").hidden = !ready;
  if (!ready) $("savings-setup-n").innerHTML = nCharacterHtml("wave");

  const left = ready ? timesLeft() : null;
  $("savings-tap-hint").hidden = reduceMotion(); // 瓶をタップするとゆれる（動きを減らす設定のときは出さない）
  const goalN = $("savings-goal-n");
  goalN.hidden = left !== 0;
  if (left === 0) goalN.innerHTML = nCharacterHtml("love");
  $("savings-total").textContent = s.deposits.length ? `いま ${yen(savedTotal())}` : "";
  $("savings-sum").textContent = s.deposits.length ? `合計 ${yen(savedTotal())}` : "";
  $("savings-done-box").hidden = !(ready && left === 0);
  $("savings-left").innerHTML = !ready
    ? ""
    : left === 0
      ? `<strong>目標達成！</strong> おめでとう〜`
      : `目標まであと <strong>${left}</strong> 回`;

  const done = thisWeeksDeposit();
  const btn = $("savings-weekly");
  btn.disabled = !!done;
  btn.textContent = done ? "今週の分は入れたよ" : "今週の分を入れた";
  $("savings-weekly-undo").hidden = !done;

  // 入れた記録（新しい順・最近の20件）
  const list = $("savings-history");
  list.replaceChildren();
  // 入れた記録：新しい5件だけ。「もっと見る」でぜんぶ
  const all = [...s.deposits].sort((a, b) => b.ts - a.ts);
  const deps = savingsShowAll ? all : all.slice(0, 5);
  const more = $("savings-more");
  more.hidden = all.length <= 5;
  more.textContent = savingsShowAll ? "とじる" : `もっと見る（ぜんぶで${all.length}件）›`;
  drawDoneJars();
  $("savings-history-card").hidden = deps.length === 0;
  for (const d of deps) {
    const li = document.createElement("li");
    li.className = "period-item";
    li.innerHTML = `<span class="coin mini${d.type === "extra" ? " special" : ""}"></span><span class="period-range"></span><span class="period-meta"></span><button class="fix-btn" type="button">取り消す</button>`;
    li.querySelector(".period-range").textContent = shortDate(d.date);
    li.querySelector(".period-meta").textContent = `${d.type === "extra" ? "追加" : "毎週の分"}　${yen(d.amount)}`;
    const del = li.querySelector(".fix-btn");
    del.addEventListener("click", () => {
      if (!del.classList.contains("armed")) {
        del.classList.add("armed");
        del.textContent = "本当に？";
        setTimeout(() => {
          del.classList.remove("armed");
          del.textContent = "取り消す";
        }, 3000);
        return;
      }
      removeDeposit(d);
    });
    list.append(li);
  }

  renderSavingsJar();
}

let savingsShowAll = false;
$("savings-more").addEventListener("click", () => {
  savingsShowAll = !savingsShowAll;
  renderSavings();
});

// ---------- 目標を達成した瓶 ----------
// data.savings.done = [{ id, date（達成した日）, goal, weekly, deadline, deposits, deco }]
async function drawDoneJars() {
  const done = savings().done || [];
  $("savings-done-card").hidden = done.length === 0;
  const box = $("done-jars");
  box.replaceChildren();
  if (!done.length || typeof bigBottleById !== "function") return;
  const bottle = bigBottleById(SAVINGS_BOTTLE_ID);
  const g = await loadMaskGrid();
  box.replaceChildren();
  for (const j of [...done].reverse()) {
    // 中身は、そのときと同じように丸いコインを積む
    let coins = "";
    if (g) {
      const deps = [...j.deposits].sort((a, b) => a.ts - b.ts);
      const r = pickCoinRadius(Math.max(deps.length, 8, j.coinPlan || 0));
      const slots = coinSlots(r);
      deps.forEach((d, i) => { if (i < slots.length) coins += coinHtml(d, slots[i], r, g, false); });
    }
    const deco = j.deco || { charms: [] };
    const ch = charmsHtml(bottle, charmsOf(deco), ribbonOf(deco), hangsOf(deco), chainAtOf(deco));
    const mask = `url(big/${bottle.id}-mask.webp)`;
    const item = document.createElement("button");
    item.type = "button";
    item.className = "done-jar";
    // 車輪（台）をつけているときは、その分だけ下をあけて、金額の文字にかぶらないように
    const drop = ch.baseDrop > 0 ? `;margin-bottom:${Math.ceil((110 * ch.baseDrop) / 100) + 2}px` : "";
    item.innerHTML = `<div class="done-jar-art"><div class="bottle big-bottle" style="aspect-ratio:${bottle.w}/${bottle.h}${drop}">
        <img class="glass" src="big/${bottle.id}.webp" alt=""${ch.hasTop ? ` style="clip-path:inset(${ch.topClip ?? bottle.cap}% 0 0 0)"` : ""}>
        <div class="liquid coin-layer" style="-webkit-mask-image:${mask};mask-image:${mask}">${coins}</div>${ch.html}</div></div>
      <b>${yen(j.deposits.reduce((t, d) => t + d.amount, 0))}</b><small>${j.date.replace(/-/g, "/").replace(/\/0/g, "/")} 達成</small>`;
    item.addEventListener("click", () => openDoneJar(j));
    box.append(item);
  }
}
function openDoneJar(j) {
  const total = j.deposits.reduce((t, d) => t + d.amount, 0);
  const first = [...j.deposits].sort((a, b) => a.ts - b.ts)[0];
  $("donejar-title").textContent = `${shortDate(j.date)}に達成した瓶`;
  $("donejar-info").innerHTML = `目標 <b>${yen(j.goal)}</b>（毎週 ${yen(j.weekly)}）<br>${first ? shortDate(first.date) : ""}〜${shortDate(j.date)}・${j.deposits.length}回・合計 <b>${yen(total)}</b>`;
  const ul = $("donejar-list");
  ul.replaceChildren();
  for (const d of [...j.deposits].sort((a, b) => b.ts - a.ts)) {
    const li = document.createElement("li");
    li.className = "period-item";
    li.innerHTML = `<span class="coin mini${d.type === "extra" ? " special" : ""}"></span><span class="period-range"></span><span class="period-meta"></span>`;
    li.querySelector(".period-range").textContent = shortDate(d.date);
    li.querySelector(".period-meta").textContent = `${d.type === "extra" ? "追加" : "毎週の分"}　${yen(d.amount)}`;
    ul.append(li);
  }
  $("donejar-modal").hidden = false;
}
$("donejar-close").addEventListener("click", () => ($("donejar-modal").hidden = true));
// 「新しい瓶ではじめる」：今の瓶をそのまま「達成した瓶」にしまって、からっぽの瓶で次の目標へ
$("savings-new").addEventListener("click", () => {
  const btn = $("savings-new");
  if (!btn.classList.contains("armed")) {
    btn.classList.add("armed");
    btn.textContent = "もう一度押すと、新しい瓶になるよ";
    setTimeout(() => { btn.classList.remove("armed"); btn.textContent = "🎉 新しい瓶ではじめる"; }, 4000);
    return;
  }
  btn.classList.remove("armed");
  btn.textContent = "🎉 新しい瓶ではじめる";
  const s = savings();
  if (!s.done) s.done = [];
  s.done.push({ id: "done-" + Date.now().toString(36), date: dateKey(), goal: s.goal, weekly: s.weekly, deadline: s.deadline, deposits: s.deposits, coinPlan: s.coinPlan, deco: JSON.parse(JSON.stringify(s.deco || { charms: [] })) });
  s.deposits = [];
  s.goal = null;
  s.weekly = null;
  s.deadline = null;
  s.coinPlan = 0;
  lastCoinCount = null;
  saveData();
  renderSavings();
  window.scrollTo({ top: 0 });
  showToast("新しい瓶になったよ！次の目標を決めよう");
});

function addDeposit(type, amount) {
  const wasLeft = timesLeft();
  const dep = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type,
    amount,
    date: dateKey(),
    week: weekStartKey(dateKey()),
    ts: Date.now(),
  };
  savings().deposits.push(dep);
  saveData();
  renderSavings();
  if (typeof checkCoinRewards === "function") checkCoinRewards(); // 貯金したらコイン
  const msg =
    wasLeft > 0 && timesLeft() === 0
      ? "目標達成！ほんとうにおめでとう！"
      : type === "extra"
        ? "キラッとコインが入ったよ！"
        : "チャリン！今週の分が入ったよ";
  showToast(msg, { label: "取り消す", run: () => removeDeposit(dep, true) });
}

function removeDeposit(dep, quiet) {
  savings().deposits = savings().deposits.filter((d) => d.id !== dep.id);
  saveData();
  lastCoinCount = null;
  renderSavings();
  if (!quiet) showToast("取り消したよ", { label: "もとに戻す", run: () => { savings().deposits.push(dep); saveData(); renderSavings(); } });
  else showToast("取り消したよ");
}

$("savings-weekly").addEventListener("click", () => {
  if (!savingsReady() || thisWeeksDeposit()) return; // 1週間に1回まで
  addDeposit("weekly", savings().weekly);
});
$("savings-weekly-undo").addEventListener("click", () => {
  const d = thisWeeksDeposit();
  if (d) removeDeposit(d);
});

// ---------- 追加で入れる ----------

$("savings-extra").addEventListener("click", () => {
  $("extra-amount").value = "";
  $("extra-error").hidden = true;
  $("extra-modal").hidden = false;
  setTimeout(() => $("extra-amount").focus(), 50);
});
$("extra-cancel").addEventListener("click", () => {
  $("extra-modal").hidden = true;
});
$("extra-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const n = Math.round(Number($("extra-amount").value));
  if (!(n >= 1)) {
    $("extra-error").textContent = "1円以上の金額を入れてね";
    $("extra-error").hidden = false;
    return;
  }
  $("extra-modal").hidden = true;
  addDeposit("extra", n);
});

// ---------- 設定 ----------

// 目標金額と目標の日から、毎週いくら入れたらいいか（100円単位で切り上げ）
// 今週の分をまだ入れていなければ今週もふくめて、目標の日までの週の数で割る
function weeklyFor(goal, deadline) {
  if (!(goal >= 1) || !deadline) return null;
  const rest = Math.max(0, goal - savedTotal());
  if (rest <= 0) return { weekly: 0, weeks: 0, rest };
  const days = Math.round((parseKey(deadline) - parseKey(dateKey())) / 86400000);
  if (days < 0) return null;
  const weeks = Math.max(1, Math.floor(days / 7) + (thisWeeksDeposit() ? 0 : 1));
  return { weekly: Math.ceil(rest / weeks / 100) * 100, weeks, rest };
}
// 目標金額か目標の日を変えたら、毎週の金額を自動で入れる（あとから自分で直してもOK）
function updateSavingsSuggest(fill) {
  const goal = Math.round(Number($("savings-goal").value));
  const deadline = $("savings-deadline").value;
  const box = $("savings-suggest");
  const r = weeklyFor(goal, deadline);
  if (!deadline) {
    box.hidden = false;
    box.textContent = "目標の日を入れると、毎週いくら入れたらいいか計算するよ";
    return;
  }
  if (!r) {
    box.hidden = false;
    box.textContent = "目標の日は、今日よりあとの日にしてね";
    return;
  }
  box.hidden = false;
  if (r.rest <= 0) {
    box.innerHTML = "もう目標に届いているよ！すごい！";
    return;
  }
  box.innerHTML = `目標の日まで <b>${r.weeks}週</b>。毎週 <b>${yen(r.weekly)}</b> 入れると届くよ`;
  if (fill) $("savings-weekly-amount").value = r.weekly;
}
$("savings-goal").addEventListener("input", () => updateSavingsSuggest(true));
$("savings-deadline").addEventListener("input", () => updateSavingsSuggest(true));
$("savings-deadline").addEventListener("change", () => updateSavingsSuggest(true));

function openSavingsSettings() {
  const s = savings();
  $("savings-weekly-amount").value = s.weekly || "";
  $("savings-goal").value = s.goal || "";
  $("savings-deadline").value = s.deadline || "";
  $("savings-deadline").min = dateKey();
  $("savings-error").hidden = true;
  updateSavingsSuggest(false);
  $("settings-modal").hidden = true;
  $("savings-modal").hidden = false;
}
$("settings-savings").addEventListener("click", openSavingsSettings);
$("savings-setup-btn").addEventListener("click", openSavingsSettings);
$("savings-cancel").addEventListener("click", () => {
  $("savings-modal").hidden = true;
});
$("savings-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const weekly = Math.round(Number($("savings-weekly-amount").value));
  const goal = Math.round(Number($("savings-goal").value));
  const err = $("savings-error");
  if (!(weekly >= 1) || !(goal >= 1)) {
    err.textContent = "金額は1円以上で入れてね";
    err.hidden = false;
    return;
  }
  const s = savings();
  s.weekly = weekly;
  s.goal = goal;
  s.deadline = $("savings-deadline").value || null;
  saveData();
  $("savings-modal").hidden = true;
  lastCoinCount = null;
  renderSavings();
  showToast("貯金瓶の設定を保存したよ");
});

// 設定画面に今の設定を表示
$("settings-btn").addEventListener("click", () => {
  const s = savings();
  $("settings-savings-sub").textContent = savingsReady()
    ? `毎週 ${yen(s.weekly)}・目標 ${yen(s.goal)}${s.deadline ? `・期限 ${shortDateLong(s.deadline)}` : ""}`
    : "毎週の金額・目標金額・期限";
});

document.addEventListener("pagechange", (e) => {
  if (e.detail === "savings") {
    lastCoinCount = null;
    renderSavings();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderSavings();
});
renderSavings();
