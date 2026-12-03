// =========================================================
// 貯金瓶
// 毎週の分は「今週の分を入れた」を週1回だけ。追加の分は何回でも。
// 入れるたびにコインが1枚、まんまるの瓶にたまっていく。
// 表示するのは「目標まであと○回」だけ（未入金・遅れなどは出さない）。
// 金額・目標・期限は設定画面で入力（記録と同じ n-app-data に保存＝バックアップにも入る）
// =========================================================

const SAVINGS_BOTTLE_ID = "dome"; // 貯金瓶に使う瓶（11/29 まんまる→ドーム形。底が広くてコインがたまって見える）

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

// コインが動ける場所（ガラスの内側の線。11/29 ユーザーが青い線で描いた形に合わせた。ドーム瓶 251×400 の絵の座標）
// 上はしの肩から、左右の内側の線、底の内側のだ円（手前のふち）まで。コインはこの外に出ない
const SAVINGS_MAX_TOP = 0.36; // たまるのは、ここ（肩のはじまり＝黄色の線）まで
const COIN_SIDE = [ // [y, 左, 右]
  [104, 73, 180], [150, 31, 217], [200, 26, 222], [300, 25, 225], [400, 25, 225],
];
function coinWalls(y, W, H) {
  const yy = (y / H) * 400;
  let i = 0;
  while (i < COIN_SIDE.length - 2 && yy > COIN_SIDE[i + 1][0]) i++;
  const [y0, l0, r0] = COIN_SIDE[i], [y1, l1, r1] = COIN_SIDE[i + 1];
  const t = Math.max(0, Math.min(1, (yy - y0) / (y1 - y0)));
  return [((l0 + (l1 - l0) * t) / 251) * W, ((r0 + (r1 - r0) * t) / 251) * W];
}
function coinFront(x, W, H) {
  const t = ((x / W) * 251 - 125) / 100;
  const f = 352 + (Math.abs(t) >= 1 ? 0 : 24 * Math.sqrt(1 - t * t));
  return (f / 400) * H;
}
// 上の形で、コインの層を切りぬく（計算が少しずれても、線の外には絶対に描かない）
function coinClipPath() {
  const pts = [];
  const P = (x, y) => pts.push(`${((x / 251) * 100).toFixed(1)}% ${((y / 400) * 100).toFixed(1)}%`);
  P(73, 98); // 上は落ちてくるコインのために、肩の線まで
  for (const [y, l] of COIN_SIDE.slice(1, 4)) P(l - 1.5, y);
  for (let x = 25; x <= 225; x += 10) P(x, coinFront((x / 251) * 251, 251, 400) + 2);
  for (const [y, , r] of COIN_SIDE.slice(1, 4).reverse()) P(r + 1.5, y);
  P(180, 98);
  return `polygon(${pts.join(",")})`;
}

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
      // 瓶の外形（行ごとの左はし・右はし）
      const edgeL = [], edgeR = [];
      for (let y = 0; y < c.height; y++) {
        let l = -1, r = -1;
        for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 140) { if (l < 0) l = x; r = x; }
        edgeL.push(l); edgeR.push(r);
      }
      const W = c.width, H = c.height;
      const innerInside = (x, y) => {
        if (y < SAVINGS_MAX_TOP * H || y > coinFront(x, W, H)) return false;
        const [l, r] = coinWalls(y, W, H);
        return x >= l && x <= r;
      };
      maskGrid = { w: W, h: H, inside, innerInside };
      resolve(maskGrid);
    };
    img.onerror = () => resolve(null);
    img.src = `big/${SAVINGS_BOTTLE_ID}-mask.webp`;
  });
}

// だ円（コイン）がまるごと、ガラスの内側に入るか（下は厚みのぶんも見る）
function coinFits(x, y, rx, ry) {
  const g = maskGrid;
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    if (!g.innerInside(x + Math.cos(t) * rx * 1.04, y + Math.sin(t) * ry * 1.04 + (Math.sin(t) > 0 ? 2 : 0))) return false;
  }
  return true;
}

