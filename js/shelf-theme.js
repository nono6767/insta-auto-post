// =========================================================
// 小瓶の棚：棚ごとに色と名前がかわる・これまでの棚・コンプリートと新しい棚のオープン
// ・1つの棚に小瓶20本（js/shelf.js の SMALL_PER_PAGE）。21本目で次の棚へ
// ・棚の色は SHELF_THEMES の順。6つ目からはまた1つ目の色から（名前の数字はふえていく）
// ・次の棚に入ったら、前の棚の「コンプリート！」→ 扉がひらいて新しい棚のお披露目（1回だけ）
//   見たかどうかは data.shelfCelebrated（お祝いした棚の数）。コインは1つの棚につき SHELF_DONE_COIN（data.gacha.given の "sh:番号"）
// =========================================================

const SHELF_THEMES = [
  { name: "さくら", icon: "🌸", tint: null, color: "#e8668f" },                       // 今までの棚（画像そのまま）
  { name: "ミント", icon: "🍃", tint: "rgb(150 214 190 / .6)", color: "#3fa37c" },
  { name: "ラベンダー", icon: "🔮", tint: "rgb(190 165 235 / .6)", color: "#8a62d0" },
  { name: "はちみつ", icon: "🍯", tint: "rgb(255 236 200 / .75)", color: "#c08a2c" },
  { name: "そら", icon: "☁️", tint: "rgb(150 195 240 / .65)", color: "#4f86c6" },
];
const SHELF_DONE_COIN = 5;
// 棚の絵（上にぴったり）＋ 下にのばした板（いちばん下の札が切れないように）
const SHELF_BG = `url("img/shelf-bg.webp") top / 100% auto no-repeat, linear-gradient(#ae6368, #a35a5f)`;
const shelfTheme = (i) => SHELF_THEMES[i % SHELF_THEMES.length];
const shelfBg = (i) => {
  const t = shelfTheme(i);
  return t.tint ? `linear-gradient(${t.tint}, ${t.tint}), ${SHELF_BG}` : "";
};
const shelfLabel = (i) => `${i + 1}つ目の棚 ${shelfTheme(i).icon} ${shelfTheme(i).name}`;
function paintShelfBoard(el, i) {
  el.style.background = shelfBg(i);
  el.style.backgroundBlendMode = shelfTheme(i).tint ? "color, normal" : "";
}
// これまでに埋めた棚の数（21本目が入ったら1つ目がコンプリート）
const shelfCompleted = () => { const n = shelfSmallBottles().length; return n > 0 ? Math.floor((n - 1) / SMALL_PER_PAGE) : 0; };

