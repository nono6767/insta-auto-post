// =========================================================
// 大瓶のショーケース：2冊目からの「宝物庫」（12/22）
// ・ページ（9本）ごとに、テーマの色と名前がかわる
//   1冊目：はじまりの宝物庫（今までのボルドー×金）
//   2冊目：月光の宝物庫（ネイビー×シルバー・青白い光）／3冊目：エメラルドの宝物庫（深緑×シャンパン）／4冊目：星雲の宝物庫（ラベンダー×淡い金）
//   5冊目からは、2〜4冊目の色をくり返す
// ・新しい冊に入ったら1回だけ：前の冊が光って「COMPLETE」→ 扉がしまる →「タップしてひらく」→ 扉がひらいて新しい冊
//   見たかどうかは data.collectionSeen（ひらいた冊の数。はじめは1）
// =========================================================

const COLLECTION_FIRST = "はじまりの宝物庫";
const COLLECTION_ROOMS = [
  { key: "moon", name: "月光の宝物庫", icon: "☾" },
  { key: "emerald", name: "エメラルドの宝物庫", icon: "❦" },
  { key: "nebula", name: "星雲の宝物庫", icon: "✧" },
];
const collectionRoom = (page) => (page > 0 ? COLLECTION_ROOMS[(page - 1) % COLLECTION_ROOMS.length] : null);
const collectionName = (page) => (page > 0 ? collectionRoom(page).name : COLLECTION_FIRST);
const COLLECTION_ROMAN = ["", "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ", "Ⅶ", "Ⅷ", "Ⅸ", "Ⅹ", "Ⅺ", "Ⅻ"];
const collectionRoman = (n) => COLLECTION_ROMAN[n] || String(n);

// ページの色と名前をつける
function applyCollectionTheme() {
  const view = $("big-view");
  const showcase = view && view.querySelector(".showcase");
  if (!showcase) return;
  const room = collectionRoom(shelfPage || 0);
  COLLECTION_ROOMS.forEach((r) => view.classList.toggle("th-" + r.key, !!room && room.key === r.key));
  let tag = showcase.querySelector(".th-name");
  if (room) {
    if (!tag) { tag = document.createElement("p"); tag.className = "th-name"; showcase.append(tag); }
    tag.dataset.icon = room.icon;
    tag.textContent = room.name;
  } else if (tag) tag.remove();
}

let collectionBusy = false;
const collectionReduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const collectionWait = (ms) => new Promise((r) => setTimeout(r, collectionReduceMotion() ? Math.min(ms, 200) : ms));

