// =========================================================
// シェイクしたときの「その日の色」
// ・種目ごとの色を、その日の分数の割合で混ぜる（OKLab という、目で見た感じに近い色の計算で）
// ・色の「方向（色あい）」と「あざやかさ」を分けて混ぜるので、組み合わせや割合でちゃんと違う色になる
//   （近い色どうしはあいだの色に、反対の色どうしは落ち着いたグレージュ系に）
// ・たくさん運動した日ほど色がこく、短い日は淡くなる（長くても1時間で、いちばん濃い色まで）
// ・混ざった色にいちばん近い色を、下の117色から選んで名前をつける
// =========================================================

// JIS慣用色名（日本の伝統色・慣用色のカタカナ名）などを参考にした、パステル寄りの色（12/5 に74色→117色）
const DAY_COLORS = [
  // ピンク
  { name: "ベビーピンク", hex: "#f8d3d6" },
  { name: "サクラピンク", hex: "#f6c4cf" },
  { name: "ローズピンク", hex: "#f0a9b8" },
  { name: "コーラルピンク", hex: "#f5b0a2" },
  { name: "ストロベリーソーダ", hex: "#f4a2a6", added: true }, // 筋トレ（赤）の日の色
  { name: "チェリー", hex: "#ef8a90", added: true },          // 筋トレ（赤）の日の色
  { name: "サーモンピンク", hex: "#f8bea4" },
  { name: "オールドローズ", hex: "#dfa9b0" },
  { name: "ナデシコ", hex: "#eeb7cc" },
  // オレンジ・ピーチ
  { name: "ピーチ", hex: "#fbcfb2" },
  { name: "アプリコット", hex: "#f8c08f" },
  { name: "パパイヤ", hex: "#f9d2a0" },
  // イエロー
  { name: "バニラ", hex: "#f7ebcb" },
  { name: "クリーム", hex: "#f2e3a6" },
  { name: "カスタード", hex: "#f6d98a" },
  { name: "レモンシフォン", hex: "#f5f2c8" },
  { name: "カナリヤ", hex: "#ece497" },
  { name: "マリーゴールド", hex: "#f4cc72" },
  { name: "ハニー", hex: "#ead19a" },
  // 黄緑
  { name: "ピスタチオ", hex: "#d4e2a6" },
  { name: "メロン", hex: "#c5e2a8" },
  { name: "ライム", hex: "#e2edb8" },
  // グリーン
  { name: "ミントグリーン", hex: "#b3e2c6" },
  { name: "ペールグリーン", hex: "#cbe8c6" },
  { name: "シーグリーン", hex: "#a6dac8" },
  // 水色
  { name: "アクアミント", hex: "#aee2d9" },
  { name: "ターコイズ", hex: "#a3dce2" },
  // ブルー
  { name: "アイスブルー", hex: "#d2e9f2" },
  { name: "ベビーブルー", hex: "#c0dbf2" },
  { name: "スカイブルー", hex: "#a9d3ee" },
  { name: "ワスレナグサ", hex: "#a7c3ea" },
  // 青紫
  { name: "ペリウィンクル", hex: "#b8bfea" },
  // パープル
  { name: "ラベンダー", hex: "#cdc0e8" },
  { name: "ライラック", hex: "#d9c3e3" },
  { name: "フジ", hex: "#bba8e4" },
  { name: "オーキッド", hex: "#e2c1e1" },
  { name: "モーブピンク", hex: "#e6bcd4" },
  // ニュートラル
  { name: "アイボリー", hex: "#f2eedf" },
  { name: "ミルクティー", hex: "#e3cfbb" },
  // 家事（アプリコット）が仲間入りして、ふえた10色
  { name: "テラコッタピンク", hex: "#eeb39f", added: true },
  { name: "マンゴーシャーベット", hex: "#f7c89c", added: true },
  { name: "ストロベリーミルク", hex: "#f3bdbf", added: true },
  { name: "ローズティー", hex: "#e2b2aa", added: true },
  { name: "キャラメルラテ", hex: "#dfbe9f", added: true },
  // ダンス（ピンク）の日にふえた色
  { name: "コットンキャンディ", hex: "#f6c9dc", added: true },
  { name: "フラミンゴ", hex: "#f2aac4", added: true },
  { name: "ピーチローズ", hex: "#f4bcb3", added: true },
  // 大瓶をまぜられるようになって、ふえた色
  { name: "シャーベットオレンジ", hex: "#f8c4a0", added: true },
  { name: "シャンパンピンク", hex: "#f1d0c8", added: true },
  { name: "ラムネ", hex: "#b9e0e6", added: true },
  { name: "フローズンミント", hex: "#c8ead9", added: true },
  { name: "ブルーベリーミルク", hex: "#c9cdef", added: true },
  { name: "グレープソーダ", hex: "#d8b4dc", added: true },
  { name: "ピーチミント", hex: "#d9eed6", added: true },
  // 12/5 パステルの色が足りなかったので、ふえた28色（青系・紫系は、色の表から読みとった色）
  // ・ピンク・ピーチ
  { name: "マシュマロ", hex: "#fbeef0", added: true },
  { name: "ピーチソーダ", hex: "#ffc8b8", added: true },
  { name: "ももみるく", hex: "#fde0d4", added: true },
  // ・グリーン
  { name: "グリーンティー", hex: "#b5d79a", added: true },
  { name: "メロンソーダ", hex: "#a6e3b0", added: true },
  // ・水色・ブルー
  { name: "ペールターコイズ", hex: "#bfefec", added: true },
  { name: "アクアブルー", hex: "#abecee", added: true },
  { name: "ターコイズブルー", hex: "#4dd6e5", added: true, bold: true },
  { name: "ウォーターブルー", hex: "#a3e2f4", added: true },
  { name: "ブルーハワイ", hex: "#7fc6ea", added: true },
  { name: "そらいろ", hex: "#bfe7fd", added: true },
  { name: "ブルーグレー", hex: "#8aa3d4", added: true },
  { name: "ヒヤシンスブルー", hex: "#bacef9", added: true },
  { name: "セレストブルー", hex: "#a6bff7", added: true },
  { name: "パウダーブルー", hex: "#d6e0fb", added: true },
  { name: "ブルーベリーソーダ", hex: "#a9b3ee", added: true },
  // ・パープル
  { name: "アイリスパープル", hex: "#acabf4", added: true },
  { name: "ラベンダーミルク", hex: "#e4ddf2", added: true },
  { name: "オーキッドパープル", hex: "#b792e4", added: true, bold: true },
  { name: "キャンディパープル", hex: "#e1c9fc", added: true },
  { name: "パステルライラック", hex: "#e9d5fe", added: true },
  { name: "ベビーパープル", hex: "#f3e8fe", added: true },
  { name: "ヘザーパープル", hex: "#ccaadb", added: true },
  { name: "ぶどうミルク", hex: "#e7d2ec", added: true },
  { name: "モーヴパープル", hex: "#be96c5", added: true },
  // 12/5 ピンク・レッド・イエロー・オレンジ・グリーンの色の表から、ふえた33色
  // ・ピンク
  { name: "チェリーピンク", hex: "#f88ead", added: true },
  { name: "ウォームピンク", hex: "#f66e95", added: true, bold: true },
  { name: "ラベンダーピンク", hex: "#d8ace7", added: true },
  { name: "オーキッドピンク", hex: "#f6c0f6", added: true },
  { name: "スノーピンク", hex: "#fbd7f6", added: true },
  { name: "プラムピンク", hex: "#d385c2", added: true },
  { name: "モーブローズ", hex: "#d493bf", added: true },
  { name: "キャンディーピンク", hex: "#fba5d2", added: true },
  { name: "ミルキーピンク", hex: "#fde2ee", added: true },
  { name: "コットンピンク", hex: "#fdb6d6", added: true },
  { name: "ブロッサムピンク", hex: "#f182ad", added: true },
  { name: "アンティークピンク", hex: "#e39eb4", added: true },
  // ・赤・コーラル・オレンジ
  { name: "コーラルレッド", hex: "#fd9aaa", added: true },
  { name: "アプリコットレッド", hex: "#fc8174", added: true, bold: true },
  { name: "コーラルオレンジ", hex: "#fd8a68", added: true, bold: true },
  { name: "ピーチオレンジ", hex: "#feb37d", added: true },
  { name: "フレッシュオレンジ", hex: "#fd952a", added: true, bold: true },
  { name: "アプリコットオレンジ", hex: "#fdaf5d", added: true },
  { name: "マンダリンオレンジ", hex: "#fea726", added: true, bold: true },
  { name: "マンゴーイエロー", hex: "#fdbd6f", added: true },
  // ・イエロー
  { name: "ゴールデンベージュ", hex: "#f5c15c", added: true },
  { name: "サンフラワー", hex: "#fdc13a", added: true, bold: true },
  // ・グリーン
  { name: "リーフグリーン", hex: "#8ec974", added: true },
  { name: "グラスグリーン", hex: "#74bc5e", added: true, bold: true },
  { name: "ユーカリ", hex: "#a1ceb0", added: true },
  { name: "ジェイドグリーン", hex: "#80d1a1", added: true },
  // がっつり濃い色（たくさん運動した日だけの、とくべつな色）
  { name: "サファイア", hex: "#6b8fe0", added: true, bold: true },
  { name: "パンプキン", hex: "#f28c3c", added: true, bold: true },
  { name: "エメラルド", hex: "#4fc495", added: true, bold: true },
  { name: "ベリーピンク", hex: "#e46a9a", added: true, bold: true },
  { name: "ラズベリー", hex: "#dd5f86", added: true, bold: true },
  { name: "ルビー", hex: "#e0607a", added: true, bold: true },
  { name: "レッド", hex: "#e86a6a", added: true, bold: true },
  { name: "アメジスト", hex: "#b465c0", added: true, bold: true }, // 赤っぽい紫
  { name: "バイオレット", hex: "#7c7ae3", added: true, bold: true }, // 青っぽい紫
  { name: "レモンイエロー", hex: "#f2d43c", added: true, bold: true },
  { name: "グリーンアップル", hex: "#8fd36a", added: true, bold: true },
  { name: "クローバー", hex: "#6cc77f", added: true, bold: true },
];