const slotCache = {};
const COIN_BACK = 0.84; // 奥のコインの大きさ（手前に対して）
// コインの置き場所：寝ているコイン（細いだ円）を中心に、ななめ・正面向きを少しまぜて、底から平たく重ねる
// 1つの場所 = { x, y, ry（たて÷よこ）, rot（かたむき）, kind: "flat"｜"tilt"｜"face" }
const coinRnd = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
function coinSlots(r) {
  if (slotCache[r]) return slotCache[r];
  const g = maskGrid;
  const fits = coinFits;
  const slots = [];
  let row = 0;
  for (let y = g.h - r * 0.7; y > r; y -= r * 0.62, row++) {
    const rs = [];
    for (let x = r + (row % 2 ? r * 0.75 : 0) + (coinRnd(row, 2) - 0.5) * r * 0.6; x < g.w - r; x += r * (1.45 + coinRnd(x, row) * 0.25)) {
      const k = coinRnd(x * 0.7, row * 1.3);
      const kind = k < 0.62 ? "flat" : k < 0.9 ? "tilt" : "face";
      const ry = kind === "flat" ? 0.36 + coinRnd(row, x) * 0.12 : kind === "tilt" ? 0.58 + coinRnd(x, 9) * 0.2 : 0.95;
      const rot = kind === "flat" ? (coinRnd(x, row) - 0.5) * 14 : (coinRnd(row, x) - 0.5) * 50;
      const px = x + (coinRnd(row + 3, x) - 0.5) * r * 0.4;
      const py = y + (coinRnd(x, row + 5) - 0.5) * r * 0.25;
      if (fits(px, py, r, r * ry)) rs.push({ x: px, y: py, ry, rot, kind });
    }
    // まん中から外へ向かって積む
    rs.sort((a, b) => Math.abs(a.x - g.w / 2) - Math.abs(b.x - g.w / 2));
    // 手前と奥：1枚おきに「奥」にして、少し上（奥）にずらし、少し小さくする（入るときだけ）
    [...rs].sort((a, b) => a.x - b.x).forEach((o, j) => { // 左から順に1枚おき（左右にかたよらない）
      if ((j + row) % 2 !== 1) return;
      const by = o.y - r * 0.32;
      if (fits(o.x, by, r * COIN_BACK, r * COIN_BACK * o.ry)) { o.y = by; o.back = true; }
    });
    slots.push(...rs);
  }
  slotCache[r] = slots;
  return slots;
}

// 目標の回数ぶんのコインがちょうど瓶に入るくらいの大きさを選ぶ
function pickCoinRadius(needed) {
  for (let r = 22; r >= 7; r--) { // 大きすぎると動けるすきまがないので、少し小さめまで
    if (coinSlots(r).length >= needed) return r;
  }
  return 7;
}

