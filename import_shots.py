"""Steam のスクリーンショット（ゲーム中に F12）をサイト用に取り込む。

使い方:
  python import_shots.py            … 全作品の新しいスクショを取り込む
  python import_shots.py armcom2    … 指定した作品だけ

games.json の steamAppId を見て
  C:\\Program Files (x86)\\Steam\\userdata\\<ID>\\760\\remote\\<appId>\\screenshots\\*.jpg
から、まだ取り込んでいないものを assets/<slug>/shots/NN_.jpg に縮小コピーする（横 1280px まで）。
取り込んだ元ファイル名は assets/<slug>/shots/.imported に記録するので、何度実行しても重複しない。
説明（キャプション）はファイル名の NN_ の後ろ。後から「03_戦車の中.jpg」のように名前を変える。
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
STEAM_USERDATA = Path(r"C:\Program Files (x86)\Steam\userdata")
MAX_W = 1280


def steam_dirs(app_id):
    for user in STEAM_USERDATA.iterdir():
        d = user / "760" / "remote" / str(app_id) / "screenshots"
        if d.is_dir():
            yield d


def import_game(g):
    app = g.get("steamAppId")
    if not app:
        return
    dst = ROOT / "assets" / g["slug"] / "shots"
    dst.mkdir(parents=True, exist_ok=True)
    log = dst / ".imported"
    done = set(log.read_text(encoding="utf-8").split()) if log.exists() else set()
    nums = [int(p.name[:2]) for p in dst.iterdir() if p.name[:2].isdigit()]
    n = max(nums, default=0)
    src = sorted(p for d in steam_dirs(app) for p in d.glob("*.jpg"))
    new = [p for p in src if p.name not in done]
    for p in new:
        n += 1
        im = Image.open(p).convert("RGB")
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        out = dst / f"{n:02d}_.jpg"
        im.save(out, quality=85, optimize=True)
        done.add(p.name)
        print(f"  {g['slug']}: {p.name} -> {out.name}")
    log.write_text("\n".join(sorted(done)) + "\n", encoding="utf-8")
    print(f"{g['title']}: 新規 {len(new)} 枚（Steam 側 {len(src)} 枚）")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    data = json.loads((ROOT / "games.json").read_text(encoding="utf-8"))
    want = sys.argv[1:]
    for g in data["games"]:
        if not want or g["slug"] in want:
            import_game(g)


if __name__ == "__main__":
    main()
