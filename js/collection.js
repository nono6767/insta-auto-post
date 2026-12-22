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
  try {
    // ① 前の冊が光って COMPLETE
    shelfPage = next - 1;
    drawShelf();
    showcase.scrollIntoView({ block: "center", behavior: collectionReduceMotion() ? "auto" : "smooth" });
    view.classList.add("fx-complete");
    const banner = document.createElement("div");
    banner.className = "fx-banner";
    banner.innerHTML = `<small>COLLECTION ${collectionRoman(next)}</small><b>COMPLETE</b><em>${collectionName(next - 1)} ── ${SHELF_PER_PAGE}本 そろったよ</em>`;
    showcase.append(banner);
    if (typeof sfx === "function") sfx("fanfare", { soft: true });
    await collectionWait(4200);
    // ② 扉がしまる
    banner.remove();
    view.classList.remove("fx-complete");
    const door = document.createElement("div");
    door.className = "fx-door";
    door.innerHTML = `<i></i><i></i>`;
    showcase.append(door);
    await collectionWait(60);
    door.classList.add("shut");
    await collectionWait(1300);
    const plaque = document.createElement("p");
    plaque.className = "fx-plaque";
    plaque.innerHTML = `Collection ${collectionRoman(next + 1)}<small>新しいショーケースが届いたよ</small>`;
    const tap = document.createElement("button");
    tap.type = "button";
    tap.className = "fx-tap";
    tap.textContent = "✦ タップしてひらく ✦";
    showcase.append(plaque, tap);
    await new Promise((r) => { const go = () => { door.removeEventListener("click", go); r(); }; tap.addEventListener("click", go, { once: true }); door.addEventListener("click", go); });
    // ③ 扉がひらいて、新しい冊
    plaque.remove(); tap.remove();
    shelfPage = next;
    drawShelf();
    const light = document.createElement("div");
    light.className = "fx-light th-" + (collectionRoom(next) || {}).key;
    showcase.append(light);
    door.classList.add("open");
    if (typeof sfx === "function") sfx("kiran", { soft: true });
    if (replay == null) { data.collectionSeen = next + 1; saveData(); }
    await collectionWait(2400);
    light.classList.add("fade");
    await collectionWait(1500);
    door.remove(); light.remove();
  } finally {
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
