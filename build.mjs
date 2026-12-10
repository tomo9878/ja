// games.json → docs/（GitHub Pages でそのまま公開できる静的サイト）
// 使い方: node build.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const ver = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 8);

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const data = JSON.parse(fs.readFileSync(path.join(root, "games.json"), "utf8"));
const out = path.join(root, "docs");
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, "style.css"), path.join(out, "style.css"));
fs.copyFileSync(path.join(root, "lightbox.js"), path.join(out, "lightbox.js"));

const STATUS = {
  public: ["公開中", "s-public"],
  wip: ["作業中", "s-wip"],
  private: ["個人用", "s-private"],
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const badge = (st) => `<span class="badge ${STATUS[st][1]}">${STATUS[st][0]}</span>`;

// 画像: assets/<slug>/cover.png があれば使う。スクショは assets/<slug>/shots/*.png（ファイル名=説明）
function images(g) {
  const dir = path.join(root, "assets", g.slug);
  if (!fs.existsSync(dir)) return { cover: null, shots: [] };
  const dst = path.join(out, g.slug, "img");
  fs.rmSync(dst, { recursive: true, force: true }); // 消したスクショが残らないように作り直す
  fs.mkdirSync(dst, { recursive: true });
  let cover = null;
  for (const f of fs.readdirSync(dir)) {
    if (/^cover\.(png|jpe?g|webp)$/i.test(f)) { fs.copyFileSync(path.join(dir, f), path.join(dst, f)); cover = f; }
  }
  const shotsDir = path.join(dir, "shots");
  const shots = fs.existsSync(shotsDir)
    ? fs.readdirSync(shotsDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort().map((f) => {
        fs.copyFileSync(path.join(shotsDir, f), path.join(dst, f));
        return { file: f, caption: f.replace(/^\d+[_-]?/, "").replace(/\.[^.]+$/, "") };
      })
    : [];
  return { cover, shots };
}

const page = (title, body, depth) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="${depth ? "../" : ""}style.css?v=${ver("style.css")}">
</head>
<body>
<header class="top"><a href="${depth ? "../" : "./"}">${esc(data.site.title)}</a></header>
<main>
${body}
</main>
<footer>${esc(data.site.disclaimer)}</footer>
${depth ? `<script src="../lightbox.js?v=${ver("lightbox.js")}"></script>` : ""}
</body>
</html>
`;

const cards = [];
for (const g of data.games) {
  const img = images(g);
  g._img = img;
  const thumb = img.cover
    ? `<img src="${g.slug}/img/${img.cover}" alt=""${g.coverPosition ? ` style="object-position:${g.coverPosition}"` : ""}>`
    : `<div class="ph">${esc(g.original.split(/[（(:：]/)[0])}</div>`;
  cards.push(`<a class="card" href="${g.slug}/">
  <div class="thumb">${thumb}</div>
  <div class="body">${badge(g.status)}<span class="genre">${esc(g.genre)}</span>
    <h3>${esc(g.title)}</h3><p class="orig">${esc(g.original)}</p><p>${esc(g.summary)}</p></div>
</a>`);

  const list = (items, tag = "ul") => `<${tag}>${items.map((i) => `<li>${i}</li>`).join("")}</${tag}>`;
  let body = `<div class="hero">${badge(g.status)}<h1>${esc(g.title)}</h1><p class="orig">${esc(g.original)}</p>
<p>${esc(g.summary)}</p>`;
  if (g.download) body += `<a class="dl" href="${g.download}">ダウンロード（GitHub）</a>`;
  else if (g.status === "wip") body += `<p class="note">まだ配布していません。進み具合だけ載せています。</p>`;
  else body += `<p class="note">自分用のため配布していません。</p>`;
  if (g.requires) body += `<p class="req">対応: ${esc(g.requires)}</p>`;
  body += `</div>`;
  body += `<section><h2>どんなゲーム？</h2><p>${esc(g.about)}</p></section>`;
  if (img.shots.length) body += `<section><h2>画面</h2><div class="shots">${img.shots.map((s) =>
    `<figure><a href="img/${s.file}"><img src="img/${s.file}" alt="${esc(s.caption)}" loading="lazy"></a><figcaption>${esc(s.caption)}</figcaption></figure>`).join("")}</div></section>`;
  if (g.install) body += `<section><h2>入れ方</h2>${list(g.install, "ol")}</section>`;
  if (g.uninstall) body += `<section><h2>外し方</h2>${list(g.uninstall)}</section>`;
  if (g.notes) body += `<section><h2>注意</h2>${list(g.notes)}</section>`;
  if (g.changelog) body += `<section><h2>更新履歴</h2><dl class="log">${g.changelog.map(([d, t]) => `<dt>${d}</dt><dd>${t}</dd>`).join("")}</dl></section>`;
  if (g.status === "public" && data.site.issues)
    body += `<section><h2>誤訳の報告</h2><p><a href="${g.issues || data.site.issues}">GitHub の Issues</a> へどうぞ。</p></section>`;
  fs.mkdirSync(path.join(out, g.slug), { recursive: true });
  // 読みもの: assets/<slug>/pages/<file>。本文だけのものはサイトの枠で包み、完全な HTML（<!DOCTYPE）はそのまま置いて戻りリンクだけ足す
  if (g.pages) {
    body = body.replace(`<section><h2>入れ方</h2>`, `<section><h2>読みもの</h2><ul class="more">${g.pages.map((pg) =>
      `<li><a href="${pg.file}"><b>${esc(pg.title)}</b></a>：${esc(pg.desc)}</li>`).join("")}</ul></section><section><h2>入れ方</h2>`);
    for (const pg of g.pages) {
      const src = fs.readFileSync(path.join(root, "assets", g.slug, "pages", pg.file), "utf8");
      const html = /^\s*<!doctype/i.test(src)
        ? src.replace(/<head>/i, `<head><meta name="viewport" content="width=device-width, initial-scale=1">`)
             .replace(/<body>/i, `<body><div style="padding:8px 16px;font-size:14px;background:#24221f"><a href="./" style="color:#f2efe8">← ${esc(g.title)} 日本語化（${esc(data.site.title)}）</a></div>`)
        : page(`${pg.title}｜${g.title}`, src, 1);
      fs.writeFileSync(path.join(out, g.slug, pg.file), html);
    }
    // 読みもの専用の画像: assets/<slug>/pages/img/* → docs/<slug>/img/
    const pimg = path.join(root, "assets", g.slug, "pages", "img");
    if (fs.existsSync(pimg)) for (const f of fs.readdirSync(pimg)) fs.copyFileSync(path.join(pimg, f), path.join(out, g.slug, "img", f));
  }
  fs.writeFileSync(path.join(out, g.slug, "index.html"), page(`${g.title} 日本語化`, body, 1));
}

const groups = [["public", "配布中"], ["wip", "作業中"], ["private", "個人用"]];
let idx = `<div class="intro"><h1>${esc(data.site.title)}</h1><p>${esc(data.site.lead)}</p></div>`;
// サイト共通の読みもの: assets/_site/<file>（本文だけ）→ docs/<file>。トップの一番上に案内を出す（hidden: true なら案内を出さない）
for (const pg of data.site.pages || []) {
  const src = fs.readFileSync(path.join(root, "assets", "_site", pg.file), "utf8");
  fs.writeFileSync(path.join(out, pg.file), page(`${pg.title}｜${data.site.title}`, src, 0));
  if (!pg.hidden) idx += `<a class="feature" href="${pg.file}"><span class="tag">読みもの</span><b>${esc(pg.title)}</b><span>${esc(pg.desc)}</span></a>`;
}
for (const [st, label] of groups) {
  const gs = data.games.filter((g) => g.status === st);
  if (!gs.length) continue;
  idx += `<h2>${label}</h2><div class="grid">${cards.filter((_, i) => data.games[i].status === st).join("\n")}</div>`;
}
fs.writeFileSync(path.join(out, "index.html"), page(data.site.title, idx, 0));
console.log(`docs/ に ${data.games.length} 作品を出力しました`);
