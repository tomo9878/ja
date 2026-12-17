# PCゲーム日本語化ノート（日本語化の配布まとめサイト）

自分の非公式日本語化パッチを紹介・配布する静的サイト。https://higesho.github.io/ja/ を参考にした（見た目・文章は独自）。

- 公開: https://tomo9878.github.io/ja/
- リポジトリ: https://github.com/tomo9878/ja（public、main ブランチの `/docs` を GitHub Pages で公開）
- 作業フォルダ: `D:\Games\JA_Site`（git の safe.directory に登録済み）

## 構成
- `games.json` … サイト名・導入文・免責文と、作品ごとの情報。**内容の修正はここだけ**。
  - 作品の項目: slug / title / original / genre / status（public=配布中・wip=作業中・private=個人用）/ summary / about /
    download / issues（無ければ site.issues）/ requires / install[] / uninstall[] / notes[] / changelog[[日付, 文]]
  - install などの文は HTML をそのまま使える（`<code>` `<b>`）。summary・about は文字のまま（エスケープされる）。
- `build.mjs` … games.json → `docs/`（一覧 index.html と `<slug>/index.html`）。依存なし（Node だけ）。
- `style.css` … ビルド時に docs/ へコピー。ダークモード対応。
- `assets/<slug>/cover.(png|jpg)` … 一覧のサムネ（無ければ英題の仮絵。16:9 に切り抜くので、横長バナーは games.json の coverPosition で寄せる。例 "left center"）。`assets/<slug>/shots/01_説明.png` … 画面（ファイル名がキャプション）。

## スクリーンショット
1. ユーザーがゲーム中に **F12**（Steam のスクショ）で撮る。日本語が映っている場面（タイトル・メニュー・会話・用語集など）を数枚
2. `python import_shots.py`（作品名を付ければその作品だけ）→ Steam の `userdata\<ID>\760\remote\<steamAppId>\screenshots` から
   新しいものだけ `assets/<slug>/shots/NN_.jpg` に縮小コピー（横1280px、取り込み済みは `.imported` に記録）
3. Claude が画像を見て「03_戦車の中.jpg」のように説明を付けて改名、要らないものは消す（消しても .imported に残るので再取込されない）
4. 一覧のサムネにしたい1枚は `assets/<slug>/cover.jpg` としてコピー
- steamAppId: Frosthaven 2347080 / Mr. President 3333670 / Armoured Commander II 1292020 / Gloomhaven 780290 / Urban Strife 710230

## 更新手順
1. games.json（と画像）を直す
2. `node build.mjs`（作品を消したときは `docs/<slug>/` も手で消す）
3. 手元で確認するなら `docs` で `python -m http.server 8765` → http://127.0.0.1:8765/
4. commit・push → Pages が1分ほどで自動更新

## 方針（ユーザー決定）
- 載せるのは**配布済みの作品だけ**。作業中・個人用（WitE2・TTS・Queller など）は載せない。
- **他の人がすでに日本語化を出しているゲーム（Pathfinder: WotR・Wasteland 3）は、配布もサイト掲載もしない**（張り合っているように見えるのを避けたい。2026-11-27 ユーザー決定）。新しく配布を考えるときも、先に既存の日本語化がないか確かめる。
- 各作品の内容は、その作品の配布リポジトリの README を元に書く（入れ方・外し方・注意・更新履歴）。
  - フロストヘイヴン: tomo9878/frosthaven_japanese（README は `C:\Users\tomoj\OneDrive\Documents\frosthaven_japanese2`）
  - Mr. President: tomo9878/MrPresident_JA-release（`D:\Games\MrPresident_JA_release`）。開発元の「共有可・非公認」の回答と、問い合わせ禁止の注意は必ず載せる。
  - Armoured Commander II: tomo9878/armcom2-ja（README は GitHub 上。ローカルの作業フォルダは未確認）。フォントサイズ16x16の注意と GPL v3 の記載は必ず載せる。
- 新しい版を出したら、ここの changelog も更新する。

## 進捗ログ
- 2026-11-27 作成・公開（b4a52f1）。掲載はフロストヘイヴンと Mr. President。表示確認済み。
  次: スクリーンショット追加（未）。
- 2026-11-27 Armoured Commander II を追加（armcom2-ja の README から作成、サムネはユーザー提供のヘッダー画像）。build.mjs に coverPosition を追加。
- 2026-11-27 スクショ取り込み import_shots.py を追加（TTS の既存スクショで動作確認）。3作品ともまだスクショ0枚 → ユーザーが F12 で撮るのを待つ。
- 2026-11-27 News Tower（ニュースタワー、slug newstower）を追加（5d08e21）。配布は tomo9878/newstower-ja の Releases。表紙画像・スクショはまだ。
- 2026-11-27 News Tower のスクショ7枚（ユーザーが F12 で撮影、重複1枚は削除）と表紙（タイトル画面）を追加。
- 2026-11-27 Mr. President のスクショ3枚と表紙（タイトル画面）を追加。
- 2026-11-27 フロストヘイヴンのスクショ7枚（似た1枚は削除）と表紙を追加。タイトル画面右下の Steam の名前表示はぼかした（スクショは取り込み後に個人名が写っていないか確認すること）。
- 2026-11-27 Armoured Commander II のスクショ4枚を追加（表紙はバナーのまま）。11/16 のゲーム更新（v1.3.9）で日本語化が外れていたので 11/08 版パッチを再実行→v1.3.9 でも日本語表示を確認。対応版の表記を更新。
- 2026-11-27 City of Gangsters（slug cog）を追加。配布は既存の公開リポジトリ tomo9878/city_of_gangser_japanese_translate（ローカル D:\Games\CoG_JA_release）。
  ゲーム内の新しい jp.txt（3/3 版、未公開だった）でリポジトリを更新し README を書き直し、Release v2026.11.27 に CityOfGangsters_JA.zip を添付（ゲームの訳とバイト一致を確認）。表紙・スクショはまだ。