// 新しい冊に入っていたら、演出を1回だけ（replay：設定から、いちばん新しい冊の演出をもう一度。記録は変えない）
async function checkCollectionOpen(replay = null) {
  const view = $("big-view");
  if (collectionBusy || !view || view.hidden) return;
  const pages = Math.max(1, Math.ceil(bigBottlesOldestFirst().length / SHELF_PER_PAGE));
  if (data.collectionSeen == null) data.collectionSeen = 1;
  if (replay == null && pages <= data.collectionSeen) return;
  collectionBusy = true;
  const next = replay != null ? replay : data.collectionSeen; // ひらく冊（0から数えたページ）
  const showcase = view.querySelector(".showcase");
  const room = collectionRoom(next) || COLLECTION_ROOMS[0];
  // 画面ぜんたいの舞台：暗い幕・金の粉・上と下の文字（ショーケースだけ前に出す）
  const layer = document.createElement("div");
  layer.className = "co-layer";
  const rain = Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.23) % 3).toFixed(2)}s;animation-duration:${(2.6 + (i % 5) * 0.5).toFixed(1)}s;--s:${(0.6 + (i % 4) * 0.25).toFixed(2)}"></i>`).join("");
  layer.innerHTML = `<div class="co-back"></div><div class="co-rain">${rain}</div><div class="co-head"></div><div class="co-foot"></div>`;
  document.body.append(layer);
  const head = layer.querySelector(".co-head"), foot = layer.querySelector(".co-foot");
  // ショーケースを、上の文字と下の文字・ボタンのあいだに、ちょうど収まる大きさで置く（文字の量が変わるたびに測りなおす）
  let footMax = 0, headMax = 0; // 文字の量が変わっても、ショーケースが動かないように、いちばん大きかったときの高さで場所をとる
  const fit = () => {
    footMax = Math.max(footMax, foot.offsetHeight); headMax = Math.max(headMax, head.getBoundingClientRect().bottom);
    const top = headMax + 8, bottom = foot.getBoundingClientRect().bottom - footMax - 8;
    const w = showcase.offsetWidth, h = showcase.offsetHeight;
    const k = Math.max(0.3, Math.min(0.9, (bottom - top) / h, (innerWidth - 24) / w));
    showcase.style.setProperty("--co-y", ((top + bottom) / 2) + "px");
    showcase.style.setProperty("--co-k", k.toFixed(3));
  };
  const setText = (h, f) => { head.innerHTML = h; foot.innerHTML = f; requestAnimationFrame(fit); };
  addEventListener("resize", fit);
  const waitTap = (btn, also) => new Promise((r) => { let done = false; const go = () => { if (done) return; done = true; r(); }; btn.addEventListener("click", go); if (also) also.addEventListener("click", go); });
  try {
    // ① 前の冊がコンプリート
    shelfPage = next - 1;
    drawShelf();
    showcase.style.setProperty("--co-w", showcase.offsetWidth + "px");
    showcase.style.setProperty("--co-h", showcase.offsetHeight + "px");
    document.body.classList.add("co-on");
    await collectionWait(80);
    layer.classList.add("show");
    view.classList.add("fx-complete");
    setText(`<small>COLLECTION ${collectionRoman(next)}</small><b class="co-shine">COMPLETE!</b>`, `<h2>${collectionName(next - 1)}<br>コンプリート！</h2><p>大瓶が${SHELF_PER_PAGE}本そろったよ。ここまでの毎日が、ぜんぶ宝物だね</p><button type="button" class="co-btn">次の宝物庫へ ›</button>`);
    if (typeof sfx === "function") sfx("fanfareBig");
    await waitTap(foot.querySelector(".co-btn"));
    // ② 扉がしまって、新しいショーケースが届く
    view.classList.remove("fx-complete");
    const door = document.createElement("div");
    door.className = "fx-door";
    door.innerHTML = `<i></i><i></i>`;
    showcase.append(door);
    setText(`<small>NEW SHOWCASE</small><b>Collection ${collectionRoman(next + 1)}</b>`, `<p>新しいショーケースが届いたよ<br>扉をタップしてひらこう</p>`);
    await collectionWait(60);
    door.classList.add("shut");
    if (typeof sfx === "function") sfx("shake");
    await collectionWait(1100);
    // 扉の上に「タップしてひらく」（何をすればいいか、わかるように）
    const plaque = document.createElement("p");
    plaque.className = "fx-plaque";
    plaque.innerHTML = `Collection ${collectionRoman(next + 1)}<small>新しいショーケースが届いたよ</small>`;
    const tap = document.createElement("button");
    tap.type = "button";
    tap.className = "fx-tap";
    tap.textContent = "✦ タップしてひらく ✦";
    showcase.append(plaque, tap);
    await waitTap(tap, door);
    plaque.remove(); tap.remove();
    // ③ 扉がひらいて、新しい冊
    setText(head.innerHTML, "");
    shelfPage = next;
    drawShelf();
    layer.classList.add("th-" + room.key);
    const light = document.createElement("div");
    light.className = "fx-light th-" + room.key;
    showcase.append(light);
    door.classList.add("open");
    if (typeof sfx === "function") sfx("gachaRare");
    if (replay == null) { data.collectionSeen = next + 1; saveData(); }
    await collectionWait(1900);
    door.remove();
    setText(`<small>COLLECTION ${collectionRoman(next + 1)}</small><b class="co-shine">${room.icon} ${room.name}</b>`, `<h2>オープン！</h2><p>また1本ずつ、ここに宝物をならべていこうね</p><button type="button" class="co-btn">宝物庫へ</button>`);
    light.classList.add("fade");
    await waitTap(foot.querySelector(".co-btn"));
    door.remove(); light.remove();
  } finally {
    removeEventListener("resize", fit);
    layer.classList.remove("show");
    document.body.classList.remove("co-on");
    view.classList.remove("fx-complete");
    setTimeout(() => layer.remove(), 500);
    collectionBusy = false;
  }
  if (replay == null && Math.max(1, Math.ceil(bigBottlesOldestFirst().length / SHELF_PER_PAGE)) > data.collectionSeen) checkCollectionOpen();
}

// 棚をかくたびに、色と名前をつけて、新しい冊がないか見る
{
  const baseDrawShelf = drawShelf;
  drawShelf = function () {
    baseDrawShelf();
    applyCollectionTheme();
    if (!collectionBusy) setTimeout(checkCollectionOpen, 350);
  };
}

// 設定の「大瓶の宝物庫の演出」：大瓶の棚をひらいて、いちばん新しい冊の演出をもう一度
$("settings-collection").addEventListener("click", () => {
  const pages = Math.max(1, Math.ceil(bigBottlesOldestFirst().length / SHELF_PER_PAGE));
  if (pages < 2) return showToast(`大瓶が${SHELF_PER_PAGE + 1}本になって、2冊目に入ると見られるよ`);
  if (typeof closeSettings === "function") closeSettings();
  const tab = [...document.querySelectorAll(".tabbar button")].find((b) => b.textContent.includes("瓶の棚"));
  if (tab) tab.click();
  setTimeout(() => {
    document.querySelector('.shelf-switch-btn[data-shelf="big"]').click();
    setTimeout(() => checkCollectionOpen(pages - 1), 500);
  }, 300);
});
