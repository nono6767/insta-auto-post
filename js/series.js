// =========================================================
// ★ ガチャのシリーズの設定（新しいシリーズは、ここに1つ足すだけ）
//
// 新しいシリーズを足すとき
//   1) チャームの画像（WebP・背景は透明）を charms/シリーズのid/ フォルダに入れる
//      例：charms/neko/h00.webp, charms/neko/h01.webp …
//   2) 下の SERIES_LIST に、シリーズを1つ書き足す（いちばん下の「ひな形」をコピーすると楽）
//   3) sw.js の CODE_VERSION を1つ上げる（スマホに新しい版が届く）
//
// ピックアップ（確率アップ）の期間
//   pickups: [{ start: "開始日", end: "終了日" }]  … end を書かないと、開始日から1週間（7日間）
//   ・同時に開催されるピックアップは、最大 GACHA.maxPickups（2つ）まで（重なったときは、開始日が新しいものを優先）
//   ・期間が終わったシリーズは、自動で「いろいろガチャ」に入る（いつでも引ける）
//   ・終わったシリーズをもう一度ピックアップしたいときは、pickups にもう1つ期間を足す
//     （2つ目からは自動で「復刻」になる。revival: true / false で決めることもできる）
//
// リボンのシリーズ：type: "ribbon" を書くと、ガチャ画面の「リボン」のほうに出る（ピックアップ・予告・復刻・いろいろリボンも同じしくみ）
//   チャームは、リボンなら kind: "ribbon"・place: "neck"・band（首に巻く帯の位置）を書く
// 予告：開始の2週間前から、ガチャの画面に「ピックアップ予告」が出る（チャームはシルエット）。出したくないシリーズは preview: false
//
// チャーム1つの書き方
//   { id: "h00", name: "チャームの名前" }
//   ・レア度（grade）：書かないと「ノーマル」。grade: "super"（スーパーレア・いちばんレア）／ grade: "rare"（レア）
//     レアほどガチャで出にくい（出やすさは下の GRADES の weight）。ガチャの画面では「SR」「R」「N」、付け替え画面では背景の色でわかる
//   ・画像は charms/シリーズのid/ の「id.webp」（ちがう名前なら file: "xxx.webp"）
//   ・つけ方（place）を書かないと「首のチェーンから下げる」。リボンは place: "neck", pw: 58, pa: 0.2
//   ・マルカン（上の輪）が絵のまん中にないときは ring: 0.15 のように、輪の横の位置（左はし0〜右はし1）を書く（チェーンにつながって見えるように）
//   ・w・h（画像の大きさ）は書かなくてもOK（アプリが読みこんだときに測る）
//   ・id は、ほかのチャームとかぶらない英数字にする（持っているチャームの記録に使う）
// =========================================================