// ---------- 色の計算（sRGB ⇄ OKLab） ----------
const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toLin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)));
function rgbToOklab([r, g, b]) {
  [r, g, b] = [toLin(r), toLin(g), toLin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function oklabToRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}
const rgbToHex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
const DAY_COLORS_LAB = DAY_COLORS.map((c) => rgbToOklab(hexToRgb(c.hex)));

// 図鑑から外した色 → 代わりの色（似ている色にまとめた／くすんでいたので外した）
const RETIRED_COLORS = {
  "ヌードベージュ": "ミルクティー",   // 見た目がほぼ同じ（シナモンミルク → ミルクティー）
  "パールグレー": "ぶどうミルク", // 見た目がほぼ同じ
  "セージベージュ": "ミルクティー",   // くすんでいたので外した（いちばん近い色へ）
  "グレージュ": "ミルクティー",       // くすんでいたので外した（いちばん近い色へ）
  // ほぼ同じに見えたので、1つにまとめた
  "ピンクグレープフルーツ": "コーラルピンク",
  "ピンクラベンダー": "オーキッド",
  "ベリーミルク": "ナデシコ",
  "ミルキーピーチ": "ピーチ",
  "シェルピンク": "シャンパンピンク",
  "ピンクベージュ": "シャンパンピンク",
  "ミストグリーン": "フローズンミント", // 外した（いちばん近い色へ）
  "シナモンミルク": "ミルクティー",
  "ベージュ": "ミルクティー",
  "ローズクォーツ": "サクラピンク",
  "ペールアプリコット": "ピーチ",
  "ハニーミルク": "ハニー",
  "ヒヤシンス": "ペリウィンクル",
  "ペールブルー": "ペリウィンクル",
  // 12/5 シェイクで出てこない色と、そっくりな色を外した（もう持っている人は、いちばん近い色に）
  "アジサイ": "ペリウィンクル",
  "オパール": "アイスブルー",
  "クラシックラベンダー": "フジ",
  "サニーイエロー": "レモンイエロー",
  "シアン": "ターコイズブルー",
  "シアーモーブ": "モーブピンク",
  "セラドン": "シーグリーン",
  "ハニーイエロー": "レモンイエロー",
  "バターイエロー": "カナリヤ",
  "フューシャレッド": "ウォームピンク",
  "ベビーレモン": "カナリヤ",
  "ホリゾンブルー": "ラムネ",
  "マスカット": "メロン",
  "ミントラベンダー": "ベビーブルー",
  "ライトレモン": "カナリヤ",
  "ライムグリーン": "ライム", // 12/5 うすい色が長い日にも出るようにしたら、出なくなったので
  "ラベンダーグレー": "ぶどうミルク",
  "ローズグレー": "シャンパンピンク",
};

// 前の記録の色を、いまの図鑑にそろえる（毎回開いたときに確かめる。記録は消さない）
// ・外した色 → 代わりの色に。色図鑑の「はじめて出た日」は、早いほうを残す
// ・色の中身（hex）を直した色（ピーチミントなど）→ シェイクした瓶・大瓶の層も新しい色に
function syncDayColors() {
  const byName = (n) => DAY_COLORS.find((c) => c.name === n);
  const fix = (n) => byName(RETIRED_COLORS[n] || n);
  let changed = false;
  const book = data.colorBook || {};
  for (const [old, to] of Object.entries(RETIRED_COLORS)) {
    if (!book[old]) continue;
    if (!book[to] || book[old] < book[to]) book[to] = book[old];
    delete book[old];
    changed = true;
  }
  const syncRec = (r) => {
    if (!r || !r.name) return;
    const c = fix(r.name);
    if (!c) return;
    const hexKey = "hex" in r ? "hex" : "color";
    if (r.name !== c.name || r[hexKey] !== c.hex) { r.name = c.name; r[hexKey] = c.hex; changed = true; }
  };
  for (const s of Object.values(data.shakes || {})) syncRec(s);
  for (const b of data.bigBottles || []) {
    for (const l of b.layers || []) if (l && l.name && "color" in l) syncRec(l);
    if (b.look && (b.look.mode === "color" || b.look.mode === "mix") && RETIRED_COLORS[b.look.name]) { b.look.name = RETIRED_COLORS[b.look.name]; changed = true; }
  }
  return changed;
}

// 種目ごとの分数 { pilates: 50, walking: 20, ... } から、その日の色を決める
// sportColor：種目の色（"#rrggbb"）を返す関数
// sportDeep：種目ごとの「色の濃くなりやすさ」（ふつうは1。1回が短いストレッチは大きく、長く歩く日もあるウォーキングは小さく）
const DAY_COLOR_KEEP = 0.5;
function mixDayColor(minutesByType, sportColor, sportDeep = () => 1, exclude = null) {
  let total = 0, depth = 0, va = 0, vb = 0, chroma = 0, light = 0;
  for (const [type, min] of Object.entries(minutesByType)) {
    if (!(min > 0)) continue;
    const [L, a, b] = rgbToOklab(hexToRgb(sportColor(type)));
    total += min;
    depth += min * (sportDeep(type) || 1);
    va += a * min;
    vb += b * min;
    chroma += Math.hypot(a, b) * min;
    light += L * min;
  }
  if (!total) return null;
  // そろい具合（1＝同じ向きの色だけ、0＝反対の色どうしで打ち消しあう）と、色あいの向き
  // 12/5：反対どうしの色で打ち消しあっても、色みを少し残す（くすみすぎないように。0.5＝半分は残す）
  // 12/5「ミルクの日」：いろんな色をまぜて打ち消しあった日は、ミルクを入れたみたいに明るくやさしい色に
  //   （茶色っぽく暗くしない。長くたくさん運動した日も、かわいい明るい色になる）
  const raw = chroma > 0 ? Math.hypot(va, vb) / chroma : 0;
  const milk = Math.min(1, Math.max(0, (0.55 - raw) / 0.4)); // 0＝まぜていない日、1＝しっかり打ち消しあった日
  const together = Math.max(DAY_COLOR_KEEP * (1 - milk * 0.3), raw);
  // 12/5：いろんな運動をした日（3種目くらい同じように）も、ミルクの日と同じように、やわらかいパステルに寄せる
  //   （うすい色・ミルクの色が、短い日だけでなく、長くたくさん運動した日にも出るように）
  const mins = Object.values(minutesByType).filter((v) => v > 0);
  const s1 = mins.reduce((t, v) => t + v, 0), s2 = mins.reduce((t, v) => t + v * v, 0);
  const variety = Math.min(1, Math.max(0, ((s2 ? (s1 * s1) / s2 : 1) - 1.8) / 1.5)); // 何種目ぶんくらいまざっているか
  const soft = Math.min(1, milk * 0.45 + variety * 0.4);
  const hue = Math.atan2(vb, va);
  // たくさん運動した日ほど、こく（あざやかで少し深く）。短い日は、淡いパステルに
  // ノルマは35分なので、長くても1時間で全部の色が出るように：
  // 5分〜40分で、淡いパステル → ふつうの濃さへ
  const k = Math.min(1, Math.max(0, (depth - 5) / 35));
  // 35分〜55分で、さらに「がっつり濃い色」のほうへ
  const kb = Math.min(1, Math.max(0, (depth - 35) / 20));
  const C = 0.01 + together * (0.03 + (0.085 * k + 0.045 * kb) * (1 - soft));
  const L = 0.945 - (0.11 * k + 0.1 * kb) * (1 - Math.max(milk, soft)) + (light / total - 0.8) * 0.6 + milk * 0.03;
  const lab = [Math.min(0.965, Math.max(0.66, L)), C * Math.cos(hue), C * Math.sin(hue)];
  // いちばん近い色（色あいの差を少し重く見る）
  // どちらも色みがある色どうしは、色あい（黄色・オレンジ…）のちがいをさらに重く見る（明るさのちがいで、別の色あいの色にならないように）
  let best = 0, bestD = Infinity;
  DAY_COLORS_LAB.forEach(([L2, a2, b2], i) => {
    if (exclude && (exclude instanceof Set ? exclude.has(DAY_COLORS[i].name) : DAY_COLORS[i].name === exclude)) return; // この色はとばす（きのうと同じ色にしないとき）
    let d = (lab[0] - L2) ** 2 * 0.5 + ((lab[1] - a2) ** 2 + (lab[2] - b2) ** 2) * 1.6;
    const c2 = Math.hypot(a2, b2);
    if (C > 0.05 && c2 > 0.05) {
      let dh = Math.abs(hue - Math.atan2(b2, a2));
      if (dh > Math.PI) dh = 2 * Math.PI - dh;
      d += 1.5 * dh * dh * C * c2;
    }
    if (d < bestD) (bestD = d), (best = i);
  });
  return { name: DAY_COLORS[best].name, hex: DAY_COLORS[best].hex, mixed: rgbToHex(oklabToRgb(lab)) };
}

// 瓶の中身として描くときの色：ガラス越しだと淡く見えるので、少しだけ深く・あざやかにする
// （色見本・札・色図鑑は、もとの色のまま）
// がっつり濃い色は、もとから濃いので、ほんの少しだけ（そのままだと蛍光色みたいになるため）
const BOLD_HEX = new Set(DAY_COLORS.filter((c) => c.bold).map((c) => c.hex));
function liquidColor(hex) {
  const [L, a, b] = rgbToOklab(hexToRgb(hex));
  if (BOLD_HEX.has(hex)) return rgbToHex(oklabToRgb([L - 0.03, a * 1.1, b * 1.1]));
  const k = 1.45;
  return rgbToHex(oklabToRgb([L - 0.07, a * k, b * k]));
}

// ---------- その日の色（アプリの中で使う） ----------

// その日の種目ごとの分数
function dayMinutesByType(day) {
  const m = {};
  for (const l of data.logs) if (l.date === day) m[l.type] = (m[l.type] || 0) + l.min;
  return m;
}
// その日の記録のしるし（記録を足したり直したりすると変わる → シェイクし直せる）
const daySig = (day) => data.logs.filter((l) => l.date === day).map((l) => `${l.id}:${l.min}`).sort().join(",");
// その日の運動をまぜた色（シェイクしていない日も、計算はできる）
// 12/5 から：
// ・いちばん長くやった運動の色が強めに出るように、色をまぜるときの重みを「分数の2乗」にする
//   （いろんな運動をたくさんした日は、色が打ち消しあって、いつもキャラメルラテになっていたので）
//   合計の分数（色のこさ）は、今までと同じ
// ・きのうシェイクした色と同じになったら、2番目に近い色にする（2日つづけて同じ色にしない）
// ・もうシェイクした日の色（data.shakes）と、色図鑑は変わらない
const DAY_COLOR_FOCUS = 2;
// 12/13：ウォーキングが「色あい」に効くのは30分ぶんまで（長く歩いた分は、色の濃さにだけ効く）
//   たくさん歩いた日も、ステッパー・ピラティス・筋トレなど、ほかの運動の色がちゃんとまざるように
const COLOR_CAP = { walking: 30 };
function focusedMinutes(m) {
  const entries = Object.entries(m).filter(([, v]) => v > 0);
  const total = entries.reduce((t, [, v]) => t + v, 0);
  const hueMin = (k, v) => Math.min(v, COLOR_CAP[k] || Infinity);
  const wsum = entries.reduce((t, [k, v]) => t + hueMin(k, v) ** DAY_COLOR_FOCUS, 0);
  return wsum ? Object.fromEntries(entries.map(([k, v]) => [k, (hueMin(k, v) ** DAY_COLOR_FOCUS / wsum) * total])) : m;
}
function dayColorOf(day) {
  const raw = dayMinutesByType(day);
  const m = focusedMinutes(raw);
  const col = (t) => (sportById(t) || { color: "#dddddd" }).color, deep = (t) => (sportById(t) || {}).deep || 1;
  let c = mixDayColor(m, col, deep);
  if (!c) return c;
  const skip = new Set();
  // 12/5：ほかの運動を少しでも組み合わせた日は、いちばん長い運動だけの日とはちがう色に（5分でも色が変わる）
  //   ただし、こい色（たくさん運動した日の、とくべつな色）はそのまま（組み合わせてもこい色が出るように）
  const types = Object.keys(raw).filter((t) => raw[t] > 0).sort((a, b) => raw[b] - raw[a]);
  if (types.length >= 2) {
    const solo = mixDayColor({ [types[0]]: raw[types[0]] }, col, deep); // いちばん長い運動だけをやった日の色
    // 12/13：いちばん長いのがウォーキングの日は、こい色でも別の色に（ほかの運動をがんばった分が見えるように）
    const soloBold = solo && DAY_COLORS.some((x) => x.name === solo.name && x.bold) && types[0] !== "walking";
    if (solo && c.name === solo.name && !soloBold) skip.add(solo.name);
  }
  // きのうシェイクした色と同じにしない
  const d = parseKey(day);
  d.setDate(d.getDate() - 1);
  const prev = data.shakes && data.shakes[dateKey(d)];
  if (prev && prev.name) skip.add(prev.name);
  if (skip.has(c.name)) c = mixDayColor(m, col, deep, skip) || c;
  // たまに（約15%）、近い別の色（めずらしい色）。くじは日付で決まるので、シェイクしなおしても同じ
  if (dayRand(day, "lucky") < DAY_COLOR_LUCKY) {
    const lucky = luckyNeighbor(c, skip, dayRand(day, "pick"));
    if (lucky) c = { ...lucky, mixed: c.mixed, lucky: true };
  }
  return c;
}

// ---------- たまに出る「めずらしい色」（12/5） ----------
const DAY_COLOR_LUCKY = 0.15;   // めずらしい色が出る確率
const LUCKY_NEAR = 0.09;        // 「近い色」のはんい（これより遠い色にはならない）
// 出る組み合わせがとても少ない色は、めずらしい色のくじで出やすく（3倍）
const LUCKY_BOOST = new Set(["ラズベリー", "ラムネ", "アクアブルー", "ライラック", "オーキッドピンク", "スノーピンク", "マンゴーシャーベット", "ウォーターブルー", "バイオレット", "パステルライラック", "ペリウィンクル", "ラベンダーミルク", "キャンディパープル"]);
// 日付から決まる 0〜1 の数（同じ日・同じ名前なら、いつも同じ）
function dayRand(day, salt) {
  let h = 2166136261;
  for (const ch of day + ":" + salt) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
// まざった色に近い色（いまの色のつぎに近い3つまで）から、1つえらぶ。こい色の日はこい色から、うすい色の日はうすい色から
function luckyNeighbor(c, skip, r) {
  const base = rgbToOklab(hexToRgb(c.mixed || c.hex));
  const bold = DAY_COLORS.some((x) => x.name === c.name && x.bold);
  const near = DAY_COLORS.map((x, i) => {
    const [L2, a2, b2] = DAY_COLORS_LAB[i];
    return { x, d: Math.sqrt((base[0] - L2) ** 2 * 0.5 + ((base[1] - a2) ** 2 + (base[2] - b2) ** 2) * 1.6) };
  })
    .filter(({ x, d }) => x.name !== c.name && !skip.has(x.name) && !!x.bold === bold && d <= LUCKY_NEAR)
    .sort((p, q) => p.d - q.d)
    .slice(0, 3);
  if (!near.length) return null;
  const w = near.map(({ x }) => (LUCKY_BOOST.has(x.name) ? 3 : 1));
  let t = r * w.reduce((s2, v) => s2 + v, 0);
  for (let i = 0; i < near.length; i++) if ((t -= w[i]) < 0) return near[i].x;
  return near[near.length - 1].x;
}
// シェイクして、そのあと記録が変わっていなければ、その色
function dayShake(day) {
  const s = data.shakes && data.shakes[day];
  return s && s.sig === daySig(day) ? s : null;
}
// シェイクできる日：きのうより前の日、または「今日はおしまい」を押した今日
const canShakeDay = (day) => day < dateKey() || !!(data.closed && data.closed[day]);

if (typeof module !== "undefined") module.exports = { DAY_COLORS, DAY_COLORS_LAB, mixDayColor, rgbToOklab, hexToRgb };
