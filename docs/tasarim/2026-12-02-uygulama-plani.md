# Vitrin yeniden tasarımı: uygulama planı

> Uygulama: superpowers:executing-plans (bu oturumda, görev görev). Adımlar `- [ ]` ile izlenir.

**Amaç:** `2026-12-02-yeniden-tasarim.md` belgesindeki 10 bölümlük, kaydırmaya bağlı tanıtım sitesini kurmak.
**Mimari:** Derleme adımı olmayan statik site. `index.html` tek sayfa; stil `styles/*.css`; davranış `scripts/main.js` + bölüm başına
ES modülü `scripts/sections/*.js`; GSAP ScrollTrigger ve Lenis `vendor/` içinde.
**Teknoloji:** HTML, CSS (özel özellikler), ES modülleri, GSAP 3 + ScrollTrigger, Lenis 1.x, Python (araç betikleri, Pillow).
**Tasarım belgesi:** `docs/tasarim/2026-12-02-yeniden-tasarim.md`.

## Genel kısıtlar

- GitHub Pages, `main` kökü, derleme yok, tüm yollar göreli (`./`). Dış CDN yok, her şey depoda.
- Dil Türkçe; Türkçe karakterler için yazı tiplerinde `latin-ext` alt kümesi zorunlu.
- Rakamlar yalnızca tasarım belgesi §7'deki değerler; yenisi eklenmez.
- E-posta sayfa kaynağında düz metin olarak geçmez; `contact.js` parçalardan birleştirir.
- Sabitleme (pin) yalnızca 6. ve 9. bölümde.
- `prefers-reduced-motion: reduce` → tüm sahneler son hâlinde, animasyon yok. 1024 px altında 6 ve 9 sabitlenmez.
- Fotoğraf yoksa yer tutucu degrade; site bozulmaz. Fotoğraf yolları `assets/photos/f1.webp` … `f7.webp`.

## İnceleme odağı (testsiz kalabilecek, kullanıcıyı en çok etkileyecek durumlar)

1. Telefonda (390×844) yatay taşma ya da üst üste binen metin → hiç yatay kaydırma çubuğu olmamalı. Kontrol: her görevde
   `document.documentElement.scrollWidth <= innerWidth`.
2. Fotoğraf dosyası eksik → yer tutucu degrade görünür, konsolda hata yok (CSS arka planı, `<img>` değil).
3. Hızlı kaydırma / sayfa ortasından yenileme → ScrollTrigger konumları bozulmaz (`ScrollTrigger.refresh()` yazı tipi ve görsel yüklenince).
4. Hareket azaltma açık → sayfa boş ya da yarım animasyonlu kalmaz; tüm metin görünür.
5. JS kapalı ya da kütüphane yüklenemedi → içerik okunur durumda (başlangıç gizleme yalnızca `html.js` sınıfı varken).

Her görevin doğrulama adımı bu beş durumdan ilgili olanları Playwright ile kontrol eder.

## Dosya haritası

```
index.html                     Tek sayfa, 10 bölüm + menü + alt bilgi
styles/tokens.css              Renk, yazı, boşluk değişkenleri
styles/base.css                Sıfırlama, yazı tipleri, menü, düğme, ortak bölüm düzeni
styles/sections.css            Bölüm başına stiller (s1…s10 blokları)
scripts/main.js                Lenis + ScrollTrigger kurulumu, hareket azaltma, bölüm modüllerini başlatma
scripts/contact.js             E-posta/LinkedIn/GitHub bağlantıları (CONTACT nesnesi)
scripts/sections/*.js          hero, tension, europe, turn, twin, triangle, worlds, proof, gallery (her biri `init(ctx)` dışa açar)
assets/data/karar-gunu.json    6. bölümün saat satırları
assets/data/europe.svg         Natural Earth'ten üretilen Avrupa haritası (kamu malı)
assets/logo/                   logo.jpg (kullanıcı), logo-badge.webp, favicon-32.png, favicon-180.png
assets/photos/                 f1…f7.webp (+ -m mobil), kullanıcı fotoğrafları gelince
assets/fonts/                  manrope-*.woff2, inter-*.woff2 (latin + latin-ext)
assets/videos/                 *.webm, *.mp4 döngüler
vendor/                        gsap.min.js, ScrollTrigger.min.js, lenis.min.js (+ LICENSE dosyaları)
tools/optimize-images.py       kaynak → WebP iki boy
tools/build-europe-map.py      Natural Earth GeoJSON → assets/data/europe.svg
```

Bölüm modülü sözleşmesi: `export function init({ gsap, ScrollTrigger, reduced, mobile })`. `reduced` ve `mobile` boolean.
`main.js` modülleri sırayla içe aktarır ve çağırır; bir modül hata verirse yakalanır, diğerleri çalışır.

---

## Parça 1

### Görev 1: İskelet

**Dosyalar:** oluştur `index.html` (yeniden yaz), `styles/tokens.css`, `styles/base.css`, `styles/sections.css`, `scripts/main.js`,
`scripts/contact.js`, `vendor/*`, `assets/fonts/*`, `assets/logo/*`; sil `styles.css`, `app.js`, `assets/favicon.svg`.

