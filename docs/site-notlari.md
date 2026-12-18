# Tanıtım sitesi: geliştirme notları

Agri-PV Optimizer için yöneticilere ve karar vericilere yönelik, kaydırdıkça değişen sahnelerden oluşan statik tanıtım sitesi.
Derleme adımı yoktur; GitHub Pages'te doğrudan `main` dalının kökünden yayınlanır.

Bu depo yalnızca halka açık tanıtım içeriğini taşır. Ürünün kaynak kodu (Python motoru, Node arka ucu, React arayüzü) burada yer almaz.
Tasarım kararları ve fotoğraf üretim komutları (F1 ... F7): `docs/tasarim/2026-12-02-yeniden-tasarim.md`.

## İçerik

```
index.html                     Tek sayfa, 10 bölüm (Türkçe)
styles/tokens.css              Renk, yazı, boşluk değişkenleri (yeşil ana, mavi ikincil, sarı yalnız güneşte)
styles/base.css                Yazı tipleri, menü, düğmeler, ortak düzen, alt bilgi
styles/sections.css            Bölüm stilleri (s1 ... s10)
scripts/main.js                Lenis + GSAP ScrollTrigger kurulumu, fotoğraf manifesti, menü teması, bölüm modülleri
scripts/contact.js             İletişim bağlantıları (CONTACT nesnesi)
scripts/i18n.js                Dil seçimi (tr, en, de), sözlük yükleme, metin yerleştirme, sayı biçimi, dil düğmesi
scripts/sections/*.js          Bölüm başına animasyon (her biri init(ctx) dışa açar)
vendor/                        GSAP 3, ScrollTrigger, Lenis (lisanslarıyla; dış CDN yok)
assets/fonts/                  Manrope ve Inter (OFL, latin + latin-ext)
assets/logo/                   Logo (logo.jpg kaynak), rozet ve sekme simgeleri
assets/photos/                 Arka plan fotoğrafları (f1 ... f7) ve manifest.json
assets/screenshots/<tr|en|de>/   Ürünün çalışan sürümünden ekran görüntüleri (WebP), her dil kendi klasöründe
assets/i18n/{tr,en,de}.json     Çeviri sözlükleri (aynı anahtarlar; tr kaynaktır, HTML ile birebir)
assets/data/europe.svg         Avrupa haritası (Natural Earth, kamu malı)
assets/data/karar-gunu.json    Karar üçgeninin saat satırları (temsili gün, sahnede etiketli)
assets/ornekler/*.pdf          Örnek rapor
tools/check.py                 Statik denetim: eksik dosya, kırık bağlantı, dış CDN, düz e-posta
tools/optimize-images.py       Fotoğraf ve ekran görüntülerini WebP'ye çevirir, manifesti yeniler
tools/build-europe-map.py      Natural Earth GeoJSON'dan Avrupa haritası üretir
```

Tüm yollar görelidir (`./`). Site `kullaniciadi.github.io/repo-adi/` alt yolunda sorunsuz çalışır.

## Yerelde açma

```bash
python -m http.server 8080
```

Ardından `http://localhost:8080` adresini açın. Değişiklikten sonra `python tools/check.py` 0 hata vermelidir.

## Diller (TR, EN, DE)

- Kaynak dil Türkçedir: `index.html` Türkçe yazılır, çevrilecek her öğe `data-i18n="anahtar"` (metin ya da satır içi HTML) ya da
  `data-i18n-attr="öznitelik:anahtar"` (aria-label, alt) taşır. Betiklerin ürettiği metinler `js.*`, karar günü satırları `day.*`
  anahtarlarındadır (`karar-gunu.json` Türkçe kalır, çeviri sözlükte).
- Dil sırası: `?lang=` > kayıtlı seçim (`localStorage` `apv-lang`) > tarayıcı dili (tr, en, de) > en. Düğme seçimi saklar ve sayfayı
  yeniler; animasyonlar çevrilmiş metinle baştan kurulur.
- Metin değiştirirken: HTML'deki Türkçeyi ve `assets/i18n/tr.json` değerini birlikte güncelle, sonra `en.json` ve `de.json`.
  `python tools/check.py` anahtar eşliğini, yer tutucu ve etiket uyumunu, tr sözlüğünün HTML ile aynılığını denetler.
- Sayılar `scripts/i18n.js` içindeki `fmt` ile dile göre biçimlenir (tr 6.145,3 · en 6,145.3). Para birimi EN ve DE'de TRY yazılır.
- Örnek rapor PDF'i Türkçedir; EN ve DE düğme metni bunu söyler. Ekran görüntüleri Türkçe arayüzü gösterir (galeri notu).

## Fotoğraf ekleme

Fotoğraflar gelene kadar her sahnede aynı ışık ve ufukta degrade yer tutucu görünür; site fotoğrafsız da bozulmaz.
Üretim komutları tasarım belgesinin 8. bölümündedir (F1 ... F7, her biri tek 16:9, en az 2560 px).

1. Fotoğrafları bir klasöre `f1.jpg` ... `f7.jpg` adıyla koyun (png ya da webp de olur).
2. `python -I tools/optimize-images.py photos <klasör>` çalıştırın. `assets/photos/` altına masaüstü ve telefon boyu
   WebP yazılır, `manifest.json` yenilenir. Sayfa yalnızca manifestte olan fotoğrafı yükler.

## İletişim bilgilerini düzenleme

`scripts/contact.js` başındaki `CONTACT` nesnesi. E-posta sayfa kaynağında düz metin geçmez, burada parçalardan birleştirilir.
Boş bırakılan bağlantı (ör. `github`) sayfada gizlenir.

## Hareket ve erişilebilirlik

- Sabitlenen sahne yalnızca iki tane: karar üçgeni (6) ve ürün galerisi (9). 1024 px altında ikisi de sabitlenmez;
  üçgen kendiliğinden oynar, galeri parmakla kaydırılır.
- `prefers-reduced-motion` açıksa animasyon yoktur, her sahne son hâliyle görünür.
- JavaScript ya da kütüphane yüklenemezse içerik 4 sn içinde görünür olur (`main.js` güvenlik ağı).

## GitHub Pages'te yayınlama

1. **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, Branch `main`, klasör `/ (root)`.
2. Birkaç dakika sonra site `https://<kullanıcı>.github.io/<repo>/` adresinde açılır.

## İçerik ilkesi

Sitedeki her sayı ürünün çıktısından ya da kaynaklı bir belgeden gelir; sahte müşteri yorumu, hayali kurulu güç ya da getiri
garantisi yoktur. 18 sezon sonuçları ürünün çok yıllı analizinden (temsili Antalya konumu, 3,37 MWp örnek kurulum) alınmıştır
ve sahada "simülasyon sonucudur" notuyla gösterilir. Avrupa kuralları ana depodaki `docs/KAYNAKLAR.md` ile doğrulanmıştır.
Karar üçgenindeki gün temsilidir ve sahnede öyle etiketlenir. Şematik grafikler (saatlik fiyat profili, ışınım eğrisi) değer
taşımaz ve "şematik" etiketlidir.

Gizlilik ve atıf: ekranlar gerçek bir parselin konumunu ya da çizimini göstermez. Veri atfı alt bilgidedir
(Open-Meteo CC BY 4.0, PVGIS, NASA POWER, EPİAŞ). Harita verisi Natural Earth (kamu malı).