const SERIES_LIST = [
  {
    id: "rosegarden",
    name: "うさぎのひみつのバラ園シリーズ",
    gachaName: "バラ園ガチャ",
    catch: "白うさぎがまもる、ひみつの花園のバラたち",
    color: "#e8a0b4",
    pickups: [{ start: "2026-11-06", end: "2026-11-12" }], // 公開ずみ（いろいろガチャで引ける）
    charms: [
      { id: "d00", name: "バラ園のレースメダル", w: 115, h: 160 },
      { id: "d01", name: "朝つゆのバラ", w: 77, h: 160 },
      { id: "d02", name: "まっ赤な約束のバラ", w: 92, h: 160 },
      { id: "d03", name: "バラ園の金のハート", w: 113, h: 160 },
      { id: "d04", name: "のびやかなバラのつる", w: 62, h: 160 },
      { id: "d05", name: "思い出のバラのロケット", w: 118, h: 160 },
      { id: "d06", name: "ひみつの花園の門", w: 96, h: 160, grade: "rare" },
      { id: "d07", name: "うさぎのじょうろ", w: 106, h: 160, grade: "rare" },
      { id: "d08", name: "バラ園の白うさぎ", w: 91, h: 160, grade: "super" },
      { id: "e08", name: "バラとリボンのしずく", w: 90, h: 160 },
    ],
  },
  {
    id: "quixote",
    name: "情熱のドン・キホーテシリーズ",
    gachaName: "ドン・キホーテガチャ",
    catch: "バレエ『ドン・キホーテ』。スペインの広場に、恋と情熱のリズム",
    color: "#c9575a",
    pickups: [{ start: "2026-11-13", end: "2026-11-19" }], // 公開ずみ（いろいろガチャで引ける）
    charms: [
      { id: "f00", name: "キトリの情熱の扇", w: 143, h: 160, grade: "super" },
      { id: "f01", name: "広場のタンバリン", w: 115, h: 160 },
      { id: "f02", name: "恋のカスタネット", w: 114, h: 160 },
      { id: "f03", name: "キトリのバラの髪かざり", w: 160, h: 154 },
      { id: "f04", name: "騎士の誓いの剣", w: 46, h: 160 },
      { id: "f05", name: "ドゥルシネアの赤いハート", w: 84, h: 146, grade: "rare" },
      { id: "f06", name: "ドン・キホーテのかぶと", w: 97, h: 160 },
      { id: "f07", name: "バルセロナのショール", w: 127, h: 160 },
      { id: "f08", name: "ラ・マンチャの風車", w: 90, h: 160, grade: "rare" },
      { id: "f09", name: "セレナーデのギター", w: 77, h: 160 },
    ],
  },
  {
    id: "wanko",
    name: "わんこと流れ星の夜シリーズ",
    gachaName: "わんこと流れ星ガチャ",
    catch: "ふわふわのわんこと、キラキラのほね",
    color: "#c9a07a",
    pickups: [{ start: "2026-11-20", end: "2026-11-26" }],
    charms: [
      { id: "g00", name: "わんこのハートロケット", w: 160, h: 152, grade: "super", scale: 1.12 }, // 目玉なので少し大きめ
      { id: "g01", name: "きらめく宝石の肉球", w: 147, h: 160, grade: "rare", scale: 0.78 }, // 小ぶりに
      { id: "g02", name: "星空クリスタルのほね", w: 103, h: 160 },
      { id: "g03", name: "流れ星のほね", w: 156, h: 160, grade: "rare" },
      { id: "g04", name: "天使のしずく羽根", w: 86, h: 160 },
      { id: "g05", name: "わんこの思い出アルバム", w: 134, h: 160 },
      { id: "g06", name: "ないしょのほね小瓶", w: 94, h: 160 },
    ],
  },
  {
    id: "ballet",
    name: "はじめてのトウシューズシリーズ",
    gachaName: "トウシューズガチャ",
    catch: "トウシューズとチュチュで、くるっと一回転",
    color: "#e79ab6",
    pickups: [{ start: "2026-11-20", end: "2026-11-22" }], // 11/23からベルサイユが始まるので、今日（11/22）まで
    charms: [
      { id: "e00", name: "はじめてのトウシューズ", w: 105, h: 160, grade: "super" },
      { id: "e01", name: "さくら色のチュチュ", w: 152, h: 160, grade: "rare" },
      { id: "e02", name: "プリマのティアラ", w: 133, h: 125, grade: "rare" },
      { id: "e03", name: "白鳥の湖", w: 122, h: 156 },
      { id: "e04", name: "ラベンダーの夢チュチュ", w: 160, h: 151 },
      { id: "e05", name: "くるくるプリマ", w: 131, h: 192 },
      { id: "e06", name: "月夜のトウシューズ", w: 45, h: 160 },
      { id: "e07", name: "星に願うトウシューズ", w: 126, h: 160 },
    ],
  },
  {
    id: "versailles",
    name: "ベルサイユの王妃シリーズ",
    gachaName: "ベルサイユガチャ",
    catch: "マリー・アントワネットのティータイムと、きらめくロココ",
    color: "#8fb3e0",
    pickups: [{ start: "2026-11-23" }], // 1週間（11/23〜11/29）
    charms: [
      { id: "i06", name: "王妃のカメオ", w: 93, h: 160, grade: "super" },
      { id: "i05", name: "王妃のパールネックレス", w: 127, h: 160, grade: "super" },
      { id: "i03", name: "王妃の空色ドレス", w: 160, h: 148, grade: "rare", ring: 0.62 },
      { id: "i04", name: "セーヴル焼きの宝石箱", w: 96, h: 160, grade: "rare" },
      { id: "i01", name: "宮殿の黄金ハープ", w: 61, h: 160, grade: "rare", ring: 0.15 },
      { id: "i02", name: "舞踏会のロココ扇", w: 160, h: 120 },
      { id: "i00", name: "王妃のティータイム", w: 160, h: 132 },
      { id: "i07", name: "ヴェルサイユの椅子", w: 95, h: 160, ring: 0.33, tail: [0.42, 0.74] }, // tail：下にチャームをつなげるとき、チェーンが出る場所（座面の下）
    ],
  },

  {
    id: "nutcracker",
    name: "くるみ割り人形シリーズ",
    gachaName: "くるみ割り人形ガチャ",
    catch: "12時の鐘で魔法がかかる、クリスマスイブの夢の国",
    color: "#c8475a",
    // scale：上の丸カンの大きさが、どのチャームでも同じに見えるように合わせた大きさ（11/29。全体に小さめ）
    pickups: [{ start: "2026-11-30", end: "2026-12-13" }], // 2週間（23種と多いので）。ベルサイユのあと
    charms: [
      { id: "m00", name: "クララの夢みるネグリジェ", w: 141, h: 160, grade: "super", scale: 0.89 },
      { id: "m06", name: "真夜中のくるみ割り人形", w: 57, h: 160, grade: "super", scale: 0.74 },
      { id: "m07", name: "お菓子の国の金平糖ポット", w: 92, h: 160, grade: "rare", scale: 0.66 },
      { id: "m08", name: "雪の精のきらめき結晶", w: 108, h: 160, grade: "rare", scale: 0.78 },
      { id: "m09", name: "お菓子の国の回転木馬", w: 96, h: 160, grade: "rare", scale: 0.67 },
      { id: "m05", name: "真夜中12時の柱時計", w: 71, h: 160, scale: 0.71 },
      { id: "m03", name: "お菓子の国のキャンディケイン", w: 78, h: 160, ring: 0.48, tail: [0.48, 0.12], scale: 0.55 },
      { id: "m01", name: "お菓子の国へのソリ", w: 160, h: 126, ring: 0.73, scale: 0.72 },
      { id: "m02", name: "ネズミ王様の王冠", w: 159, h: 160, scale: 0.8 },
      { id: "m04", name: "聖夜のクリスマスツリー", w: 96, h: 160, scale: 0.67 },
      // 11/29 追加（tail：下にチャームをつなげたとき、チェーンは上の輪のすぐ下から、うしろを通ってまっすぐ下へ）
      { id: "m13", name: "くるみ割り人形のスノードーム", w: 102, h: 160, grade: "super", scale: 0.76 },
      { id: "m14", name: "金色の大きな魔法のくるみ", w: 144, h: 160, grade: "rare", scale: 0.72 },
      { id: "m16", name: "クララの魔法の鍵", w: 129, h: 160, grade: "rare", ring: 0.54, tail: [0.54, 0.08], scale: 0.82 },
      { id: "m19", name: "雪の女王の氷の宮殿", w: 121, h: 160, grade: "rare", scale: 0.83 },
      { id: "m22", name: "夢の国への扉", w: 116, h: 160, grade: "rare", scale: 0.63 },
      { id: "m15", name: "ドロッセルマイヤーのシルクハット", w: 160, h: 147, scale: 0.73 },
      { id: "m10", name: "おもちゃの兵隊の太鼓", w: 98, h: 160, scale: 0.63 },
      { id: "m11", name: "ピンクリボンのリース", w: 133, h: 160, tail: [0.5, 0.12], scale: 0.79 },
      { id: "m12", name: "イブのプレゼント", w: 108, h: 160, scale: 0.71 },
      { id: "m17", name: "王室紋章入りの盾", w: 136, h: 160, scale: 0.84 },
      { id: "m18", name: "雪の森のランタン", w: 123, h: 160, scale: 0.8 },
      { id: "m20", name: "クリスマスの暖炉", w: 160, h: 148, scale: 0.74 },
      { id: "m21", name: "ジンジャーブレッドハウス", w: 148, h: 160, scale: 0.77 },
    ],
  },
  {
    id: "kitten",
    name: "ふわふわ子猫シリーズ",
    gachaName: "子猫ガチャ",
    catch: "ころころ、ふわふわ。子猫たちのおへやへようこそ",
    color: "#e9b48f",
    pickups: [{ start: "2026-11-27", end: "2026-12-10" }], // 2週間（22種と多いので）
    charms: [
      { id: "n00", name: "くまさんとおひるねの子猫", w: 139, h: 160, grade: "super" },
      { id: "n01", name: "ぴったりふたご子猫", w: 158, h: 160, grade: "super" },
      { id: "n02", name: "まっしろさん", w: 110, h: 160, grade: "rare", ring: 0.56 },
      { id: "n03", name: "ダンボールの秘密基地", w: 154, h: 160, grade: "rare" },
      { id: "n04", name: "けいとあそび", w: 154, h: 160, grade: "rare", ring: 0.72 },
      { id: "n05", name: "ねずみハンター", w: 88, h: 160, grade: "rare", ring: 0.55 },
      { id: "n06", name: "すやすやこねこ", w: 160, h: 149, ring: 0.54 },
      { id: "n07", name: "子猫とおもちゃたいむ", w: 141, h: 160, ring: 0.56 },
      { id: "n08", name: "へそてんみけ", w: 97, h: 160, ring: 0.68 },
      { id: "n09", name: "のびのびあくび", w: 160, h: 155, ring: 0.55, tail: [0.55, 0.84] },
      { id: "n10", name: "猫の手も借りたい", w: 96, h: 160 },
      { id: "n11", name: "けづくろい", w: 115, h: 160 },
      { id: "n12", name: "ごきげんしっぽさん", w: 133, h: 160, ring: 0.44 },
      { id: "n13", name: "おはよう子猫", w: 116, h: 160, ring: 0.41 },
      { id: "n14", name: "立候補さん", w: 90, h: 160 },
      { id: "n15", name: "おすわり子猫", w: 98, h: 160, ring: 0.56 },
      { id: "n16", name: "ミルクの哺乳びん", w: 72, h: 160 },
      { id: "n17", name: "ふかふかねこベッド", w: 160, h: 156 },
      { id: "n18", name: "羽根つきねこじゃらし", w: 141, h: 160, ring: 0.55, tail: [0.55, 0.14] },
      { id: "n19", name: "カリカリごはん皿", w: 160, h: 142 },
      { id: "n20", name: "ピンクの毛糸玉", w: 124, h: 160, ring: 0.44, tail: [0.44, 0.82] },
      { id: "n21", name: "ピンクのキャットタワー", w: 108, h: 160 },
    ],
  },
  {
    // 子猫ガチャといっしょに出るリボン
    id: "kribbon",
    type: "ribbon",
    name: "子猫のおめかしリボン",
    gachaName: "おめかしリボン",
    catch: "お出かけ前に、ちょこんとひと結び",
    color: "#f1b8c8",
    pickups: [{ start: "2026-11-27", end: "2026-12-10" }],
    charms: [
      { id: "kr2", name: "ミルクレースのおめかしリボン", w: 160, h: 138, place: "neck", pw: 56, pa: 0.25, kind: "ribbon", grade: "rare" },
      { id: "kr0", name: "そらいろサテンのおめかしリボン", w: 160, h: 155, place: "neck", pw: 56, pa: 0.22, kind: "ribbon" },
      { id: "kr1", name: "いちごミルクのほそリボン", w: 160, h: 155, place: "neck", pw: 56, pa: 0.2, kind: "ribbon" },
      // 12/3 追加
      { id: "kr4", name: "ミルクティーの肉球ししゅうリボン", w: 200, h: 171, place: "neck", pw: 56, pa: 0.3, pc: 0.5, kind: "ribbon", grade: "super" },
      { id: "kr3", name: "隠れ猫のいちごギンガム", w: 200, h: 160, place: "neck", pw: 56, pa: 0.32, pc: 0.5, kind: "ribbon" },
      { id: "kr6", name: "隠れ猫のミントギンガム", w: 200, h: 180, place: "neck", pw: 56, pa: 0.3, pc: 0.5, kind: "ribbon" },
      { id: "kr7", name: "隠れ猫のレモンギンガム", w: 200, h: 176, place: "neck", pw: 56, pa: 0.36, pc: 0.32, kind: "ribbon" },
      { id: "kr5", name: "そらいろ肉球スタンプのほそリボン", w: 177, h: 200, place: "neck", pw: 56, pa: 0.38, pc: 0.3, kind: "ribbon" },
    ],
  },
  {
    id: "teaparty",
    name: "くまさんのアフタヌーンティーシリーズ",
    gachaName: "くまのお茶会ガチャ",
    catch: "ぬいぐるみのくまさんが開く、午後のちいさなお茶会",
    color: "#d9a27a",
    // scale：上の丸カンの大きさが、どのチャームでも同じに見えるように合わせた大きさ
    pickups: [{ start: "2026-12-11", end: "2026-12-24" }], // 2週間（22種と多いので）。子猫ガチャ（〜12/10）が終わったら。予告は2週間前から自動で出る
    charms: [
      { id: "t14", name: "おもてなしのくまさん", w: 113, h: 160, grade: "super", scale: 0.8 },
      { id: "t03", name: "ティーカップのくまさん", w: 130, h: 160, grade: "super", scale: 0.75 },
      { id: "t10", name: "パティシエのくまさん", w: 92, h: 160, grade: "rare", scale: 0.76 },
      { id: "t15", name: "ソファでくつろぐくまさん", w: 113, h: 160, grade: "rare", scale: 0.73 },
      { id: "t18", name: "おひるねくまさん", w: 160, h: 130, grade: "rare", scale: 0.73 },
      { id: "t08", name: "ケーキドームのくまさん", w: 109, h: 160, grade: "rare", scale: 0.72 },
      { id: "t09", name: "くまクッキーのびん", w: 115, h: 160, grade: "rare", scale: 0.74 },
      { id: "t02", name: "スコーンのケーキスタンド", w: 116, h: 160, grade: "rare", scale: 0.74 },
      { id: "t00", name: "ティータイムのくまさん", w: 104, h: 160, scale: 0.7 },
      { id: "t01", name: "バラのティーポット", w: 149, h: 160, scale: 0.66 },
      { id: "t11", name: "バラのティーカップ", w: 146, h: 160, scale: 0.68 },
      { id: "t04", name: "うしろ姿のくまさん", w: 99, h: 160, scale: 0.68 },
      { id: "t05", name: "くまのカメオリボン", w: 160, h: 158, scale: 0.65 },
      { id: "t06", name: "いちごパフェとくまさん", w: 93, h: 160, scale: 0.66 },
      { id: "t07", name: "マカロンとくまさん", w: 149, h: 160, scale: 0.63 },
      { id: "t13", name: "マカロンだいすきくまさん", w: 110, h: 160, scale: 0.72 },
      { id: "t12", name: "いちごのロールケーキ", w: 144, h: 160, scale: 0.65 },
      { id: "t16", name: "ハートのアイシングクッキー", w: 129, h: 160, scale: 0.78 },
      { id: "t17", name: "おみやげのプレゼント", w: 126, h: 160, scale: 0.77 },
      { id: "t19", name: "はちみつくまのびん", w: 126, h: 160, scale: 0.61 },
      { id: "t20", name: "くまのマドレーヌ", w: 101, h: 160, scale: 0.55 },
      { id: "t21", name: "お茶会の招待状", w: 94, h: 160, scale: 0.59 },
    ],
  },
  {
    // 12/2 追加：くまのお茶会ガチャといっしょに出るリボン（名前は仮）
    id: "jewelribbon",
    paused: true, // 12/18 入れかえるので、いったんガチャから外す（引いたリボンはそのまま）。もどすときはこの行を消す
    type: "ribbon",
    name: "魔法の宝石リボン",
    gachaName: "宝石リボン",
    catch: "がんばったあなたにきらめく、魔法の宝石のリボン",
    color: "#c79cf2",
    pickups: [{ start: "2026-12-11", end: "2026-12-24" }],
    charms: [
      { id: "jr0", name: "ときめきハートの宝石リボン", w: 170, h: 100, place: "neck", big: 88, pa: 0.14, pc: 0.504, kind: "ribbon", grade: "rare" },
      { id: "jr1", name: "月あかりのムーンストーンリボン", w: 170, h: 100, place: "neck", big: 88, pa: 0.14, pc: 0.496, kind: "ribbon", grade: "rare" },
      { id: "jr2", name: "氷の結晶のダイヤリボン", w: 170, h: 100, place: "neck", big: 88, pa: 0.14, pc: 0.489, kind: "ribbon" },
      { id: "jr3", name: "すみれハートの宝石リボン", w: 170, h: 87, place: "neck", big: 88, pa: 0.14, pc: 0.498, kind: "ribbon" },
      { id: "jr4", name: "願い星のスターリボン", w: 170, h: 87, place: "neck", big: 88, pa: 0.14, pc: 0.49, kind: "ribbon", grade: "super" },
      { id: "jr5", name: "人魚の涙のアクアリボン", w: 170, h: 91, place: "neck", big: 88, pa: 0.14, pc: 0.489, kind: "ribbon" },
      { id: "jr6", name: "森の妖精のエメラルドリボン", w: 170, h: 92, place: "neck", big: 88, pa: 0.14, pc: 0.493, kind: "ribbon" },
      { id: "jr7", name: "夕やけのトパーズリボン", w: 170, h: 93, place: "neck", big: 88, pa: 0.14, pc: 0.49, kind: "ribbon" },
      { id: "jr8", name: "情熱のルビーハートリボン", w: 170, h: 92, place: "neck", big: 88, pa: 0.14, pc: 0.491, kind: "ribbon", grade: "rare" },
      { id: "jr9", name: "はちみつハートのシトリンリボン", w: 170, h: 90, place: "neck", big: 88, pa: 0.14, pc: 0.493, kind: "ribbon" },
      { id: "jr10", name: "夜明けのアメジストリボン", w: 170, h: 92, place: "neck", big: 88, pa: 0.14, pc: 0.495, kind: "ribbon" },
    ],
  },
  {
    // 12/3 子猫のおめかしリボンからはずした。あとで、くるみ割り人形のシリーズのリボンとして出す（それまでは引けない・予告も出さない）
    // id は kr8 のまま（もう持っている人がいても、なくならないように）
    id: "nutribbon",
    type: "ribbon",
    name: "クララのクリスマスリボン",
    gachaName: "クララのクリスマスリボン",
    catch: "",
    color: "#c8475a",
    preview: false,
    pickups: [{ start: "2026-12-06", end: "2026-12-13" }], // くるみ割り人形ガチャ（〜12/13）といっしょに終わる
    charms: [
      { id: "kr8", rfx: "sheer", name: "クララの夢チュール", w: 200, h: 196, place: "neck", pw: 56, pa: 0.3, pc: 0.5, kind: "ribbon", grade: "super" },
      // 12/6 追加（名前・レア度は 12/6 に決まった）
      { id: "nr1", name: "お菓子の国キャンディケイン", w: 200, h: 191, place: "neck", band: [0.63, 0.25, 0.58], kind: "ribbon", scale: 0.9, bottleScale: { star: 0.889 }, clip: { heart: [22, 34, 66] } },
      { id: "nr2", name: "クリスマスイブひいらぎ", w: 200, h: 183, place: "neck", band: [0.28, 0.29, 0.56], kind: "ribbon", scale: 1.1, bottleScale: { star: 0.727 } },
      { id: "nr3", name: "クリスマスクッキーリボン", w: 200, h: 150, place: "neck", band: [0.65, 0.33, 0.62], kind: "ribbon", scale: 0.9, bottleScale: { star: 0.889 } },
      { id: "nr4", name: "クララのドレスレース", w: 178, h: 200, place: "neck", pw: 56, pa: 0.22, pc: 0.5, kind: "ribbon" },
      { id: "nr5", name: "くるみ割り王子ベルベット", w: 200, h: 168, place: "neck", pw: 56, pa: 0.3, pc: 0.5, kind: "ribbon" , grade: "rare" },
      { id: "nr6", name: "こんぺいとうの精リボン", w: 200, h: 194, place: "neck", pw: 56, pa: 0.26, pc: 0.5, kind: "ribbon" , grade: "rare" },
      { id: "nr7", name: "雪の精のスノーフレークリボン", w: 199, h: 200, place: "neck", pw: 56, pa: 0.25, pc: 0.5, kind: "ribbon" , grade: "rare" },
      { id: "nr8", name: "真夜中の時計リボン", w: 200, h: 170, place: "neck", pw: 56, pa: 0.33, pc: 0.5, kind: "ribbon" },
    ],
  },
  {
    id: "organza",
    type: "ribbon",
    name: "たっぷりオーガンジーリボン",
    gachaName: "オーガンジーリボン",
    catch: "ふんわり透ける、たっぷりのオーガンジー",
    color: "#c9b8ef",
    pickups: [{ start: "2026-11-24", end: "2026-11-24" }], // ピックアップはなし。リボンガチャに入っている（公開ずみ）
    charms: [
      { id: "og0", name: "ラベンダーのオーガンジーリボン", file: "g0.webp", w: 170, h: 120, place: "neck", big: 88, pa: 0.12, pc: 0.525, kind: "ribbon" },
      { id: "og1", name: "さくらのオーガンジーリボン", file: "g1.webp", w: 170, h: 133, place: "neck", big: 88, pa: 0.12, pc: 0.495, kind: "ribbon", grade: "super" },
      { id: "og2", name: "そらいろのオーガンジーリボン", file: "g2.webp", w: 170, h: 124, place: "neck", big: 88, pa: 0.12, pc: 0.445, kind: "ribbon" },
      { id: "og3", name: "シャンパンのオーガンジーリボン", file: "g3.webp", w: 170, h: 128, place: "neck", big: 88, pa: 0.12, pc: 0.465, kind: "ribbon" },
      { id: "og4", name: "ミントのオーガンジーリボン", file: "g4.webp", w: 170, h: 131, place: "neck", big: 88, pa: 0.12, pc: 0.45, kind: "ribbon" },
      { id: "og5", name: "すみれのオーガンジーリボン", file: "g5.webp", w: 170, h: 159, place: "neck", big: 88, pa: 0.12, pc: 0.42, kind: "ribbon", grade: "rare" },
      { id: "og6", name: "ブルーのオーガンジーリボン", file: "g6.webp", w: 170, h: 132, place: "neck", big: 88, pa: 0.12, pc: 0.495, kind: "ribbon" },
      { id: "og7", name: "コーラルのオーガンジーリボン", file: "g7.webp", w: 170, h: 131, place: "neck", big: 88, pa: 0.12, pc: 0.425, kind: "ribbon" },
      { id: "og8", name: "はちみつのオーガンジーリボン", file: "g8.webp", w: 170, h: 135, place: "neck", big: 88, pa: 0.12, pc: 0.45, kind: "ribbon", grade: "rare" },
    ],
  },
  {
    // ドン・キホーテのリボン（公開ずみ。いろいろリボンで引ける）
    id: "qribbon",
    type: "ribbon",
    name: "情熱のドン・キホーテリボン",
    gachaName: "ドン・キホーテリボン",
    catch: "キトリの情熱をまとう、深紅のリボン",
    color: "#c9575a",
    pickups: [{ start: "2026-11-13", end: "2026-11-19" }],
    charms: [
      { id: "f10", name: "キトリの黒レースリボン", w: 154, h: 160, place: "neck", pw: 60, pa: 0.2, kind: "ribbon", grade: "rare", rfx: "lace" },
      { id: "f11", name: "ドゥルシネアの金刺繍リボン", w: 107, h: 160, place: "neck", pw: 54, pa: 0.16, kind: "ribbon", grade: "rare" },
    ],
  },
  {
    // リボンのシリーズ（type: "ribbon"）：ガチャ画面の「リボン」のほうに出る。チャームのガチャには入らない
    id: "vribbon",
    type: "ribbon",
    name: "ベルサイユの王妃のリボン",
    gachaName: "ベルサイユリボン",
    catch: "金のレースでふちどった、王妃のためのリボン",
    color: "#e9b8c8",
    pickups: [{ start: "2026-11-23" }], // 1週間（11/23〜11/29）。終わったら「いろいろリボン」へ
    charms: [
      { id: "l00", name: "トリアノンの空色リボン", w: 170, h: 155, place: "neck", band: [0.672, 0.207, 0.486], kind: "ribbon", scale: 0.86, lift: 2.5 },
      { id: "l01", name: "王妃のさくらリボン", w: 163, h: 147, place: "neck", band: [0.682, 0.210, 0.470], kind: "ribbon", scale: 0.86, lift: 2.5 },
      { id: "l02", name: "ミルクティーのレースリボン", w: 155, h: 143, place: "neck", band: [0.677, 0.225, 0.468], kind: "ribbon", scale: 0.86, lift: 2.5 },
      { id: "l03", name: "ロココの花がらリボン", w: 170, h: 152, place: "neck", band: [0.688, 0.218, 0.462], kind: "ribbon", scale: 0.86, lift: 2.5, grade: "rare" },
      { id: "l04", name: "プチ・トリアノンのバラリボン", w: 170, h: 151, place: "neck", band: [0.688, 0.220, 0.462], kind: "ribbon", scale: 0.86, lift: 2.5, grade: "super" },
      { id: "l05", name: "ベルサイユのローズリボン", w: 170, h: 152, place: "neck", band: [0.688, 0.202, 0.452], kind: "ribbon", scale: 0.86, lift: 2.5, grade: "rare" },
    ],
  },
  {
    // 12/13 追加：バレエ『白鳥の湖』
    id: "swanlake",
    name: "白鳥の湖シリーズ",
    gachaName: "白鳥の湖ガチャ",
    catch: "月夜の湖で踊る、白鳥のオデットと黒鳥のオディール",
    color: "#9db4dc",
    // scale：上の丸カンの大きさが、どのチャームでも同じに見えるように合わせた大きさ
    pickups: [{ start: "2026-12-14", end: "2026-12-27" }], // 2週間。くるみ割り人形（〜12/13）が終わった次の日から
    charms: [
      { id: "s09", name: "白鳥と黒鳥のハート", w: 160, h: 157, grade: "super", ring: 0.47, scale: 0.65 },
      { id: "s10", name: "白鳥のオルゴール", w: 142, h: 160, grade: "rare", ring: 0.38, scale: 0.65 },
      { id: "s00", name: "白鳥の女王オデット", w: 135, h: 160, grade: "rare", ring: 0.42, scale: 0.8 },
      { id: "s01", name: "悪魔の娘オディール", w: 130, h: 160, grade: "rare", ring: 0.47, scale: 0.8 },
      { id: "s05", name: "オディールの黒いチュチュ", w: 160, h: 160, grade: "super", scale: 0.7 },
      { id: "s11", name: "白鳥のティアラ", w: 160, h: 132, grade: "rare", scale: 0.64 },
      { id: "s04", name: "白鳥の湖のスノードーム", w: 83, h: 160, grade: "rare", scale: 0.74 },
      { id: "s06", name: "オデットの白いチュチュ", w: 156, h: 160, grade: "super", scale: 0.7 },
      { id: "s07", name: "月夜の湖", w: 151, h: 160, scale: 0.65 },
      { id: "s08", name: "踊るプリマのカメオ", w: 108, h: 160, scale: 0.68 },
      { id: "s12", name: "湖に浮かぶ白鳥のメダイユ", w: 83, h: 160, scale: 0.78 },
      { id: "s13", name: "そらいろリボンのスノードーム", w: 90, h: 160, scale: 0.78 },
      { id: "s03", name: "白鳥のひとひらの羽根", w: 113, h: 160, ring: 0.47, scale: 0.7 },
      { id: "s02", name: "宮廷道化師のぼうし", w: 151, h: 160, scale: 0.72 },
      // 12/13 追加
      { id: "s15", name: "仮面舞踏会のマスク", w: 160, h: 153, grade: "rare", ring: 0.43, scale: 0.65 },
      { id: "s14", name: "花嫁候補の扇", w: 147, h: 160, grade: "rare", scale: 0.66 },
      { id: "s16", name: "白と青のバラのコサージュ", w: 132, h: 160, grade: "rare", scale: 0.65 },
      { id: "s17", name: "白い花の花冠", w: 103, h: 160, scale: 0.69 },
      { id: "s18", name: "永遠の愛を誓うリボン", w: 105, h: 160, scale: 0.67 },
      { id: "s19", name: "オデットに捧げるすずらん", w: 102, h: 160, ring: 0.47, scale: 0.7 },
      { id: "s20", name: "すみれ色の宝石の羽根かざり", w: 113, h: 160, ring: 0.53, scale: 0.7 },
    ],
  },
  // ---- ひな形（コピーして、// を消して使う） ----
  // {
  //   id: "neko",                       // 英字（画像のフォルダ名）
  //   name: "ネコシリーズ",              // シリーズの名前
  //   gachaName: "ネコガチャ",           // ガチャのタブの名前（書かないと「◯◯ガチャ」）
  //   catch: "ねこと毛糸のチャーム",      // バナーのひとこと
  //   color: "#b8a0d8",                 // バナーの色
  //   pickups: [{ start: "2027-01-05" }], // 開始日（終了日を書かないと1週間）
  //   charms: [
  //     { id: "h00", name: "ねこの顔" },
  //     { id: "h01", name: "毛糸玉" },
  //   ],
  // },
];

