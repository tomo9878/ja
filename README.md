# 日本語化まとめサイト（下書き）

- 作品の情報は `games.json` だけを編集する（status: public=配布中 / wip=作業中 / private=個人用）。
- 画像: `assets/<slug>/cover.png`（一覧のサムネ）、`assets/<slug>/shots/01_タイトル画面.png`（ファイル名がそのまま説明になる）。
- `node build.mjs` → `docs/` に出力。GitHub Pages では「main ブランチの /docs」を公開元にする。
- 手元で確認: `docs` で `python -m http.server 8765` → http://127.0.0.1:8765/
