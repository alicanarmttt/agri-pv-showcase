# Agri-PV Optimizer

**[English](README.md)** · **Türkçe** · **[Deutsch](README.de.md)**

Aynı tarlada hem ürün hem elektrik üreten **Agri-PV** sistemleri için karar motoru ve simülasyon yazılımı. Gerçek konum, gerçek hava ve gerçek saatlik elektrik fiyatıyla çalışır; panelin her saat hangi açıda duracağına bitkinin ihtiyacını ve elektriğin o saatteki değerini birlikte tartarak karar verir.

**Tanıtım sitesi:** https://alicanarmttt.github.io/agri-pv-showcase/?lang=tr · **Tanıtım videosu (01:08):** https://alicanarmttt.github.io/agri-pv-showcase/video.html · **Geliştirici:** Alican Armut · [LinkedIn](https://www.linkedin.com/in/alicanarmut/)

> Bu depo projenin vitrinidir: tanıtım sitesini (Türkçe, İngilizce, Almanca), bu teknik özeti ve seçilmiş [kod örneklerini](code-samples/) içerir. Ürünün kaynak kodu (Python motoru, Node sunucusu, React arayüzü) ve akıllı karar motorunun çekirdeği özel bir depoda tutulur; mimari ya da kod üzerine konuşmaktan memnuniyet duyarım.

| Bir bakışta | |
|---|---|
| **Rolüm** | Baştan sona: mimari, simülasyon motoru, arka uç, ön yüz, testler |
| **Teknoloji** | Python (FastAPI, pvlib, PCSE/WOFOST) · Node.js · React |
| **Durum** | Ar-Ge. Simülasyon PVGIS ve yayımlanmış bir deneyle doğrulandı; sahada henüz denenmedi |
| **Ölçek** | yaklaşık 48 bin satır kod · 1.200'ü aşkın otomatik test |

### 1 Dakikalık Teknik Tanıtım Videosu

<p align="center">
  <a href="https://alicanarmttt.github.io/agri-pv-showcase/video.html">
    <img src="assets/video-poster.jpg" alt="Agri-PV Optimizer — 1 Dakikalık Teknik Tanıtım Videosunu İzle" width="100%">
  </a>
</p>
<p align="center"><sub>Oynatmak için görsele tıklayın (01:08 · Türkçe seslendirme).</sub></p>

<p align="center">
  <img src="assets/screenshots/tr/live-field-light.webp" alt="Canlı Tarla ekranı" width="49%">
  <img src="assets/screenshots/tr/decision-engine.webp" alt="Karar Motoru ekranı: panel neden bu açıda" width="49%">
</p>

## Çözdüğü problem

Panelin altında ürün yetişiyorsa iki hedef çatışır. Elektrik için panel güneşe dik durmalıdır; bitki ise bazen gölgeye (sıcak, aşırı ışınım), bazen ışığa (serin, bulutlu, günlük ışık hedefinin gerisinde) ihtiyaç duyar. Sabit kurallar bu dengeyi ya elektrik ya ürün aleyhine bozar.

Bu proje iki iş yapar ve ikisi **aynı kodu** çalıştırır:

1. **Satış öncesi simülasyon:** yedi senaryoyu (sabit panel, güneş takipli panel, sabit Agri-PV, geleneksel Agri-PV, akıllı Agri-PV, panelsiz tarla…) aynı tarlada, aynı havada yan yana koşturur; enerji, gelir, ürün ve su sonuçlarını P50/P90 ve finans metrikleriyle raporlar.
2. **Sahada canlı karar:** aynı kontrol zinciri (veri → güvenlik → karar → açı → hareket motoru) sahadaki tracker'ı yönetmek üzere tasarlandı.

## Mühendislik kararları

