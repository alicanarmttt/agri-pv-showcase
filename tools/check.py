"""Vitrin sitesinin statik denetimi: dosya varlığı, kırık yerel bağlantı, dış CDN, düz e-posta.

Kullanım: python tools/check.py  (depo kökünden). Hata varsa 1 ile çıkar, her hatayı bir satırda yazar.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = [
    "index.html", "styles/tokens.css", "styles/base.css", "styles/sections.css",
    "scripts/main.js", "scripts/contact.js", "scripts/i18n.js",
    "assets/i18n/tr.json", "assets/i18n/en.json", "assets/i18n/de.json",
    "vendor/gsap.min.js", "vendor/ScrollTrigger.min.js", "vendor/lenis.min.js",
    "assets/logo/logo-badge.webp", "assets/logo/favicon-32.png", "assets/logo/favicon-180.png",
]
REMOVED = ["styles.css", "app.js"]
SECTIONS = [f"s{i}" for i in range(1, 11)]
PLAIN_EMAIL = "alicanarmtt" + "@" + "gmail.com"  # bu dosyada da düz yazılmaz
TEXT_GLOBS = ["index.html", "scripts/**/*.js", "styles/**/*.css", "docs/**/*.md", "tools/*.py", "README*.md", "assets/data/*.json", "assets/i18n/*.json"]


def text_files():
    for pattern in TEXT_GLOBS:
        yield from ROOT.glob(pattern)


def check_files(errors):
    for rel in REQUIRED:
        if not (ROOT / rel).is_file():
            errors.append(f"eksik dosya: {rel}")
    for rel in REMOVED:
        if (ROOT / rel).exists():
            errors.append(f"kaldırılmalı: {rel}")


def check_html(errors):
    page = ROOT / "index.html"
    if not page.is_file():
        return
    html = page.read_text(encoding="utf-8")
    if '<html lang="tr"' not in html:
        errors.append('index.html: <html lang="tr"> yok')
    for sid in SECTIONS:
        if f'id="{sid}"' not in html:
            errors.append(f"index.html: bölüm #{sid} yok")
    for ref in re.findall(r'(?:src|href)="([^"#]+)"', html):
        if ref.startswith(("http://", "https://", "//")):
            if re.search(r"\.(js|css|woff2?)(\?|$)", ref):
                errors.append(f"dış kaynak yasak: {ref}")
            continue
        if ref.startswith(("mailto:", "tel:")):
            continue
        if not (ROOT / ref.lstrip("./")).exists():
            errors.append(f"kırık yerel bağlantı: {ref}")


def check_static_proof(errors):
    """Kanıt tablosu JavaScript'siz de okunmalı: dört strateji satırı index.html'de durur."""
    page = ROOT / "index.html"
    if not page.is_file():
        return
    html = page.read_text(encoding="utf-8")
    body = re.search(r'class="proof__table".*?<tbody>(.*?)</tbody>', html, re.S)
    rows = len(re.findall(r"<tr>", body.group(1))) if body else 0
    if rows != 4:
        errors.append(f"kanıt tablosunda {rows} satır var, 4 olmalı (statik)")


def check_css_urls(errors):
    for css in ROOT.glob("styles/**/*.css"):
        for ref in re.findall(r'url\(["\']?([^"\')]+)["\']?\)', css.read_text(encoding="utf-8")):
            if ref.startswith(("data:", "#")):
                continue
            if ref.startswith(("http://", "https://", "//")):
                errors.append(f"{css.name}: dış kaynak yasak: {ref}")
                continue
            if "/photos/" in ref:  # fotoğraflar kullanıcıdan gelir; yoksa yer tutucu görünür
                continue
            if not (css.parent / ref).resolve().exists():
                errors.append(f"{css.name}: kırık url(): {ref}")


def check_email(errors):
    for path in text_files():
        if PLAIN_EMAIL in path.read_text(encoding="utf-8"):
            errors.append(f"düz e-posta: {path.relative_to(ROOT)}")


def check_i18n(errors):
    """Üç dil sözlüğü: aynı anahtarlar, aynı yer tutucu ve etiketler; HTML'deki her anahtar var; Türkçe sözlük HTML ile aynı."""
    dicts = {}
    for code in ("tr", "en", "de"):
        path = ROOT / "assets" / "i18n" / f"{code}.json"
        if not path.is_file():
            return
        dicts[code] = json.loads(path.read_text(encoding="utf-8"))
    tr = dicts["tr"]
    shape = lambda v: (sorted(re.findall(r"\{\w+\}", v)), re.findall(r"<[^>]+>", v))
    for code in ("en", "de"):
        d = dicts[code]
        for key in tr.keys() - d.keys():
            errors.append(f"i18n {code}: eksik anahtar {key}")
        for key in d.keys() - tr.keys():
            errors.append(f"i18n {code}: fazla anahtar {key}")
        for key in tr.keys() & d.keys():
            if not d[key].strip():
                errors.append(f"i18n {code}: boş değer {key}")
            elif shape(d[key]) != shape(tr[key]):
                errors.append(f"i18n {code}: yer tutucu ya da etiket farkı {key}")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    flat = re.sub(r"\s+", " ", html)
    keys = set(re.findall(r'data-i18n="([^"]+)"', html))
    for pair in re.findall(r'data-i18n-attr="([^"]+)"', html):
        keys.update(item.split(":")[1] for item in pair.split(";"))
    for key in keys:
        if key not in tr:
            errors.append(f"i18n: index.html'deki {key} sözlükte yok")
        elif tr[key] and tr[key] not in flat and key != "s9.note":  # galeri notu tr'de boş kalır (yalnız çeviride dolar)
            errors.append(f"i18n: {key} Türkçe sözlükte HTML'den farklı (HTML kaynaktır; sözlüğü güncelle)")
    for path in ROOT.glob("scripts/**/*.js"):
        if path.name != "i18n.js" and "tr-TR" in path.read_text(encoding="utf-8"):
            errors.append(f"{path.relative_to(ROOT)}: sayı biçimi için i18n.js'teki fmt kullanılmalı (tr-TR yazılmaz)")


def main():
    errors = []
    check_files(errors)
    check_html(errors)
    check_css_urls(errors)
    check_static_proof(errors)
    check_email(errors)
    check_i18n(errors)
    for err in errors:
        print("HATA", err)
    print(f"{len(errors)} hata")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
