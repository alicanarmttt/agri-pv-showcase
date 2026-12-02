"""Görselleri siteye uygun WebP'ye çevirir.

Kullanım (depo kökünden):
  python -I tools/optimize-images.py photos <kaynak_klasör>
      Klasördeki f1..f7 adlı .jpg/.jpeg/.png/.webp dosyalarından assets/photos/fN.webp (en çok 2560 px) ve
      fN-m.webp (en çok 1280 px, telefon) üretir; assets/photos/manifest.json'u yeniler.
  python -I tools/optimize-images.py screenshots
      assets/screenshots/*.png → aynı adla .webp (en çok 1600 px genişlik); yeni ekran görüntüsü eklerken PNG'yi
      çevirip sonra silin, sitede yalnız WebP durur.
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "assets" / "photos"
SHOTS = ROOT / "assets" / "screenshots"
PHOTO_IDS = [f"f{i}" for i in range(1, 8)]
SOURCE_EXT = (".jpg", ".jpeg", ".png", ".webp")


def save_webp(img, out, max_w, quality):
    img = img.convert("RGB")
    if img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    img.save(out, "WEBP", quality=quality, method=6)
    return out.stat().st_size // 1024


def find_source(src_dir, photo_id):
    for ext in SOURCE_EXT:
        for cand in (src_dir / f"{photo_id}{ext}", src_dir / f"{photo_id.upper()}{ext}"):
            if cand.is_file():
                return cand
    return None


def photos(src_dir):
    PHOTOS.mkdir(parents=True, exist_ok=True)
    for photo_id in PHOTO_IDS:
        src = find_source(src_dir, photo_id)
        if not src:
            continue
        with Image.open(src) as img:
            big = save_webp(img, PHOTOS / f"{photo_id}.webp", 2560, 82)
            small = save_webp(img, PHOTOS / f"{photo_id}-m.webp", 1280, 80)
        print(f"{photo_id}: {src.name} -> {big} KB, mobil {small} KB")
    present = sorted(p.stem for p in PHOTOS.glob("f*.webp"))
    (PHOTOS / "manifest.json").write_text(json.dumps({"photos": present}, indent=2) + "\n", encoding="utf-8")
    print(f"manifest: {present}")


def screenshots():
    for png in sorted(SHOTS.glob("*.png")):
        with Image.open(png) as img:
            kb = save_webp(img, png.with_suffix(".webp"), 1600, 85)
        print(f"{png.name} -> {png.stem}.webp {kb} KB")


def main(argv):
    sys.stdout.reconfigure(encoding="utf-8")
    if len(argv) >= 2 and argv[1] == "screenshots":
        screenshots()
    elif len(argv) == 3 and argv[1] == "photos":
        photos(Path(argv[2]))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