function coinHtml(dep, slot, r, g, isNew) {
  const left = (slot.x / g.w) * 100;
  const top = (slot.y / g.h) * 100;
  const size = ((r * 2 * (slot.back ? COIN_BACK : 1)) / g.w) * 100;
  const th = slot.kind === "face" ? 0 : Math.round(2 + (1 - slot.ry) * 3); // 側面の厚み（寝ているほど見える）
  // ところどころ（5枚に1枚くらい）のコインが、時間をずらしてキラッと光る
  const k = coinRnd(slot.x * 0.13, slot.y * 0.17);
  const glint = k < 0.2 ? ` glint" data-g="1` : "";
  const gl = glint ? `;--gd:${(k * 18).toFixed(2)}s;--gt:${(3.2 + k * 6).toFixed(2)}s` : "";
  return `<span class="coin ${slot.kind}${slot.back ? " back" : ""}${dep.type === "extra" ? " special" : ""}${isNew ? " drop" : ""}${glint}"
    style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${size.toFixed(2)}%;aspect-ratio:${(1 / slot.ry).toFixed(3)};--tilt:${slot.rot.toFixed(1)}deg;--th:${th}px${gl}"></span>`;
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
  const s = savings();
  const deps = [...s.deposits].sort((a, b) => a.ts - b.ts);
  const planned = deps.length + (savingsReady() ? timesLeft() : 0);
  await renderCoinJar($("savings-jar"), deps, { planned, store: s, last: lastCoinCount, deco: savingsDeco(), label: "貯金瓶", height: SAVINGS_JAR_H });
  lastCoinCount = deps.length;
}
// コインの瓶を描く（貯金箱とスイーツ貯金で同じしくみ）
// deps：コイン1枚ずつ（古い順）。planned：目標までに入る予定の枚数（コインの大きさを決める）
// store.coinPlan に「いちど決めた枚数」を覚えておく。last：前に描いた枚数（それより後のコインは落ちてくる）
const SAVINGS_JAR_H = 240; // 貯金箱の瓶の高さ（12/3 270→240 少しコンパクトに）
async function renderCoinJar(el, deps, { planned = 0, store, last = null, deco = null, label = "貯金瓶", height = SAVINGS_JAR_H }) {
  // 瓶とチャームのしくみ（js/bigbottles.js・js/shelf.js）を読みこんでから描く
  if (typeof bigBottleById !== "function" || typeof charmsHtml !== "function") return new Promise((r) => setTimeout(() => r(renderCoinJar(el, deps, { planned, store, last, deco, label, height })), 0));
  // 瓶の絵は、大瓶の「まんまる」（チャームとリボンをつけられる形）
  const bottle = bigBottleById(SAVINGS_BOTTLE_ID);
  const g = await loadMaskGrid();
  let coins = "";
  if (g) {
    // コインの大きさは、いちど小さくしたら大きくもどさない（目標に近づいたときに、急に大きくならないように）
    const need = Math.max(planned, deps.length, 8, store.coinPlan || 0);
    if (need !== store.coinPlan) { store.coinPlan = need; saveData(); }
    const r = pickCoinRadius(need);
    const slots = coinSlots(r);
    deps.forEach((d, i) => {
      if (i < slots.length) coins += coinHtml(d, slots[i], r, g, last !== null && i >= last);
    });
  }
  const mask = `url(big/${bottle.id}-mask.webp)`;
  // 幅もピクセルで指定しておく（iPhone の Safari で幅が0になって瓶が見えなくなるのを防ぐ）
  const jarWidth = ((height * bottle.w) / bottle.h).toFixed(1);
  // チャームとリボン（大瓶と同じしくみ）
  const ch = deco && typeof charmsHtml === "function" ? charmsHtml(bottle, charmsOf(deco), ribbonOf(deco), hangsOf(deco), chainAtOf(deco)) : { html: "", hasTop: false };
  el.innerHTML = `<div class="bottle big-bottle savings-bottle" style="aspect-ratio:${bottle.w}/${bottle.h};width:${jarWidth}px;height:${height}px${ch.baseDrop > 0 ? `;margin-bottom:${((height * ch.baseDrop) / 100 + 4).toFixed(0)}px` : ""}" role="img" aria-label="${label}（コイン${deps.length}枚）">
    <img class="glass" src="big/${bottle.id}.webp" alt="" width="${bottle.w}" height="${bottle.h}"${ch.hasTop ? ` style="clip-path:inset(${ch.topClip ?? bottle.cap}% 0 0 0)"` : ""}>
    <div class="liquid coin-layer" style="-webkit-mask-image:${mask};mask-image:${mask};clip-path:${coinClipPath()}">${coins}</div>
    <img class="glass glass-front" src="big/${bottle.id}.webp" alt="" width="${bottle.w}" height="${bottle.h}"${ch.hasTop ? ` style="clip-path:inset(${ch.topClip ?? bottle.cap}% 0 0 0)"` : ""}>
    ${ch.html}
  </div>`;
}

// ---------- 瓶をタップすると、コインがポンポン跳ねる ----------

const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