- 2026-11-27 City of Gangsters のスクショ4枚と表紙（タイトル画面）を追加。対応版 1.4.4 を明記。
- 2026-11-27 Hard West 2（slug hardwest2）を追加。配布は tomo9878/hardwest2-ja（ローカル D:\Games\HW2_JA_release、作業は D:\Games\HW2_JA）。スクショ5枚・表紙（タイトル画面）も。
- 2026-11-27 SGS Taipings（slug taipings）を追加。配布は tomo9878/taipings-ja（作業 D:\Games\Taipings_JA、公開用 D:\Games\Taipings_JA_release）。
  スクショ5枚＋表紙。シナリオ日本語化を入れる前（英語）のスクショ3枚は使わなかった。
- 2026-11-28 スクショをクリックで拡大・左右で切り替え（lightbox.js、build.mjs が docs/ へコピーし各作品ページで読み込む）。← → キー・スワイプ・ボタン、Esc／背景クリックで閉じる。087711f。
- 2026-12-01 8作品目 Football Coach: College Dynasty（slug fccd、配布 tomo9878/football-coach-ja）を掲載。スクショ5枚（11/28撮影分。ブースター画面の1枚は旧辞書で英語が混じるので外した）・表紙はダッシュボード。
- 2026-12-01 作品ごとの「読みもの」ページに対応（games.json の pages: [{file,title,desc}]、本文は assets/<slug>/pages/。本文だけならサイトの枠で包み、<!DOCTYPE で始まる完全な HTML はそのまま置いて戻りリンクと viewport だけ足す）。
  FCCD に3本: ncaa.html（カレッジフットボール入門。NCAA・ディビジョン・カンファレンス・ボウル/CFP・リクルートと試合の関係・ゲームと現実の違い・用語集。2026-12 時点で調べた制度）、
  aar.html / almanac.html（ユーザーの Ole Miss AAR と年鑑。元は D:\Games\FC_JA\guide\OleMiss_AAR.html / OleMiss_年鑑.html。更新したらコピーし直して build）。
- 2026-12-01 FCCD のスクショを新しい辞書の4枚（マイチーム・オフシーズンの成長・デプスチャート・ランキング、Steam の 2040 プレシーズン）に差し替え、英語が多かった旧01・02を外した（表紙もマイチームに）。
  読みもの専用の画像は assets/<slug>/pages/img/ に置く（build が docs/<slug>/img/ へコピー。ncaa.html の2枚は旧スクショをここへ移した）。build は docs/<slug>/img を毎回作り直すので、消したスクショが残らない。
- 2026-12-04 9作品目 グルームヘイヴン（slug gloomhaven）を掲載。配布は tomo9878/gloomhaven-ja の Releases（日本語フォント組み込み exe）＋ワークショップの japanese2（文章）。
  作業は D:\Games\Gloomhaven_JA、公開用は D:\Games\Gloomhaven_JA_release。スクショは Steam に無かったのでユーザーがチャットに貼った画面3枚（戦闘画面を表紙にも）。
  セーブ一覧の画面は Steam の名前が写っていたので使っていない。
- 2026-12-05 10作品目 アーバンストライフ（slug urbanstrife、steamAppId 710230）を掲載。配布は tomo9878/urbanstrife-ja の Releases（UrbanStrife_JA.zip＝~mods 用 pak＋install/uninstall.cmd）。
  作業は D:\Games\UrbanStrife_JA、公開用は D:\Games\UrbanStrife_JA_release。スクショ7枚（Steam の F12、似た1枚は削除）・表紙はタイトル画面。既存の日本語化が無いことは確認済み。
- 2026-12-05 エッセー「有志翻訳と AI のこれまで ――『解雇！』から PLaMo まで」（全6章）を公開。ユーザーと章ごとに相談して Claude が執筆。
  サイト共通の読みもの機能を追加: games.json の site.pages [{file,title,desc}]、本文は assets/_site/<file>（本文だけの HTML）→ docs/<file>、トップの紹介文の下に案内（.feature）。
  エッセーの事実: PCOT（ぬるっぽ氏、2020公開、2026-11-10 開発終了発表）・PLaMo 3 Translate（2026-11-05 公開）。作品名は Claude Code 以外出さない方針（実例は「とあるゲーム」）。
- 2026-12-05 グルームヘイヴンを Epic 版対応に更新（gloomhaven-ja v2: `Epic版日本語化.exe` 追加）。スクショ1枚追加（Epic 版のキャンペーン開始画面、ユーザー提供）。
- 2026-12-10 プライバシーポリシー privacy.html を追加（YouTube Data API で自分のチャンネルへ動画を上げる自作の道具の、Google OAuth 同意画面「本番環境」用）。
  site.pages に `hidden: true` を足すと、ページは作るがトップに案内を出さない（build.mjs）。
- 2026-12-17 フロストヘイヴンの更新履歴に 12/17 分（14,163項目に追従・表記統一）を追加。