const baseDrawSmallShelf = drawSmallShelf; // 棚の絵だけ描く（お祝いの中で、コンプリートした棚の瓶を見せるのに使う）
{
  const base = drawSmallShelf;
  drawSmallShelf = function () {
    base();
    const board = $("small-shelf");
    const n = shelfSmallBottles().length;
    const pages = Math.max(1, Math.ceil(n / SMALL_PER_PAGE));
    paintShelfBoard(board, smallPage);
    // 棚板の手前側の、ごく薄い影（瓶と札のうしろ。札の少し上でうすく消える）
    SHELF_BASE_Y.forEach((y, r) => {
      const sh = document.createElement("span");
      sh.className = "shelf-shade";
      sh.style.top = `${((y - 6) / SHELF_BOARD.h) * 100}%`;
      sh.style.height = `${((SHELF_PLATE_Y[r] - y - 14) / SHELF_BOARD.h) * 100}%`;
      board.prepend(sh);
    });
    // 棚の中に、ふわっと光の粒がときどき舞う（場所と時間はばらばら）
    const motes = document.createElement("span");
    motes.className = "shelf-motes";
    motes.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${5 + ((i * 37) % 90)}%;top:${12 + ((i * 53) % 80)}%;--s:${(4 + (i % 4) * 1.8).toFixed(1)}px;animation-delay:${((i * 1.3) % 7).toFixed(1)}s;animation-duration:${(5.5 + (i % 5) * 1.1).toFixed(1)}s"></i>`).join("")
      // 星の形のキラッ（十字に光る）も少しまぜる
      + Array.from({ length: 8 }, (_, i) => `<b style="left:${10 + ((i * 41) % 80)}%;top:${16 + ((i * 29) % 74)}%;animation-delay:${((i * 1.7) % 6).toFixed(1)}s;animation-duration:${(3.2 + (i % 3) * .9).toFixed(1)}s"></b>`).join("");
    board.append(motes);
    // 棚の名前の札
    const name = document.createElement("span");
    name.className = "shelf-name";
    name.style.setProperty("--c", shelfTheme(smallPage).color);
    name.textContent = shelfLabel(smallPage);
    board.append(name);
    // これまでの棚（タップでその棚へ）
    let tabs = $("shelf-tabs");
    if (!tabs) { tabs = document.createElement("div"); tabs.id = "shelf-tabs"; tabs.className = "shelf-tabs"; board.before(tabs); }
    tabs.hidden = pages <= 1;
    tabs.innerHTML = Array.from({ length: pages }, (_, i) => {
      const cnt = Math.min(SMALL_PER_PAGE, n - i * SMALL_PER_PAGE);
      const full = cnt >= SMALL_PER_PAGE;
      return `<button type="button" class="shelf-tab${i === smallPage ? " on" : ""}${full ? " full" : ""}" data-i="${i}" style="--c:${shelfTheme(i).color}">${shelfTheme(i).icon} ${shelfTheme(i).name}<small>${cnt}本${full ? " ✓" : ""}</small></button>`;
    }).join("");
    tabs.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { smallPage = Number(b.dataset.i); drawSmallShelf(); }));
    // コンプリートの演出を、もう一度見る（コインはふえない）
    const done = shelfCompleted();
    if (done >= 1) {
      const re = document.createElement("button");
      re.type = "button";
      re.className = "shelf-tab replay";
      re.innerHTML = `✨ 演出<small>もう一度見る</small>`;
      re.addEventListener("click", () => openShelfCelebration(done - 1, done, 0));
      tabs.append(re);
      tabs.hidden = false;
    }
    const on = tabs.querySelector(".on");
    if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center" });
    // 次の棚に入ったら、お祝い（棚の画面を見ているときに）
    if (!$("page-shelf").hidden && !$("small-view").hidden) setTimeout(checkShelfDone, 400);
  };
}

// ---------- コンプリート → 新しい棚のオープン ----------
function checkShelfDone() {
  const done = shelfCompleted();
  if (data.shelfCelebrated == null) data.shelfCelebrated = 0;
  if (done <= data.shelfCelebrated) return;
  if ($("shelf-open") && !$("shelf-open").hidden) return;
  // コイン（1つの棚につき1回）
  const g = ensureGacha();
  let coins = 0;
  for (let k = data.shelfCelebrated + 1; k <= done; k++) {
    if (g.given["sh:" + k]) continue;
    g.given["sh:" + k] = true;
    g.coins += SHELF_DONE_COIN;
    coins += SHELF_DONE_COIN;
  }
  const prev = done - 1; // コンプリートした棚（いちばん新しいもの）
  data.shelfCelebrated = done;
  saveData();
  updateCoinBadge();
  openShelfCelebration(prev, done, coins);
}