let tiltSide = 1; // キーボードで動かすときは、左右こうごに傾ける
function bounceCoins(e, jar = $("savings-jar")) {
  const bottle = jar.querySelector(".bottle");
  if (!bottle || reduceMotion()) return;

  // タップした側へ瓶を傾ける（右をタップ→右へ）。瓶の底を軸にして、ゆっくり傾けて、もどすときに少しだけ反対へゆれる
  const box = bottle.getBoundingClientRect();
  let dir;
  if (e && typeof e.clientX === "number" && e.clientX > 0) dir = e.clientX >= box.left + box.width / 2 ? 1 : -1;
  else dir = tiltSide = -tiltSide;
  const deg = 14 * dir;
  const dur = 1300;
  bottle.animate(
    [
      { transform: "rotate(0deg)", easing: "cubic-bezier(.3,.1,.3,1)" },
      { transform: `rotate(${deg}deg)`, offset: 0.3 },
      { transform: `rotate(${deg}deg)`, offset: 0.5, easing: "cubic-bezier(.4,0,.3,1)" },
      { transform: `rotate(${(-deg * 0.18).toFixed(1)}deg)`, offset: 0.78, easing: "ease-in-out" },
      { transform: `rotate(${(deg * 0.05).toFixed(1)}deg)`, offset: 0.9 },
      { transform: "rotate(0deg)" },
    ],
    { duration: dur }
  );

  // 中のコインは、低くなった側へ「ざざーっ」と流れる。同じ段のコインは、低い側の壁から順につめて並ぶ
  // （壁ぎわのコインはすぐ止まり、遠いコインほど長く流れる）。上に積もったコインほど先に動きだす
  const coins = [...jar.querySelectorAll(".liquid .coin")];
  const g = maskGrid;
  if (!coins.length || !g) return;
  const scale = (box.width || 180) / g.w; // 絵の1ピクセル → 画面のピクセル
  const info = coins.map((c) => {
    const w = ((parseFloat(c.style.width) || 10) / 100) * g.w;
    const ar = parseFloat(c.style.aspectRatio) || 2;
    return { c, x: ((parseFloat(c.style.left) || 50) / 100) * g.w, y: ((parseFloat(c.style.top) || 50) / 100) * g.h, rx: w / 2, ry: w / 2 / ar };
  });
  const rx = info[0].rx;
  const floor = Math.max(...info.map((o) => o.y));
  // 段ごとに分けて、低い側の壁に近い順に並べる
  const rows = {};
  // 奥のコインは少し上にずらしてあるので、もとの段にもどして数える（同じ段の手前のコインと、重ならずに並ぶ）
  info.forEach((o) => { o.back = o.c.classList.contains("back"); });
  info.forEach((o) => (rows[Math.round((floor - (o.back ? o.y + rx * 0.32 : o.y)) / (rx * 0.62))] ||= []).push(o));
  Object.entries(rows).forEach(([rowNo, list]) => {
    list.sort((a, b) => (b.x - a.x) * dir);
    // この段の道すじ：横へ進みながら、底のだ円にそって少し奥（上）へ上がっていける（まるい床をすべる）
    const o0 = list.find((o) => !o.back) || list[0];
    const path = [[o0.x, 0]];
    for (let step = 1, dy = 0; step < g.w; step++) {
      const nx = o0.x + dir * step;
      while (dy < rx * 1.2 && !coinFits(nx, o0.y - dy, o0.rx, o0.ry)) dy += 0.5;
      if (!coinFits(nx, o0.y - dy, o0.rx, o0.ry)) break;
      path.push([nx, dy]);
    }
    const lift = (x) => { let best = 0; for (const [px, dy] of path) if ((px - x) * dir <= 0) best = dy; return best; };
    const wallX = path[path.length - 1][0];
    list.forEach((o, k) => {
      const target = wallX - dir * k * rx * 1.5;
      o.slide = Math.max(0, (target - o.x) * dir) * dir;
      o.rise = o.slide ? lift(o.x + o.slide) - lift(o.x) : 0;
      o.up = Math.min(1, +rowNo / 3);
    });
  });
  info.forEach((o) => {
    const slide = o.slide * scale;
    const rise = -(o.rise || 0) * scale; // 床のカーブにそって、奥へ上がるぶん
    const dist = Math.abs(slide) / ((box.width || 180) * 0.5);          // 流れる長さ（0〜1くらい）
    const start = 0.1 + (1 - o.up) * 0.05 + Math.random() * 0.04;      // 上のコインから先に
    const arrive = Math.min(0.46, start + 0.16 + dist * 0.18);         // 遠いコインほど、着くのが少しおそい
    const spin = -deg * (0.3 + o.up * 0.35) + dir * Math.random() * 8; // 傾いた瓶の中で、水平に近づく
    const hop = -o.ry * scale * (0.3 + Math.random() * 0.4);           // 流れながら、少しはねる
    const bump = dir * o.rx * scale * 0.12;                             // 壁や前のコインにぶつかって、少しもどる
    o.c.animate(
      [
        { transform: "translate(0, 0) rotate(0deg)", offset: 0 },
        { transform: "translate(0, 0) rotate(0deg)", offset: start, easing: "cubic-bezier(.45,0,.75,.6)" },
        { transform: `translate(${(slide * 0.55).toFixed(1)}px, ${(rise * 0.4 + hop).toFixed(1)}px) rotate(${(spin * 0.6).toFixed(0)}deg)`, offset: (start + arrive) / 2, easing: "cubic-bezier(.2,.5,.4,1)" },
        { transform: `translate(${slide.toFixed(1)}px, ${rise.toFixed(1)}px) rotate(${spin.toFixed(0)}deg)`, offset: arrive },
        { transform: `translate(${(slide - (slide ? bump : 0)).toFixed(1)}px, ${(rise * 0.9).toFixed(1)}px) rotate(${(spin * 0.9).toFixed(0)}deg)`, offset: Math.min(0.55, arrive + 0.05), easing: "cubic-bezier(.45,0,.75,.6)" },
        { transform: `translate(${(slide * 0.5).toFixed(1)}px, ${(rise * 0.4 + hop * 0.6).toFixed(1)}px) rotate(${(spin * 0.4).toFixed(0)}deg)`, offset: 0.7, easing: "cubic-bezier(.2,.5,.4,1)" },
        { transform: `translate(${(-slide * 0.08).toFixed(1)}px, 0px) rotate(${(-spin * 0.1).toFixed(0)}deg)`, offset: 0.86, easing: "ease-in-out" },
        { transform: "translate(0, 0) rotate(0deg)", offset: 1 },
      ],
      { duration: dur }
    );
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
        <div class="liquid coin-layer" style="-webkit-mask-image:${mask};mask-image:${mask};clip-path:${coinClipPath()}">${coins}</div>
        <img class="glass glass-front" src="big/${bottle.id}.webp" alt="">${ch.html}</div></div>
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
  // いちばん新しい達成した瓶だけ、「いまの瓶にもどす」ができる（まちがえて新しい瓶にしたとき用）
  const done = savings().done || [];
  const latest = done[done.length - 1] === j;
  const busy = savings().deposits.length > 0;
  const rb = $("donejar-restore");
  rb.hidden = !latest;
  rb.disabled = busy;
  rb.classList.remove("armed");
  rb.textContent = "いまの瓶にもどす";
  $("donejar-note").hidden = !(latest && busy);
  $("donejar-note").textContent = "新しい瓶にもう入れた記録があるので、もどせないよ（新しい瓶の記録を取り消すと、もどせるよ）";
  donejarOpen = j;
  $("donejar-modal").hidden = false;
}
let donejarOpen = null;
$("donejar-restore").addEventListener("click", () => {
  const btn = $("donejar-restore");
  const s = savings();
  const j = donejarOpen;
  if (!j || s.deposits.length) return;
  if (!btn.classList.contains("armed")) {
    btn.classList.add("armed");
    btn.textContent = "もう一度押すと、もどすよ";
    setTimeout(() => { btn.classList.remove("armed"); btn.textContent = "いまの瓶にもどす"; }, 4000);
    return;
  }
  s.done = (s.done || []).filter((x) => x !== j);
  s.deposits = j.deposits;
  s.goal = j.goal;
  s.weekly = j.weekly;
  s.deadline = j.deadline;
  s.coinPlan = j.coinPlan || 0;
  if (j.deco) s.deco = j.deco;
  lastCoinCount = null;
  saveData();
  $("donejar-modal").hidden = true;
  renderSavings();
  window.scrollTo({ top: 0 });
  showToast("いまの瓶にもどしたよ");
});
$("donejar-close").addEventListener("click", () => ($("donejar-modal").hidden = true));
// 「新しい瓶ではじめる」：今の瓶をそのまま「達成した瓶」にしまって、からっぽの瓶で次の目標へ
$("savings-new").addEventListener("click", () => {
  // 1回押すだけで新しい瓶に（まちがえても、達成した瓶から「いまの瓶にもどす」ができる）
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
  showToast("新しい瓶になったよ！次の目標を決めよう", { label: "もとに戻す", run: () => { const d = savings().done || []; if (d.length && !savings().deposits.length) { donejarOpen = d[d.length - 1]; const b = $("donejar-restore"); b.classList.add("armed"); b.click(); } } });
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
