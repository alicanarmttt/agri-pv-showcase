# Agri-PV Optimizer · Tanıtım sitesi

Agri-PV Optimizer için müşterilere ve karar vericilere yönelik statik ürün tanıtım sayfası.
Derleme adımı yoktur; GitHub Pages'te doğrudan `main` dalının kökünden yayınlanır.

Bu depo yalnızca halka açık tanıtım içeriğini taşır: HTML, CSS, JS ve ekran görüntüleri.
Ürünün kaynak kodu (Python motoru, Node arka ucu, React arayüzü) burada yer almaz.

## İçerik

```
index.html                 Sayfa (tek dosya, Türkçe)
styles.css                 Tasarım (uygulamanın açık tema tokenları)
app.js                     İletişim bağlantıları, sekmeler, lightbox, tema kıyası
assets/favicon.svg
assets/screenshots/*.png   Ürünün çalışan sürümünden 1440×900, 2× ekran görüntüleri
assets/ornekler/*.pdf      Örnek rapor (A4, tarayıcı baskısı)
```

Tüm yollar görelidir (`./`). Site `kullaniciadi.github.io/repo-adi/` alt yolunda sorunsuz çalışır.

## Yerelde açma

Herhangi bir statik sunucu yeterli:

```bash
python -m http.server 8080
# ya da
npx serve .
```

Ardından `http://localhost:8080` adresini açın.

## İletişim bilgilerini düzenleme

`app.js` dosyasının başındaki `CONTACT` nesnesi:

```js
const CONTACT = {
  email: "iletisim@ornek-alanadi.com",
  emailSubject: "Agri-PV Optimizer demo talebi",
  linkedin: "",   // boşsa düğme gizlenir
  phone: "",      // boşsa düğme gizlenir
};
```

JavaScript kapalı tarayıcılar için `index.html` içindeki `#contact-links` bölümünde yedek bağlantılar vardır;
gerçek adresleri oraya da yazın.

## GitHub Pages'te yayınlama

1. Depoyu GitHub'a gönderin.
2. **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, Branch `main`, klasör `/ (root)`.
3. Birkaç dakika sonra site `https://<kullanıcı>.github.io/<repo>/` adresinde açılır.

Not: Özel (private) depoda GitHub Pages, GitHub Pro, Team ya da Enterprise planı gerektirir.
Ücretsiz planda yayınlamak için depoyu herkese açık yapmanız gerekir.

## İçerik ilkesi

Sitedeki yetenekler, mimari ve sayılar ürünün sistem belgesinden (`docs/SISTEM.md`) ve çalışan arayüzden alınmıştır.
Sahte müşteri yorumu, hayali kurulu güç ya da getiri garantisi yoktur. Doğrulanmamış model değerleri ürünle
aynı biçimde **VARSAYIM** olarak anılır.

Ekran görüntülerini yenilemek gerekirse: uygulamayı yerelde çalıştırın (`:5173`, `:3000`, `:8000`), aynı ekranları
1440×900 görünüm ve `deviceScaleFactor: 2` ile çekip `assets/screenshots/` altındaki dosyaların yerine koyun
(dosya adlarını koruyun).

Gizlilik ve atıf: ekranlar gerçek bir parselin konumunu ya da çizimini göstermez. Görüntüler, canlı kurulumdan ayrı veri
klasörüyle çalışan ikinci bir örnekten (temsili Antalya konumu, parsel çizimsiz) alınır. Varsayılan finans girdileriyle
hesaplanan NPV vitrinde gösterilmez; yatırım göstergeleri müşterinin girdisiyle hesaplanır. Veri atfı altbilgidedir
(Open-Meteo CC BY 4.0, PVGIS, NASA POWER, EPİAŞ). `assets/ornekler/` örnek rapor PDF'lerini taşır.
