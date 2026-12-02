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
  const watch = [...document.querySelectorAll(".modal-backdrop, #sheet, #gacha-screen, #pcam, #merge-overlay")];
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