// 扉の絵（左右に半分ずつ）。棚の色にそめる（さくらは絵のまま）
function paintDoors(el, src, i) {
  const t = shelfTheme(i);
  el.querySelectorAll(".so-door").forEach((d) => {
    const side = d.classList.contains("l") ? "left" : "right";
    d.style.background = `${t.tint ? `linear-gradient(${t.tint}, ${t.tint}), ` : ""}url("${src}") ${side} center / 200% 100% no-repeat`;
    d.style.backgroundBlendMode = t.tint ? "color, normal" : "";
    d.style.setProperty("--edge", t.tint ? `color-mix(in srgb, ${t.color} 55%, #6b4a3a)` : "#a85a62"); // 扉の厚みの色
    d.style.setProperty("--back", t.tint ? `color-mix(in srgb, ${t.color} 38%, #efe6dc)` : "#d99aa0"); // 扉の裏側（無地の板）の色
  });
}
function openShelfCelebration(prev, next, coins) {
  let el = $("shelf-open");
  if (!el) { el = document.createElement("div"); el.id = "shelf-open"; el.className = "shelf-open"; document.body.append(el); }
  const confetti = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 100}%;background:${["#f6a5c1", "#ffd36e", "#9ad7c0", "#b9a3ec", "#9cc8f0"][i % 5]};animation-delay:${((i * 0.17) % 1.4).toFixed(2)}s;--r:${(i * 47) % 360}deg"></i>`).join("");
  const step1 = () => {
    el.innerHTML = `<div class="so-confetti">${confetti}</div>
      <div class="so-in">
        <span class="so-tag">COMPLETE!</span>
        <div class="so-stage so-close-stage" style="--c:${shelfTheme(prev).color}">
          <span class="so-board"></span>
          <span class="so-door full l"><i class="so-back"></i></span><span class="so-door full r"><i class="so-back"></i></span>
          <span class="so-flash"></span>
          <b class="so-count">20本</b>
        </div>
        <h2>${shelfTheme(prev).icon} ${shelfTheme(prev).name}の棚<br>コンプリート！</h2>
        <p>小瓶が20本ならんだよ。がんばった日がぜんぶ、ここにあるね</p>
        ${coins ? `<p class="so-coin"><span class="coin mini"></span> コイン +${coins}</p>` : ""}
        <button type="button" class="primary-btn so-btn" id="so-next">次の棚をひらく ›</button>
      </div>`;
    // うしろに、コンプリートした棚の本物の瓶（20本）をならべる
    const stageBoard = el.querySelector(".so-board");
    paintShelfBoard(stageBoard, prev);
    const keep = smallPage;
    smallPage = prev;
    baseDrawSmallShelf();
    stageBoard.append(...[...$("small-shelf").querySelectorAll(".small-slot")].map((x) => x.cloneNode(true)));
    smallPage = keep;
    // 扉は、しまるあいだはガラスの中が空の扉。しまりきったら、瓶が見える扉にかわる
    paintDoors(el, "img/door-empty.webp", prev);
    // 扉がしまりきったとき（光がいちばん強いあいだ）に切りかえる。アニメーションの終わりに合わせるので、iPhoneで時間がずれても光にかくれる
    let swapped = false;
    const swap = () => { if (swapped || !el.querySelector(".so-close-stage")) return; swapped = true; paintDoors(el, "img/door-full.webp", prev); };
    el.querySelector(".so-door.full.l").addEventListener("animationend", swap);
    setTimeout(swap, 1500);
    if (typeof sfx === "function") sfx("fanfare", { soft: true });
    el.querySelector("#so-next").addEventListener("click", step2);
  };
  const step2 = () => {
    el.innerHTML = `<div class="so-in so-reveal">
        <div class="so-stage">
          <span class="so-board"><span class="shelf-name" style="--c:${shelfTheme(next).color}">${shelfLabel(next)}</span></span>
          <span class="so-door l"><i class="so-back"></i></span><span class="so-door r"><i class="so-back"></i></span>
          <span class="so-glow"></span>
        </div>
        <h2 class="so-new" style="--c:${shelfTheme(next).color}">${next + 1}つ目の棚<br>${shelfTheme(next).icon} ${shelfTheme(next).name} オープン！</h2>
        <button type="button" class="primary-btn so-btn" id="so-go">新しい棚へ！</button>
      </div>`;
    paintShelfBoard(el.querySelector(".so-board"), next);
    // 扉：新しい棚の色にそめた扉（ガラスの中は空っぽ）が、左右にひらく
    paintDoors(el, "img/door-empty.webp", next);
    if (typeof sfx === "function") setTimeout(() => sfx("kiran", { soft: true }), 500);
    el.querySelector("#so-go").addEventListener("click", () => { el.hidden = true; smallPage = null; drawSmallShelf(); });
    el.querySelector("#so-skip")?.remove();
  };
  el.hidden = false;
  step1();
}