| Karar | Neden |
|---|---|
| **Üç servis:** Python motoru, Node sunucusu, React arayüzü | PV ve bitki modelleri için olgun ekosistem Python'da (`pvlib`, `PCSE`); çoklu bağlantı ve dış API trafiği Node'a, sık değişen arayüz React'e uygun. |
| **Python durumsuz ve ağsız** | Durum istekle gelir, yanıtla döner. Aynı girdi aynı sonucu verir; test ve çoğaltma kolaylaşır. Dış veriyi yalnızca Node çeker. |
| **Tek döngü: canlı tick, 1 gün ve tarih aralığı aynı kodu çalıştırır** | Sahada görülen karar ile simülasyonda aynı saat için verilen karar farklılaşamaz. "Canlı adımlar = toplu koşu" eşitliği testle kilitli. |
| **Kurulum şeması tek kaynak** (Pydantic, `extra="forbid"`, fiziksel sınırlar) | Yazım hatası ve imkânsız değerler hesaba girmeden reddedilir. Node ve React şemayı kopyalamaz, Python'dan okur. |
| **Güvenlik kilidi stratejinin önündedir** | Fırtına ya da veri kaybında panel park eder. Canlı modda veri yoksa demoya düşülmez; sahte veriyle panel sürülmez. |
| **"Uydurma değer yok"** | Her fizik değeri bir kütüphaneden, veri sayfasından ya da yayından gelir; kaynağı yazılır, doğrulanmadıysa `verified: false` kalır. |
| **LLM karar vermez** | Yapay zekâ açı ya da mod seçmez, hiçbir sayının kaynağı olmaz. Kapalıyken ürün eksiksiz çalışır. |

```mermaid
flowchart LR
    subgraph Veri["Dış veri"]
        W["Open-Meteo · NASA POWER · PVGIS"]
        P["EPİAŞ saatlik fiyat"]
    end
    subgraph Node["Node (durumu tutar)"]
        I["Veri toplama · canlı tick · kurulum"]
    end
    subgraph Py["Python motoru (durumsuz)"]
        L["Tek döngü<br/>güvenlik → karar → açı → hareket"]
        F["pvlib: güneş, panel, gölge"]
        C["WOFOST: bitki ikizi · FAO-56: su"]
    end
    UI["React arayüzü<br/>Canlı · Karar · Analiz · Rapor"]
    W --> I
    P --> I
    I -->|"kurulum + hava + durum"| L
    L --> F
    L --> C
    L -->|"satır + yeni durum"| I
    I --> UI
```

## Akıllı karar motoru