// ---------- ここから下は、しくみ（ふだんは直さなくてOK） ----------

// ★ レア度（出やすさ weight は、ノーマルを1としたとき）
const GRADES = {
  super: { label: "スーパーレア", short: "SR", weight: 0.35 },
  rare: { label: "レア", short: "R", weight: 0.65 },
};
const gradeOf = (c) => (c && GRADES[c.grade] ? c.grade : null);
const gradeWeight = (c) => (gradeOf(c) ? GRADES[c.grade].weight : 1);
// ガチャの画面で出す「SR」「R」「N」（付け替え画面では出さず、背景の色だけ）
const gradeBadge = (c) => {
  const g = gradeOf(c);
  return g ? `<span class="grade-badge grade-${g}" aria-label="${GRADES[g].label}">${GRADES[g].short}</span>` : `<span class="grade-badge grade-normal" aria-label="ノーマル">N</span>`;
};

const PICKUP_DAYS = 7; // end を書かないときの期間
function addDaysKey(key, n) {
  const [y, m, d] = key.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

// ピックアップの一覧（開始日の順）。2つ目からの期間は「復刻」
// paused: true のシリーズは、ガチャから外す（ピックアップ・いろいろガチャ・かけら交換・予告に出ない）。もう引いたチャームはそのまま使える
const SERIES_PICKUPS = SERIES_LIST.filter((s) => !s.paused).flatMap((s) =>
  (s.pickups || []).map((p, i) => ({
    series: s.id,
    start: p.start,
    end: p.end || addDaysKey(p.start, PICKUP_DAYS - 1),
    revival: p.revival ?? i > 0,
  }))
).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

// シリーズのチャームを、チャームの一覧（js/bigbottles.js の CHARMS）に足す
// レア順（スーパーレア → レア → ノーマル）に並べる。一覧の左はしから、レアなものが来るように
const GRADE_ORDER = { super: 0, rare: 1 };
for (const s of SERIES_LIST) {
  const sorted = (s.charms || []).map((c, i) => [c, i]).sort((a, b) => (GRADE_ORDER[a[0].grade] ?? 2) - (GRADE_ORDER[b[0].grade] ?? 2) || a[1] - b[1]).map(([c]) => c);
  for (const c of sorted) {
    if (CHARMS.some((x) => x.id === c.id)) continue; // id がかぶったら、あとのほうは使わない
    CHARMS.push({
      place: "hang",
      ...c,
      w: c.w || 160,
      h: c.h || 160,
      measure: !(c.w && c.h),
      series: s.id,
      src: `charms/${s.id}/${c.file || c.id + ".webp"}`,
    });
  }
}

// w・h を書かなかったチャームは、画像を読みこんで大きさを測る（アプリの画面でだけ）
if (typeof window !== "undefined") {
  const todo = CHARMS.filter((c) => c.measure);
  let left = todo.length;
  for (const c of todo) {
    const img = new Image();
    img.onload = img.onerror = () => {
      if (img.naturalWidth) (c.w = img.naturalWidth), (c.h = img.naturalHeight);
      c.measure = false;
      if (--left === 0 && typeof renderAll === "function") renderAll();
    };
    img.src = c.src;
  }
}
