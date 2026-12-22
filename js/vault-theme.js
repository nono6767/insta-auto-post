// =========================================================
// 大瓶のショーケース：宝物庫の壁（12/22）
// ・主役は瓶。瓶・アーチ・棚板・配置・大きさは変えない。壁・光・金属の色だけ変える
// ・冊ごとに壁と光の色、章（5冊）ごとに模様（縦ライン・星屑・ごく薄い幾何学・流れる曲線）
// ・模様は「よく見るとわかる」くらい（こさ 3〜8%）
// ・新しい宝物庫を足すときは、VAULTS に1行足すだけ（21冊目からは1冊目からくり返す）
// =========================================================

// ① 金属（額縁・札・アーチのふち）
const VAULT_METALS = {
  gold:      { frame: ["#f6e3b0", "#c9a25e", "#f8e9c0", "#b8904f", "#ecd49c"], plate: ["#efdcae", "#c9a467", "#b38d4f"], ink: "#4f3714", line: "#8c6a34" },
  silver:    { frame: ["#f3f5fa", "#a9b2c3", "#f6f8fc", "#8d96a8", "#e2e6ee"], plate: ["#f3f5f9", "#b9c0cd", "#959dad"], ink: "#2c3344", line: "#6c7487" },
  champagne: { frame: ["#f5ecd2", "#c7b07a", "#f8f0da", "#a8925c", "#eadcae"], plate: ["#f5ebcf", "#d1ba84", "#b29a62"], ink: "#3c3218", line: "#8a7444" },
  rose:      { frame: ["#fbe9e4", "#d9a59a", "#fdf1ed", "#c08a80", "#f1d4cc"], plate: ["#fbe9e4", "#dcaea4", "#c08a80"], ink: "#4a2a28", line: "#a8766c" },
  antique:   { frame: ["#f3dfb0", "#b98a3e", "#f6e6bd", "#9a6d2a", "#e6c98a"], plate: ["#f3dfb0", "#c99a4e", "#a87a32"], ink: "#3e2a0e", line: "#8a6328" },
  platinum:  { frame: ["#ffffff", "#d8dde8", "#ffffff", "#c6cdd9", "#eef1f6"], plate: ["#ffffff", "#dde2ec", "#c3cad8"], ink: "#28304a", line: "#9aa3b6" },
  pearl:     { frame: ["#f7f5f0", "#d6d2c8", "#ffffff", "#bdb8ad", "#ece8df"], plate: ["#fbfaf6", "#e2ded4", "#cbc6ba"], ink: "#33302a", line: "#9a958a" },
};
// ② 模様（基本の5種類）。c＝模様の色（rgb の数字）、a＝こさ（0.03〜0.08）
const VAULT_PATTERNS = {
  // 繊細な縦ライン（ベルベット）
  stripes: (c, a) => `repeating-linear-gradient(90deg, rgb(${c} / ${a}) 0 1px, transparent 1px 9px)`,
  // 自然な曲線（天然石・流れる光）
  flow: (c, a) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><g fill='none' stroke='rgb(${c})' stroke-opacity='${a * 2.6}' stroke-width='1'><path d='M0 70 C70 45 110 125 180 100 S300 45 360 80'/><path d='M0 210 C90 185 140 255 215 230 S310 185 360 215'/><path d='M60 0 C95 85 45 150 115 235 S100 320 140 360' stroke-opacity='${a * 1.6}'/></g></svg>`)}")`,
  // やわらかなグラデーション（模様なし。光のむらだけ）
  glow: (c, a) => `radial-gradient(ellipse at 50% 35%, rgb(${c} / ${a * 2}), transparent 62%)`,
  // ごく薄い幾何学模様（大きめの菱形・とくにひかえめ）
  geo: (c, a) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='110'><path d='M32 0 L64 55 L32 110 L0 55 Z' fill='none' stroke='rgb(${c})' stroke-opacity='${a * 0.8}' stroke-width='1'/></svg>`)}")`,
  // 微細な星屑・光の粒
  dust: (c, a) => [[8, 14], [27, 63], [44, 22], [63, 81], [79, 39], [91, 71], [15, 88], [53, 47], [36, 92], [71, 8], [96, 18], [4, 46]]
    .map(([x, y], i) => `radial-gradient(${i % 3 ? 1 : 1.6}px ${i % 3 ? 1 : 1.6}px at ${x}% ${y}%, rgb(${c} / ${Math.min(1, a * 9)}) 50%, transparent)`).join(", "),
};
// ③ 章ごとの模様（5冊ずつ）
const VAULT_CHAPTERS = ["stripes", "dust", "geo", "flow"];
// ④ 宝物庫（冊ごと）：wall＝壁の上と下の色、light＝スポットライトの色（rgb）、metal＝金属、pc＝模様の色、pa＝模様のこさ
const VAULTS = [
  // 第1章：宝石と自然
  { name: "ルビーの宝物庫", icon: "❤", wall: ["#5a2240", "#3a1229"], light: "255 246 222", metal: "gold", pc: "255 220 230", pa: 0.05 },
  { name: "月光の宝物庫", icon: "☾", wall: ["#22305a", "#121a36"], light: "200 220 255", metal: "silver", pc: "210 225 255", pa: 0.05 },
  { name: "エメラルドの宝物庫", icon: "❦", wall: ["#1f4a39", "#0f2a20"], light: "250 242 215", metal: "champagne", pc: "220 250 225", pa: 0.05 },
  { name: "ローズクォーツの宝物庫", icon: "◆", wall: ["#9a4a6c", "#62273f"], light: "255 232 240", metal: "rose", pc: "255 225 238", pa: 0.05 },
  { name: "琥珀の宝物庫", icon: "❂", wall: ["#7a4a1c", "#432509"], light: "255 228 170", metal: "antique", pc: "255 230 190", pa: 0.05 },
  // 第2章：幻想的な自然
  { name: "深海の宝物庫", icon: "❋", wall: ["#135a62", "#062a33"], light: "200 250 245", metal: "pearl", pc: "220 255 250", pa: 0.06 },
  { name: "珊瑚の宝物庫", icon: "✾", wall: ["#a8534a", "#6a2a26"], light: "255 232 215", metal: "rose", pc: "255 225 210", pa: 0.06 },
  { name: "星雲の宝物庫", icon: "✧", wall: ["#4a3470", "#241a40"], light: "245 230 255", metal: "champagne", pc: "250 235 255", pa: 0.06 },
  { name: "夕焼けの宝物庫", icon: "☀", wall: ["#b0632e", "#6e3016"], light: "255 236 200", metal: "antique", pc: "255 225 190", pa: 0.06 },
  { name: "オーロラの宝物庫", icon: "✺", wall: ["#1d2f5a", "#0d1430"], light: "220 255 240", metal: "platinum", pc: "210 255 235", pa: 0.06, extra: "radial-gradient(ellipse at 28% 20%, rgb(150 255 210 / .18), transparent 45%), radial-gradient(ellipse at 76% 28%, rgb(220 160 255 / .18), transparent 45%)" },
  // 第3章：幻想と神秘
  { name: "タンザナイトの宝物庫", icon: "♛", wall: ["#4a2468", "#26103c"], light: "255 236 200", metal: "gold", pc: "255 225 170", pa: 0.05 },
  { name: "翡翠の宝物庫", icon: "❧", wall: ["#3e7a68", "#1e4a3e"], light: "235 255 240", metal: "champagne", pc: "230 255 240", pa: 0.05 },
  { name: "ガーネットの宝物庫", icon: "❖", wall: ["#6a1c2a", "#3a0a14"], light: "255 230 220", metal: "gold", pc: "255 220 220", pa: 0.05 },
  { name: "水晶の宝物庫", icon: "✥", wall: ["#4f8aa0", "#255262"], light: "240 252 255", metal: "platinum", pc: "240 252 255", pa: 0.06 },
  { name: "モルガナイトの宝物庫", icon: "♡", wall: ["#8a5a68", "#4e2c38"], light: "255 236 225", metal: "champagne", pc: "255 230 225", pa: 0.05 },
  // 第4章：洗練された大人
  { name: "黒曜の宝物庫", icon: "♕", wall: ["#2a2a30", "#111114"], light: "255 240 215", metal: "champagne", pc: "255 245 225", pa: 0.05 },
  { name: "トパーズの宝物庫", icon: "✦", wall: ["#b5742a", "#6e3e0e"], light: "255 238 205", metal: "gold", pc: "255 235 200", pa: 0.05 },
  { name: "夜薔薇の宝物庫", icon: "❀", wall: ["#4e1830", "#240814"], light: "255 225 230", metal: "rose", pc: "255 220 230", pa: 0.05 },
  { name: "蒼玉の宝物庫", icon: "❖", wall: ["#1e3a7a", "#0e1c40"], light: "225 235 255", metal: "silver", pc: "225 235 255", pa: 0.05 },
  { name: "アメジストの宝物庫", icon: "✧", wall: ["#5e3a8a", "#2e1a4e"], light: "245 232 255", metal: "gold", pc: "245 232 255", pa: 0.05 },
];
const vaultOf = (i) => VAULTS[i % VAULTS.length];
const vaultPattern = (i) => (VAULTS[i % VAULTS.length].pattern) || VAULT_CHAPTERS[Math.floor((i % VAULTS.length) / 5) % VAULT_CHAPTERS.length];