- [ ] GSAP 3 (gsap.min.js, ScrollTrigger.min.js) ve Lenis 1.x UMD dosyalarını npm paketlerinden `vendor/` içine koy, lisanslarıyla.
- [ ] Manrope ve Inter değişken woff2 (latin + latin-ext) dosyalarını `assets/fonts/` içine koy; `@font-face` `unicode-range` ile.
- [ ] Logodan `logo-badge.webp` (256 px, yuvarlak kırpılmış), `favicon-32.png`, `favicon-180.png` üret.
- [ ] `tokens.css`: tasarım belgesi §5 renkleri (`--sun`, `--panel`, `--leaf`, `--ink`, `--ink-2`, `--paper`, `--muted`), başlık ölçeği.
- [ ] `index.html`: menü (logo, Nasıl çalışır, Karar motoru, Kanıt, Ürün, Demo talep et) + 10 boş `<section id="s1">…` + alt bilgi.
- [ ] `main.js`: `html.js` sınıfı, Lenis ↔ ScrollTrigger bağlantısı, `reduced`/`mobile` tespiti, modül yükleyici, `document.fonts.ready` sonrası `refresh()`.
- [ ] `contact.js`: `CONTACT = { emailUser: "alicanarmtt", emailDomain: "gmail.com", linkedin: "https://www.linkedin.com/in/alicanarmut/", github: "" }`; boş bağlantı gizlenir.
- [ ] Doğrula (Playwright, 1440×900 ve 390×844): konsol hatası 0; menü görünür; yatay taşma yok; kaynakta `alicanarmtt@gmail.com` düz metni yok.
- [ ] Commit: `feat: yeni iskelet (tokenlar, yazi tipleri, GSAP + Lenis, menu, iletisim)`.

### Görev 2: Bölüm 1–3

**Dosyalar:** `index.html` (s1–s3), `styles/sections.css`, `scripts/sections/hero.js`, `tension.js`, `europe.js`,
`tools/build-europe-map.py`, `assets/data/europe.svg`.

- [ ] s1 Açılış: tam ekran F1 (yoksa yer tutucu), başlık "Hem ekin, hem enerji.", alt satır ve iki düğme (belge §7.1), sarı alt şerit.
  `hero.js`: kelime kelime giriş, kaydırmayla arka plan yakınlaşması (scrub, pin yok).
- [ ] s2 Gerilim: satır satır aydınlanan büyük metin; F2 | F6 `clip-path` bölünmesi, bölüm geçerken iki yarı kayar ve F5 açılır (scrub, pin yok).
- [ ] `build-europe-map.py`: Natural Earth 1:50m ülke GeoJSON'u → Avrupa kutusu (≈ −12…45° D, 34…72° K), basit izdüşüm, `data-iso` öznitelikli
  `<path>`'ler; DE, FR, IT, TR ayrı kimlikli. Çıktı `assets/data/europe.svg` (< 150 KB).
- [ ] s3 Avrupa: harita satır içi yüklenir; DE, FR, IT sırayla güneş sarısına, TR kesik çizgiye döner; dört kart kaydırdıkça açılır.
  Kart metinleri ve dipnotlar belge §7.3'ten birebir.
- [ ] Doğrula: iki boyutta s1–s3 ekran görüntüleri; konsol 0; taşma yok; hareket azaltmada tüm metin görünür; fotoğrafsız yer tutucu görünür.
- [ ] Commit: `feat: acilis, gerilim ve Avrupa bolumleri`.
- [ ] **Kullanıcı kontrolü:** yerel sunucu adresi verilir, kaydırma hissi onaylanınca Parça 2.

## Parça 2

### Görev 3: Bölüm 4 Dönüm (SVG panel kesiti, saatsiz tek hamle, belge §7.4)
### Görev 4: Bölüm 5 Dijital ikiz (F4 + dört katman + sezon sayacı, belge §7.5)
### Görev 5: Bölüm 6 Karar üçgeni (pin, `karar-gunu.json`, belge §7.6)

- `karar-gunu.json` biçimi: `{ "temsili": bool, "kaynak": string, "saatler": [ { "saat": "HH:MM", "bitki": 0–1, "isik": 0–1, "fiyat": 0–1, "aci": derece, "gerekce": string } ] }`.
  Üç ağırlık noktanın üçgendeki ağırlık merkezi konumunu belirler. Önce çalışan ürünün /karar gün planından dışa alınır; alınamazsa
  elle yazılır ve `temsili: true` sahnede "Temsili gün" etiketi gösterir.
- Her görev: iki boyutta ekran görüntüsü, konsol 0, taşma yok, hareket azaltma kontrolü, ayrı commit. Parça sonunda kullanıcı kontrolü.

## Parça 3

### Görev 6: Bölüm 7 İki dünya (F5, F6 kartları + yedi senaryo hapı, belge §7.7)
### Görev 7: Bölüm 8 Kanıt (enerji × dane oranı grafiği SVG, üç sayaç, notlar, belge §7.8; rakamlar birebir)
### Görev 8: Bölüm 9 Ürün galerisi (pin + yatay kaydırma, mevcut ekran görüntüleri, varsa videolar, PDF düğmesi, belge §7.9)
- Videolar: ana depodaki uygulama yerelde çalıştırılıp Playwright ile kaydedilir (WebM + MP4, ≤ 1,5 MB); olmazsa PNG.
### Görev 9: Bölüm 10 + alt bilgi + son geçiş
- Kapanış (F7), alt bilgi (veri atıfları, "Konum temsilidir", Geliştiren), `tools/optimize-images.py`, `README.md` güncellemesi
  (yeni dosya düzeni, fotoğraf ekleme adımı), Lighthouse benzeri son kontrol: 390×844'te ilk ekran < 2 sn yerelde, taşma yok.
- Parça sonunda kullanıcı kontrolü; push kullanıcı onayıyla.
