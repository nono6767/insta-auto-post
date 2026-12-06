// =========================================================
// 効果音をつなぐところ（音そのものは js/sfx.js。鳴らす関数は js/app.js の sfx()）
// ・タップした場所で、音を選ぶ（キャラ＝ピコン、瓶＝コロン、運動のボタン＝キュキュ…ポンッ、分数＝トポポ…）
// ・ほかのボタン・タブ＝ポン、画面が開く・閉じる＝ひらり（同じタップでほかの音が鳴ったら重ねない）
// ・シェイク・進化・ガチャ・コイン・満タン・新しい色は、それぞれの場所で鳴らしている
// =========================================================

// タップの場所ごとの音（ほかの処理より先に鳴らす）
const SFX_TAP_RULES = [
  [".preset-btn", "poron"],                         // 分数を選んで決定（瓶にそそがれる）
  [".sport-btn", "cork"],                           // 「どの運動をした？」の種目
  ["#n-figure, .talk-char, #gacha-talk-char", "pikon"], // キャラ
  ["#jar, #savings-jar, .small-slot, .case-bottle, .done-jar", "koron"], // 瓶
];
document.addEventListener(
  "click",
  (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    for (const [sel, name] of SFX_TAP_RULES) if (t.closest(sel)) return sfx(name);
  },
  true
);
// ほかのボタン・タブ：ポン（画面が開いたときは「ひらり」が先に鳴るので、重ねない）
document.addEventListener("click", (e) => {
  const t = e.target instanceof Element ? e.target : null;
  if (t && t.closest("button, [role=button], [role=tab], .tabbar-btn, select")) sfx("pon", { soft: true });
});

// 画面（モーダル・下から出る画面・ガチャ・カメラ）が開く・閉じる：ひらり
{
  const watch = [...document.querySelectorAll(".modal-backdrop, #sheet, #gacha-screen, #pcam, #merge-overlay, #wx-detail")];
  const mo = new MutationObserver((list) => {
    // 進化・ガチャの演出の画面は、それぞれの音があるので「ひらり」は鳴らさない
    if (list.some((m) => m.target.id !== "merge-overlay")) sfx("hirari", { soft: true });
  });
  watch.forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ["hidden"] }));
}

// ---------- 設定：効果音のオン・オフと音量（data.sfx に保存） ----------
function renderSfxSettings() {
  const p = sfxPrefs();
  const sw = $("sfx-toggle");
  sw.setAttribute("aria-checked", String(p.on));
  sw.querySelector(".sfx-toggle-text").textContent = p.on ? "オン" : "オフ";
  const vol = $("sfx-volume");
  vol.value = Math.round(p.volume * 100);
  vol.disabled = !p.on;
  $("sfx-row-vol").classList.toggle("off", !p.on);
}
function saveSfxPrefs(patch) {
  data.sfx = { ...sfxPrefs(), ...patch };
  saveData();
  applySfxPrefs();
  renderSfxSettings();
}
$("sfx-toggle").addEventListener("click", () => {
  const on = !sfxPrefs().on;
  saveSfxPrefs({ on });
  if (on) { sfxTouched = true; sfx("kiran"); } // オンにしたら、ためしに1回
});
$("sfx-volume").addEventListener("input", (e) => {
  data.sfx = { ...sfxPrefs(), volume: Number(e.target.value) / 100 };
  applySfxPrefs();
});
$("sfx-volume").addEventListener("change", () => {
  saveSfxPrefs({});
  sfx("charin"); // この大きさで鳴るよ
});
$("settings-btn").addEventListener("click", renderSfxSettings);
renderSfxSettings();