// 1冊ぶんの CSS（#big-view.vt-番号 にかける）
function vaultCss(i) {
  const v = vaultOf(i), m = VAULT_METALS[v.metal], pat = VAULT_PATTERNS[vaultPattern(i)](v.pc, v.pa), sel = `#big-view.vt-${i}`;
  const g = (cs) => cs.map((c, k) => `${c} ${[0, 30, 50, 72, 100][k]}%`).join(", ");
  return `${sel} { --th-band: color-mix(in srgb, ${v.wall[1]} 88%, transparent); --th-glow: rgb(${v.light} / .9); }
${sel} .showcase { padding-top: 30px; background: linear-gradient(145deg, ${g(m.frame)}); }
${sel} .showcase-grid { background: ${pat}, ${v.extra ? v.extra + ", " : ""}radial-gradient(ellipse at 50% 22%, rgb(${v.light} / .14), transparent 58%), linear-gradient(90deg, rgb(0 0 0 / .22), transparent 30%, transparent 70%, rgb(0 0 0 / .22)), linear-gradient(${v.wall[0]}, ${v.wall[1]}); }
${sel} .case-slot:has(.case-bottle)::before { background: linear-gradient(rgb(${v.light} / .4), rgb(${v.light} / .07) 80%, rgb(${v.light} / 0)); }
${sel} .case-arch { border-color: color-mix(in srgb, ${m.line} 60%, transparent); background: radial-gradient(ellipse at 50% 26%, rgb(${v.light} / .1), color-mix(in srgb, ${v.wall[1]} 70%, transparent) 75%); }
${sel} :is(.case-plate, .showcase-title span) { border-color: ${m.line}; background: linear-gradient(${m.plate[0]}, ${m.plate[1]} 55%, ${m.plate[2]}); color: ${m.ink}; }`;
}
// ページを開いたときに、20冊ぶんの CSS をまとめて入れる
{
  const st = document.createElement("style");
  st.id = "vault-css";
  st.textContent = VAULTS.map((_, i) => vaultCss(i)).join("\n");
  document.head.append(st);
}