Çiftçinin önceliği bitkidir: motor bitkiyi koruma hedefinin (örneğin panelsiz referans tarlanın veriminin %90'ı) üstünde tutarken elektriğin TL değerini en yükseğe çıkarır.

- **Saatlik seçim:** her saatin başında aday açılar (güneşi izle, tersine izle, ışık diz noktası, ışığı eşle) arasından *TL + λ × dane katkısı* skoru en yüksek olan seçilir.
- **λ (ışığın gölge fiyatı):** her gece dijital ikizin sezon sonu verim tahmininden yeniden türetilir. Bitki hedefin gerisindeyse λ yükselir, panel ışık bırakır; hedefin önündeyse düşer ve panel elektriğe döner.
- **Dijital ikiz:** panellerin arasındaki tarla 8 şeride ayrılır, her şeridin ışığı ve sıcaklığı ayrı hesaplanır, bitki her gün WOFOST ile bir adım büyür. Motor ikize "bu ışık payıyla sezon sonu verim ne olur?" diye sorar.
- **Isı kısıtı ve yedekler:** sıcak günde panel bitkiyi gölgeler. İkiz ya da tahmin yoksa motor sessizce kapanmaz; basit kurala düşer ve bunu satırda etiketler.
- **Tahmin:** gelecek hava için Open-Meteo'nun arşivlenmiş tahminleri kullanılır; simülasyonda motor geleceği gerçekte olduğundan fazla bilmez.

<p align="center">
  <img src="assets/screenshots/tr/analysis1.webp" alt="Analiz: senaryo kıyası" width="49%">
  <img src="assets/screenshots/tr/simulation-report.webp" alt="Satış öncesi simülasyon raporu" width="49%">
</p>

## Sonuçlar ve doğrulama

Antalya'da temsili tarla (3,37 MWp örnek kurulum, kışlık buğday, 2005–2023 gerçek saatlik hava), 18 sezon, dört yöntem aynı koşullarda:

| Yöntem | Elektrik (MWh/yıl) | Ürün verimi (18 sezon medyanı) |
|---|---|---|
| Akıllı Agri-PV | 6.145 | %91,9 |
| Geleneksel Agri-PV | 5.633 | %92,0 |
| Güneş takipli panel + bitki | 6.792 | %73,1 |
| Sabit panel + bitki | 6.005 | %63,4 |

Akıllı motor, aynı ürün veriminde geleneksel Agri-PV'ye göre **%9,1 daha fazla elektrik** üretti ve 18 sezonun hepsinde bitki hedefini tuttu. *Bunlar simülasyon sonuçlarıdır, saha ölçümü değildir.*

- **PVGIS kıyası:** sabit panelin yıllık üretimi Avrupa Komisyonu'nun PVGIS hesabından %1,8 sapıyor (testte kabul sınırı %5).
- **Kärrbo tekrar testi:** yayımlanmış bir Agri-PV deneyi (Tekie ve ark.) modelle yeniden üretildi.
- **Karakterizasyon testi:** motorun tam çıktısı kayıtla bit düzeyinde karşılaştırılır; yeniden düzenleme davranışı fark edilmeden değiştiremez. Davranış bilerek değişirse kayıt nedeniyle birlikte yenilenir.
- **Denetim alanı:** modelin pvfactors gibi bağımsız araçlarla kıyaslandığı, sapmaların kayda geçtiği iç bir sayfa. Bulunan sapmalar (örneğin takipli panelde ön yüz ışınımı) ayarlanarak gizlenmedi, sınırlar bölümünde duruyor.

## Teknoloji

| Katman | Kullanılanlar |
|---|---|
| Fizik ve bitki motoru | Python, FastAPI, Pydantic v2, pvlib, PCSE (WOFOST), SciPy, NumPy, Pandas |
| Sunucu | Node.js (ESM), Express, Socket.io, Zod, JWT (httpOnly çerez) |
| Arayüz | React 18, Vite, Zustand, React Router, Recharts, Tailwind |
| Veri | Open-Meteo, PVGIS, NASA POWER, EPİAŞ Şeffaflık Platformu |
| Test | pytest, `node --test`, Vitest; golden ve karakterizasyon kayıtları |

Ölçek: yaklaşık 48 bin satır kod (testler dahil), **1.200'ü aşkın otomatik test**, 480'den fazla commit.

## Dürüst sınırlar

Bu bir araştırma ve geliştirme projesidir; sahada çalışan bir ürün değildir.

- Sonuçlar simülasyondur. Bitki parametrelerinin çoğu literatürden gelir, yerel olarak **kalibre edilmemiştir**; panel altı sıcaklık modeli saha ölçümüyle doğrulanmamıştır.
- Hava verisi model ve uydu verisidir, saha sensörü değildir.
- Takipli panelin ön yüz ışınımı pvfactors'a göre yaklaşık %18 düşük çıkıyor; sebebi (dağınık ışınım modeli) bilinir ve kayıtlıdır.
- Türkiye'de agrivoltaik için bir bitki koruma eşiği yoktur; hedefler Fransa, Japonya ve DIN SPEC 91434 gibi dış kaynaklardan alınmıştır.

## Bu projeden neler öğrendim

**Ağır simülasyonu durumsuz bir Python motorunda çalıştırmak**
- Python durum tutmaz ve ağa çıkmaz: durum istekle gelir. Bu yüzden aynı motor canlı adımı, bir günü ya da 18 sezonu aynı kodla çalıştırır; "canlı adımlar = toplu koşu" eşitliği bir testle kilitlidir.
- Çok yıllı akıllı analiz birbirinden bağımsız 18 sezondur; bunları işçi süreçlere böldüm. İşçi sayısı = min(fiziksel çekirdek, boş bellek ÷ 0,6 GB, elle sınır); süreçler çekirdekler için yarışmasın diye her işçide BLAS/OpenMP iş parçacığı 1'e sabitlenir. 6 çekirdekli masaüstünde akıllı analiz 49 dakikadan 11,8 dakikaya, sade strateji 3,6 dakikadan 0,8 dakikaya indi (yaklaşık 4,2 kat; 6 kat değil, çünkü tüm çekirdekler doluyken her sezon yaklaşık %30 yavaş koşuyor).
- Sonuçlar girdi ve motor sürümünün parmak iziyle önbelleğe alınır; aynı istek 0,1 sn'nin altında döner. Uzun işler bloklamaz: sunucu bir iş kimliği döner, arayüz bunu yoklar.
- Paralel koşu gerçek bir hatayı da açığa çıkardı (yıllık sıfırlama ile değer sorgusunun sırası). Sıralı ve paralel sonuçlar birebir aynı olmak zorunda olduğundan test, sessiz bir sapmayı düzeltebileceğim kırık bir teste çevirdi.

**LLM'lerden yapılandırılmış çıktı almak, sayıları onların elinden uzak tutmak**
- Rapor anlatısında LLM'e olgu sözlüğü ve yanıt şeması içeren yapılandırılmış bir istem gönderiyorum, yapılandırılmış JSON alıyorum. Model yalnız `{{delta.revenue_pct}}` gibi yer tutucu yazabilir; sayıları kod doldurur. Yer tutucu dışındaki her rakamı ve bilinmeyen her anahtarı bir doğrulayıcı reddeder, rapor da deterministik şablona düşer. Dört gerçek çağrıda sayı hatası sıfırdı; bulduğum tek yanlış iddia türü (uydurma senaryo adı) deterministik bir ad kontrolüyle kapatıldı.
- Daha önceki bir denemede küçük bir model panel modunu seçerken 41 °C'de "azami verim" önerdi. Bu yüzden LLM kontrolden çıkarıldı: açı ve mod hiçbir zaman ondan gelmez, LLM kapalıyken ürün eksiksiz çalışır.

**Yapay zekâ destekli geliştirmeyi sürdürülebilir kılmak**
- Projeyi yapay zekâ kodlama asistanlarıyla geliştiriyorum; bunu güvenilir tutan düzen şu: sürümlü bir `CLAUDE.md` (değişmez kurallar, token bütçesi, ne zaman durup soracağı), ayrı rollere bölünmüş ajanlar (kodlayıcılar, test koşucu, her kodlayıcı commit'ini denetleyen bir denetçi, büyük planlardan önce bir Ar-Ge müdürü, fizik soruları için bir yenilenebilir enerji mühendisi) ve kullanılmadan önce doğrulanan ajan raporları.
- Tek kaynak "sistem nasıl çalışır" belgesi, tarihli geliştirme günlüğü, golden ve karakterizasyon testleri. Bunlar birlikte, yapay zekâ destekli büyük bir yeniden düzenlemenin davranışı koruduğunu kanıtlamamı sağlıyor.

**Sayıyı kanıtlamak, sınırı bilmek**
- "Doğru görünen" sayıyı bağımsız referanslarla (PVGIS, yayımlanmış bir deney, pvfactors) karşılaştırmak, sapmayı gizlemek yerine kaydetmek, ölçülen ile varsayılanı ayrı tutmak (`verified: false`).

## Sırada ne var

Bunlar projenin kurulma amacı ve aynı zamanda geleceğidir:

- **Performans:** 18 sezonluk akıllı analiz bugün 11,8 dakika sürüyor. Profil çıkarma, daha hafif dijital ikiz kopyaları, arka yüz ışınımı için bir önbellek ve daha fazla işçiyle yaklaşık 8,5 dakikayı gösteriyor; bunların hiçbiri henüz yapılmadı.
- **Veri tabanı:** koşular ve işlenen veriler bugün yerel dosyalarda tutuluyor. Bir veri tabanı (PostgreSQL) geçmişi saklayacak, koşuları zaman içinde karşılaştırılabilir ve yeniden üretilebilir kılacak.
- **Sunucuda çalışan arka uç:** demolar ve proje sunumları yerel kurulum gerektirmesin diye arka ucun bir sunucuya taşınması.
- **Modeller ve takip üzerine Ar-Ge:** bitki ve hava hesaplarının hızlandırılması, yeni güneş takip stratejileri (saatlik fiyatla yürüyen gün öncesi çizelge, model öngörülü kontrol, sıra aralığı ve yüksekliği üzerinde tasarım taramaları) ve ardından saha ölçümleriyle yerel kalibrasyon.

## Site hakkında

Tanıtım sitesi derleme adımı olmayan statik bir sayfadır (HTML, CSS, GSAP, Lenis) ve üç dilde sunulur (TR, EN, DE; dil tarayıcıdan seçilir, menüden değiştirilir). GitHub Pages'te `main` dalından yayınlanır. Site geliştirme notları: [`docs/site-notlari.md`](docs/site-notlari.md).

Veri atfı: Open-Meteo (CC BY 4.0), PVGIS (Avrupa Komisyonu JRC), NASA POWER, EPİAŞ Şeffaflık Platformu, Natural Earth (kamu malı). Anılan kuruluş ve projelerle ortaklık ya da onay ilişkisi yoktur.
