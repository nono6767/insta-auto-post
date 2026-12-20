// オフラインでも開けて、通信量も少なくするしくみ（サービスワーカー）
//
// ・画像（N・瓶・棚の背景・アイコン）は、一度読み込んだらスマホに保存して、ずっとそれを使う。
//   アプリが新しい版になっても画像はダウンロードし直さない（画像を変えたときだけ IMAGE_VERSION を上げる）。
// ・プログラム（画面と動き）は、版ごとにまとめて保存して、そこから表示する。
//   新しい版が出たら（CODE_VERSION が変わったら）、プログラムの分だけダウンロードし直す。
// ・アプリを開くたびの通信は、新しい版があるかの確認（このファイル）だけ。
//
// ★ プログラムを直したら CODE_VERSION を、今ある画像を描き直したら IMAGE_VERSION を、必ず1つ上げる（描き直したファイルは下の IMAGE_UPDATED にも書く）。
//   （新しい画像を足しただけなら IMAGE_VERSION はそのまま。足した分だけダウンロードされる）
importScripts("js/bottles.js", "js/bigbottles.js", "js/series.js");
const CODE_VERSION = 485;
const IMAGE_VERSION = 26;
const CODE_CACHE = `n-app-cache-v${CODE_VERSION}`;
const IMAGE_CACHE = `n-app-images-v${IMAGE_VERSION}`;

const CODE_FILES = [
  "./",
  "index.html",
  "css/style.css",
  "js/character.js",
  "js/app.js",
  "js/meals.js",
  "js/body.js",
  "js/clothes.js",
  "js/posture-care.js",
  "js/posture.js",
  "js/savings.js",
  "js/bigbottles.js",
  "js/series.js",
  "js/shelf.js",
  "js/colors.js",
  "js/shake.js",
  "js/gacha.js",
  "js/shelf-theme.js",
  "js/quiz.js",
  "js/lines.js",
  "js/weather.js",
  "data/quiz-questions.json",
  "js/backup.js",
  "js/month.js",
  "js/news.js",
  "js/sfx.js",
  "js/bgm.js",
  "js/sound.js",
  "js/honki.js",
  "js/menu.js",
  "js/diet.js",
  "js/sweets.js",
  "js/review.js",
  "js/bottles.js",
  "manifest.webmanifest",
];
const IMAGE_FILES = [
  "img/shelf-bg.webp",
  "img/door-full.webp",
  "img/door-empty.webp",
  "img/guide/gacha-wide.webp",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  ...BOTTLES.flatMap((b) => [`bottles/${b.id}.webp`, `bottles/${b.id}-mask.webp`, `bottles/${b.shine || b.id + "-shine"}.webp`]),
  ...BIG_BOTTLES.flatMap((b) => [`big/${b.id}.webp`, `big/${b.id}-mask.webp`, ...(GEM_TOPS[b.id] ? [GEM_TOPS[b.id].src || `big/${b.id}-gem.webp`] : [])]),
  ...CHARMS.map((c) => charmSrc(c)),
];
const isImage = (path) => /\.(webp|png|jpe?g|gif|svg)$/i.test(path);

// 12/20 画像を描き直したときは IMAGE_VERSION を上げて、描き直したファイルを IMAGE_UPDATED に書く
//   ・IMAGE_UPDATED にない画像は、前の版で保存したものを新しい保存場所に写すだけ（ダウンロードしない）
//   ・IMAGE_UPDATED の画像と、まだ保存していない画像は、使うときに取りに行く
//   （前は、版が変わるたびに画像をぜんぶダウンロードし直していて、終わるまで新しい版に切りかわらなかった）
const IMAGE_UPDATED = ["big/round.webp", "big/heart.webp", "big/star.webp", "big/pear.webp", "big/pumpkin.webp", "big/tall.webp", "big/diamond.webp", "big/dome.webp", "big/drop.webp"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // プログラム：この版のものを、必ず最新でダウンロードして保存
      const code = await caches.open(CODE_CACHE);
      await code.addAll(CODE_FILES.map((f) => new Request(f, { cache: "reload" })));
      // 画像：前の版の保存分から、描き直していないものを写す（スマホの中だけで終わるので速い）
      const images = await caches.open(IMAGE_CACHE);
      const updated = new Set(IMAGE_UPDATED.map((f) => new URL(f, self.registration.scope).href));
      for (const k of await caches.keys()) {
        if (!k.startsWith("n-app-images-") || k === IMAGE_CACHE) continue;
        const old = await caches.open(k);
        for (const req of await old.keys()) {
          const u = new URL(req.url); u.search = "";
          if (updated.has(u.href) || (await images.match(req))) continue;
          const res = await old.match(req);
          if (res) await images.put(req, res);
        }
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    // このアプリの古い版の保存分だけ消す（同じサイトのほかのアプリのものは消さない）
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (k) =>
              (k.startsWith("n-app-cache-") && k !== CODE_CACHE) ||
              (k.startsWith("n-app-images-") && k !== IMAGE_CACHE) ||
              k.startsWith("n-undou-bin-")
          )
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
  // まだ保存していない画像は、うしろでゆっくり取っておく（終わらなくても、使うときに取りに行くので大丈夫）
  (async () => {
    const images = await caches.open(IMAGE_CACHE);
    for (const f of IMAGE_FILES) {
      try { if (!(await images.match(f))) await images.add(new Request(f, { cache: "no-cache" })); } catch (e) {}
    }
  })();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  if (isImage(url.pathname)) {
    // 画像：スマホに保存してあればそれを使う。なければ取りに行って保存
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (c) => {
        const hit = await c.match(req, { ignoreSearch: true });
        if (hit) return hit;
        const res = await fetch(req.url, { cache: "no-cache" }); // 描き直した画像も、古いものが出ないように確かめて取る
        if (res.ok) c.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // プログラム：この版で保存したものを使う。なければ取りに行って保存
  event.respondWith(
    caches.open(CODE_CACHE).then(async (c) => {
      const key = req.mode === "navigate" ? "./" : req;
      const hit = await c.match(key, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) c.put(req, res.clone());
        return res;
      } catch (e) {
        return (await c.match("./")) || Response.error();
      }
    })
  );
});