// =========================================================
// BGM（曲そのものは js/bgm.js）。設定は data.bgm = { on, volume, song }（バックアップにも入る）
// ・オンのときは、アプリを開いて最初にタップしたときに流しはじめる（スマホは、操作の前に音を出せない）
// ・アプリを閉じる・ほかのアプリに切りかえると止めて、もどってきたら再開する
// ・効果音が鳴るあいだは、BGMを少し小さくする（duckBgm）
// =========================================================
const bgmPrefs = () => ({
  on: data.bgm?.on ?? BGM_DEFAULT_ON,
  volume: data.bgm?.volume ?? BGM_DEFAULT_VOLUME,
  song: Math.min((window.BGM ? BGM.songs.length : 4) - 1, Math.max(0, data.bgm?.song ?? BGM_DEFAULT_SONG)),
});
let bgmDuckTimer = null, bgmDucked = false;
function bgmVolumeNow() { return bgmPrefs().volume * (bgmDucked ? 0.4 : 1); }
// ガチャの画面を開いているあいだは、ガチャの曲（BGM.gachaSong）。閉じたら、えらんだ曲にもどる
const gachaShown = () => { const g = $("gacha-screen"); return !!g && !g.hidden; };
const bgmSongNow = () => (gachaShown() && BGM.gachaSong >= 0 ? BGM.gachaSong : bgmPrefs().song);
function startBgm() {
  if (!window.BGM || !bgmPrefs().on || document.hidden) return;
  BGM.setVolume(bgmVolumeNow());
  if (!BGM.isPlaying()) BGM.play(bgmSongNow()).catch(() => {});
}
new MutationObserver(() => {
  if (window.BGM && BGM.isPlaying() && BGM.currentSong() !== bgmSongNow()) BGM.setSong(bgmSongNow()); // 次の小節から切りかわる
}).observe($("gacha-screen"), { attributes: true, attributeFilter: ["hidden"] });
// 最初のタップで流す（オンのとき）。止まっていたら、タップでまた流す
["pointerup", "touchend", "click"].forEach((ev) => document.addEventListener(ev, () => { if (bgmPrefs().on && window.BGM && !BGM.isPlaying()) startBgm(); }, true));
document.addEventListener("visibilitychange", () => {
  if (!window.BGM) return;
  if (document.hidden) BGM.stop();
  else if (sfxTouched) startBgm(); // もどってきたら再開（iPhone で再開できないときは、次のタップで流れる）
});
window.addEventListener("pagehide", () => window.BGM && BGM.stop());
// 戻ってきたとき（iPhone はページごと保存してから戻すこともある）・画面にふれたときにも、止まっていたら流しなおす
window.addEventListener("pageshow", () => { if (sfxTouched && !document.hidden) startBgm(); });
window.addEventListener("focus", () => { if (sfxTouched && !document.hidden) startBgm(); });
// 効果音のあいだ、BGMを小さく（長い音は長めに）
const SFX_LONG = { gachaPull: 1600, gachaCharge: 1700, gachaOpen: 1900, gachaRare: 2400, gachaOpenN: 1300, fanfare: 1800, fanfareBig: 2800, evolve: 3800, shake: 900 };
function duckBgm(name) {
  if (!window.BGM || !BGM.isPlaying()) return;
  bgmDucked = true;
  BGM.setVolume(bgmVolumeNow());
  clearTimeout(bgmDuckTimer);
  bgmDuckTimer = setTimeout(() => { bgmDucked = false; if (BGM.isPlaying()) BGM.setVolume(bgmVolumeNow()); }, SFX_LONG[name] || 900);
}

// 設定画面
function renderBgmSettings() {
  if (!window.BGM) return;
  const p = bgmPrefs();
  const sw = $("bgm-toggle");
  sw.setAttribute("aria-checked", String(p.on));
  sw.querySelector(".sfx-toggle-text").textContent = p.on ? "オン" : "オフ";
  const sel = $("bgm-song");
  if (!sel.options.length) BGM.songs.forEach((s) => sel.append(new Option(s.name, s.id)));
  sel.value = String(p.song);
  $("bgm-volume").value = Math.round(p.volume * 100);
  sel.disabled = $("bgm-volume").disabled = !p.on;
  $("bgm-row-song").classList.toggle("off", !p.on);
  $("bgm-row-vol").classList.toggle("off", !p.on);
}
function saveBgmPrefs(patch) {
  data.bgm = { ...bgmPrefs(), ...patch };
  saveData();
  renderBgmSettings();
}
$("bgm-toggle").addEventListener("click", () => {
  const on = !bgmPrefs().on;
  saveBgmPrefs({ on });
  if (on) startBgm();
  else BGM.stop();
});
$("bgm-song").addEventListener("change", (e) => {
  saveBgmPrefs({ song: Number(e.target.value) });
  if (BGM.isPlaying()) BGM.setSong(bgmSongNow()); // 次の小節から切りかわる
  else startBgm();
});
$("bgm-volume").addEventListener("input", (e) => {
  data.bgm = { ...bgmPrefs(), volume: Number(e.target.value) / 100 };
  if (BGM.isPlaying()) BGM.setVolume(bgmVolumeNow());
});
$("bgm-volume").addEventListener("change", () => saveBgmPrefs({}));
$("settings-btn").addEventListener("click", renderBgmSettings);
renderBgmSettings();
