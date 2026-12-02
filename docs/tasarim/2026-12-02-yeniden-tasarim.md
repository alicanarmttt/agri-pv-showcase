# Vitrin sitesi yeniden tasarımı (2 Aralık 2026)

## 1. Amaç ve neden

Site, teknik ayrıntıya hâkim olmayan bir yöneticiye (yatırımcı, enerji/tarım şirketi müdürü, işe alım yapan yönetici)
Agri-PV Optimizer'ı ayakta çalışan bir ürünün markası gibi anlatır. CV'de bağlantı olarak verilir.
Teknik ayrıntı GitHub README'de kalır; site hikâye ve değer anlatır.

Ziyaretçi sayfanın sonunda şunları aklında tutmalı:

1. İstediği kurulum ve şartlarla yapacağı projenin katma değerini kurmadan önce görebilir, yönetebilir, aksiyon alabilir.
2. Platform hem bugünkü sistemleri (sabit, takipli GES, klasik Agri-PV) gerçekçi simüle eder hem de yeni nesil
   hareketli Agri-PV için kendi karar motorunu geliştirip ölçer (Ar-Ge).
3. Avrupa, tarım arazisini hem ürün hem elektrik için kullanmayı kurala ve teşvike bağlıyor; bu yüzden bitkiyi, ışığı
   ve fiyatı birlikte okuyan optimize karar motorları gerekiyor. Türkiye'de bu çerçeve henüz yok: alan boş.
4. "Bu bir gösteri mi, gerçekten yapılmış mı?" sorusu, çalışan ürünün ekran görüntüleri ve kayıtlarıyla cevaplanır.

**Ana mesaj:** "Tarla hem ekmek hem elektrik verebilir. Bitkiyi, ışığı ve fiyatı birlikte okuyan bir motorla, kurmadan önce görün."
**Başlık sürümü:** "Hem ekin, hem enerji. Kurmadan önce görün."

## 2. Hedefler, hedef dışı, karşı hedefler

**Hedefler**
- Kaydırdıkça değişen tam ekran sahneler; çağdaş, yeni nesil, profesyonel his.
- Her bölüm tek bir fikri anlatır; metin kısa, reklam dili.
- Çalışan ürünün gerçek ekranları ve kısa döngü videoları kanıt olarak kullanılır.
- Telefonda akıcı açılır ve kayar.

**Hedef dışı**
- Teknik mimari, test sayıları ayrıntısı, LLM anlatı mimarisi, olgu sözlüğü: README'ye gider.
- Tam 3D WebGL sahnesi (ileride ayrı plan olabilir).
- Sunucu, veritabanı, form arka ucu, ücretli barındırma.

**Karşı hedefler (teknik olarak çalışsa da başarısızlık sayılır)**
- Uydurma rakam ya da kaynaksız iddia. Projenin ilkesi sitede de geçerli: her sayı ürün çıktısından ya da `KAYNAKLAR.md`'deki bir kaynaktan gelir.
  "Simülasyon sonucudur, saha ölçümü değildir" notu kanıt bölümünde görünür kalır.
- Yazılımcı sitesi gibi görünmesi (kod blokları, terminal estetiği, mimari şemalar).
- Referans siteyi (solarpunkhq.com) taklit eder görünmesi: onun görselleri, metni, neon yeşili, illüstrasyon tarzı kullanılmaz.
- Telefonda takılan, ilk ekranı geç açılan ağır sayfa.
- Gerçek bir kurum, kişi ya da markayı taklit eden içerik.

## 3. Kısıtlar

- GitHub Pages, `main` kökünden yayın, derleme adımı yok, tüm yollar göreli (`./`).
- Dil Türkçe.
- Depo halka açıktır: kişisel veri, `.env`, iç kayıt (`.data/`) girmez. İletişim bilgileri `app.js` başındaki `CONTACT` nesnesinden.
- Rakamlar mevcut sitedeki doğrulanmış 18 sezon çıktısından (bkz. §7 Kanıt) ve `KAYNAKLAR.md`'den.

## 4. Yaklaşımlar

1. **Statik site + GSAP ScrollTrigger + Lenis (seçildi).** HTML/CSS/JS, kütüphaneler depoya konur (vendor), bölüm başına
   ES modülü, görseller betikle WebP'ye küçültülür. GitHub Pages olduğu gibi yayınlar, bakım yükü en az.
   Eksisi: yeni görsel eklenince küçültme betiği elle çalıştırılır.
2. **Vite + GitHub Actions.** Otomatik görsel optimizasyonu ve dosya düzeni; ama derleme ve CI bakımı bir vitrin için kazancından büyük.
3. **Three.js 3D sahne (elendi).** Etkileyici ama ağır; yöneticinin telefonunda takılırsa ilk izlenim bozulur. 3D hissi SVG/CSS ile verilir.

Seçim: kullanıcı nasıl kurulacağını Claude'a bıraktı; 1. yol Claude'un kararıdır.

## 5. Görsel dil

**Referanstan alınan yapı (taklit değil, dil):** büyük ve sıkı harf aralıklı başlıklar; tam ekran görsel bölümler ile bol
boşluklu sakin bölümlerin ritmi; görsel üstünde buzlu cam kartlar; büyük yuvarlak köşeli kutular; tek canlı vurgu rengi;
kaydırdıkça grileşen/aydınlanan metin satırları; metne gömülü küçük hap biçimli görsel.

**Renk (logodan):**

| Rol | Renk | Anlamı |
|---|---|---|
| Ana vurgu, bitki | Yaprak yeşili `#619048`, koyusu `#3E6430`, açığı `#8CC56B` | Düğmeler, vurgulanan kelime, şerit, Avrupa'da kurallı ülke, bitki köşesi, dane oranı serisi |
| İkincil, elektrik/fiyat | Panel mavisi `#158FD0`, koyusu `#0C5D8A` | Fiyat/enerji köşesi, grafik serisi, Türkiye (henüz tanım yok) |
| Güneş (yalnızca anlamsal) | Güneş sarısı `#FDC94F` | Yalnızca güneşin kendisi ve üçgende ışık köşesi; düğme, şerit, başlık vurgusu olarak kullanılmaz |
| Zemin açık (ağırlıklı) | Beyaz `#FFFFFF`, açık zemin `#F6F8F3`, yeşil tint `#EEF5EA` | Bölümlerin çoğu |
| Zemin koyu (gerekirse) | Orman yeşili `#0E2A1C` | Fotoğraflı sahneler dışında koyu gereken yer ve alt bilgi; siyah/kömür zemin kullanılmaz |
| Metin ikincil | Gri `#777A88` | Alt metin, grileşen satırlar |

Kesin tonlar logodan örneklenir ve kontrast (WCAG AA) kontrolünden geçer.

**Yazı:** başlıkta geometrik grotesk (Manrope ya da benzeri, açık lisanslı, depoya konur), gövdede Inter. Başlık 88–96 px,
harf aralığı −%3; gövde 18–24 px.

**Logo:** `docs/logo.jpg` (kullanıcı tasarımı). Yeri: üst menü sol köşe, sekme simgesi, alt bilgi. Beyaz zeminli JPG olduğu için
koyu sahnelerde saydam PNG/SVG gerekir; kullanıcı sonra ekler. Şimdilik açık zeminde yuvarlak rozet içinde gösterilir.

**Fotoğraf dünyası (kullanıcı seçimi: A, sinematik gerçek fotoğraf):** Anadolu, yeşil buğday, dron ve alçak açılar,
temiz sabah ışığı ve mavi gökyüzü (yeşil ve mavi ağırlıklı; altın/turuncu tonlar yalnızca kapanış F7'de). Üzerine koddan çizilen ince çizgi, etiket ve sayı katmanları biner: "gerçek tarla + dijital ikiz".

## 6. Hareket ilkeleri

- Lenis ile pürüzsüz kaydırma; GSAP ScrollTrigger ile kaydırmaya bağlı (scrub) sahneler ve sabitlenen (pin) bölümler.
- Hareket anlam taşır: paneller döner, güneş yay çizer, sezon akar, üçgende karar noktası kayar. Süs için hareket yok.
- Sabitleme (pin) yalnızca iki sahnede: 6. Karar üçgeni ve 9. Ürün galerisi. Diğer bölümler normal akışta, kaydırdıkça açılan
  animasyonlarla ilerler; hızlı göz atan ziyaretçi "kaydırıyorum ama sayfa ilerlemiyor" hissi yaşamaz.
- "Saat saat karar" mekaniği yalnızca 6. bölümde. 4. bölüm saatsiz, tek hamlelik görsel geçiştir.
- `prefers-reduced-motion` açıksa sahneler durağan son hâliyle gösterilir.
- 1024 px altında sabitlenen sahneler alt alta dizilen sade sürüme döner; ağır katmanlar yüklenmez.
- Görseller WebP, iki boy (masaüstü 2560 px, mobil 1080 px), ilk ekran dışındakiler gecikmeli yüklenir.

## 7. Akış (bölüm bölüm)

Başlık metinleri öneridir; uygulamada son hâli verilir.

**Üst menü (sabit):** logo · Nasıl çalışır · Karar motoru · Kanıt · Ürün · [Demo talep et]. Koyu sahne üstünde açık, açık sahne üstünde koyu.

### 1. Açılış (tam ekran fotoğraf: F1)
- Başlık: "Hem ekin, hem enerji." Alt satır: "Bitkiyi, ışığı ve fiyatı birlikte okuyan Agri-PV karar motoru. Kurmadan önce görün."
- Düğmeler: [Demo talep et] [Nasıl çalışır ↓].
- Hareket: fotoğrafta kaydırmayla yavaş yakınlaşma; başlık kelime kelime belirir.
- Alt şerit (referanstaki görev şeridinin karşılığı, yaprak yeşili): "Aynı arazi · iki hasat · tek karar motoru".

### 2. Gerilim (açık zemin + bölünmüş görsel: F2, F6, F5)
- Büyük metin, kaydırdıkça satır satır aydınlanır: "Arazi kıt. Güneş tarlaya mı düşmeli, panele mi? Bugüne kadar cevap 'biri' idi."
- Hareket (sabitleme yok): iki ayrı fotoğraf CSS `clip-path` ile ortadan bölünür; sol F2 (sade buğday tarlası), sağ F6 (klasik GES).
  Bölüm geçerken iki yarı birbirine kayar ve üçüncü görsele, F5'e (panel altı tarla) açılır.

### 3. Avrupa (koyu zemin, SVG harita, fotoğraf yok)
- Başlık: "Avrupa cevabını verdi: ikisi birden."
- Normal akış (sabitleme yok); harita görünüme girerken ülkeler sırayla yanar, kartlar kaydırdıkça tek tek açılır:
  - Almanya: panel altında verim, panelsiz referansın en az %66'sı (DIN SPEC 91434).
  - Fransa: en az %90 ve tarımsal gelir düşmeyecek (Code de l'énergie L. 314-36, R. 314-114).
  - İtalya: agrivoltaik tanımı ve PNRR teşviki (MASE Linee Guida 2022, DM 436/2023).
  - Türkiye kesik çizgili: "Agrivoltaik tanımı henüz yok. GES yalnızca kuru marjinal arazide." (RG 04.04.2026, 33214).
- Kapanış satırı: "Kural netleşiyor. Kazanan, iki hasadı birlikte yönetebilen olacak."
- Kaynaklar kartın altında küçük dipnot. Rakam ve madde metni `KAYNAKLAR.md` ile birebir kontrol edilir.

### 4. Dönüm noktası (fotoğraf F3 + SVG panel kesiti)
- Başlık: "Panel artık yalnızca güneşi izlemiyor. Bitkiyi de dinliyor."
- Hızlı geçiş sahnesi (sabitleme yok, saat yok): yandan panel sırası ve altında buğday şeritleri (SVG, F3'ün üstünde yarı saydam).
  Bölüm geçerken paneller tek hamlede "güneşe dik" konumdan "bitkiye ışık bırak" konumuna döner, ışık şeritleri bitkiye iner.
- Tek satır: "Gerektiğinde elektrikten biraz vazgeçer, bitkiye ışık bırakır." Saat saat ayrıntı 6. bölüme kalır.

### 5. Dijital ikiz (dron fotoğrafı F4 + veri katmanları)
- Başlık: "Tarlanızın dijital ikizi. Gerçek konum, gerçek hava, gerçek fiyat."
- Normal akış (sabitleme yok); F4 üstünde katmanlar kaydırdıkça tek tek belirir: konum iğnesi → hava (ışınım, sıcaklık) → saatlik elektrik fiyatı eğrisi
  → bitki evresi. Sonra "bir sezon tek kaydırmada": ekimden hasada gün sayacı, bitki evresi simgeleri (fide → başak → sarı).
- Alt metin: "Bir sezonu dakikalar içinde yaşatır; kurmadan önce sonucu gösterir."

### 6. Karar üçgeni (koyu zemin, fotoğraf yok)
- Başlık: "Her karar üç soruya cevap verir."
- Üç köşe, kendi rengiyle:
  - Bitki (yeşil): "Bugün ne kadar ışığa ihtiyacı var?"
  - Işık (sarı): "Gökyüzü bugün ve yarın ne verecek?"
  - Fiyat (mavi): "Elektrik hangi saatte daha değerli?"
- Ortada panel simgesi. Sabitlenen sahne: kaydırdıkça saat ilerler, karar noktası üçgen içinde ağırlığın olduğu köşeye kayar,
  panel simgesinin açısı değişir, altta tek satır gerekçe ("11:00 · fiyat düşük, bitki ışık açığında → ışık bırak").
- Alt not: "Her şeyin önünde güvenlik: fırtına ya da veri kaybında panel park eder."
- Kaynak: akıllı motorun gerçek girdileri (bitki bütçesi, ışık ve hava tahmini, EPİAŞ PTF). Saat satırları ürünün /karar
  ekranındaki gerçek bir günden alınır; alınamazsa "temsili" etiketi konur.

### 7. İki dünya (iki fotoğraf F5, F6)
- Başlık: "Aynı profesyonel simülasyon. İki dünya."
- Yan yana iki büyük kart; kaydırınca soldan ve sağdan gelir, üzerine gelince genişler:
  - Sol, F5: "Yeni nesil Agri-PV": bitki + elektrik; akıllı karar motoru, klasik Agri-PV kuralları, takipli panel + bitki.
  - Sağ, F6: "Klasik güneş santrali": sabit ve güneş takipli panel; kayıplar, ufuk, evirici, P50/P90.
- Altında yedi senaryo hap biçiminde tek sıra: Sabit panel · Güneş takipli · Sabit Agri-PV · Takipli + bitki · Geleneksel Agri-PV · Akıllı Agri-PV · Panelsiz tarla.

### 8. Kanıt (açık zemin, grafik)
- Başlık: "18 sezon. Aynı tarla. Dört strateji."
- Alt metin: "Antalya'da temsili konumda 3,37 MWp örnek kurulum, kışlık buğday, 2005–2023 gerçek saatlik hava."
- Grafik: yatay eksen yıllık enerji (MWh/yıl), dikey eksen dane oranı (%). Dört nokta kaydırmayla yerine oturur:
  - Akıllı Agri-PV: 6.145 MWh/yıl, %91,9, hedef 18/18 sezon
  - Geleneksel Agri-PV (DLIT): 5.633 MWh/yıl, %92,0
  - Güneş takipli + bitki: 6.792 MWh/yıl, %73,1
  - Sabit panel + bitki: 6.005 MWh/yıl, %63,4
- Üç sayaç: "Aynı dane oranında +%9,1 enerji" · "Yılda +369 bin TL enerji değeri" · "18 sezonun 18'inde bitki hedefi".
- Görünür not: "Simülasyon sonuçlarıdır, saha ölçümü değildir. Ürün fiyatı uydurulmaz; enerji ↔ dane takasını ürün fiyatınızla siz değerlendirirsiniz."
- Güven şeridi: "Sabit panel üretimi PVGIS referansından %1,8 farklı (kabul ±%5)" · "1.200'ü aşkın otomatik test".
- Rakamlar mevcut `index.html` §"18 sezon, dört senaryo" bölümünden birebir alınır. Türetme: +%9,1 = 6.145 / 5.633 − 1;
  +369 bin TL = 10,30 − 9,93 milyon TL/yıl (yuvarlanmamış değerden). Test sayısı: Python 572 + Node 288 + ön yüz 348 = 1.208
  (2 Aralık 2026, ana depo `CLAUDE.md` §7).
- Ülke kuralları `agri-pv-optimizer/docs/KAYNAKLAR.md` ile doğrulandı: Almanya %66 (satır 22), Fransa %90 (satır 21), Türkiye RG 33214 (satır 27).

### 9. Yönetim: çalışan ürün (açık/koyu geçiş)
- Başlık: "Sahada canlı. Masada rapor."
- Sabitlenen yatay kaydırmalı galeri; her kart dizüstü/tarayıcı çerçevesinde ekran ya da 5–8 sn sessiz döngü video:
  Canlı Tarla · Karar Motoru · Simülasyon Stüdyosu · Analiz · Fizibilite · Satış öncesi rapor.
- Her kartta tek cümle yönetici dili (ör. "Fizibilite: P50/P90 üretim ve gelir, her sayının kaynağıyla").
- [Örnek raporu indir (PDF)] düğmesi: `assets/ornekler/ornek-simulasyon-raporu.pdf`.

### 10. Kapanış (tam ekran fotoğraf F7)
- Başlık: "Kendi tarlanızla görelim."
- Alt metin: "Konumunuzu ve tarla sınırınızı paylaşın; yedi senaryoyu gerçek hava ve saatlik fiyatla aynı parselde kıyaslayalım."
- Düğmeler: [E-posta ile demo talep et] [LinkedIn].

**Alt bilgi:** logo · "Agri-PV Optimizer" · Teknik ayrıntı: GitHub README bağlantısı · Geliştiren (ad, LinkedIn) · veri atıfları
(Open-Meteo CC BY 4.0, PVGIS, NASA POWER, EPİAŞ) · "Konum temsilidir".

## 8. Fotoğraf üretim listesi

Ortak stil eki (her komutun sonuna): *photorealistic, cinematic, shot on full-frame camera, natural light, Anatolian landscape,
fresh green and clear blue tones, crisp clean morning light, no text, no logos, no people facing camera, high dynamic range.*
Her fotoğraf yalnızca bir kez üretilir: 16:9, en az 2560 px genişlik. Mobil sürüm aynı fotoğraftan kırpılır (`object-position`);
konu bu yüzden kadrajın ortasına yakın tutulur. Başlık metni gelecek yer boş bırakılır. Toplam 7 fotoğraf; üreten kullanıcıdır.

| Kod | Bölüm | Komut (İngilizce, üretim aracına) | Not |
|---|---|---|---|
| F1 | Açılış | Wide early-morning shot under a clear blue sky of a green winter wheat field in central Anatolia, rows of elevated single-axis solar trackers about 4 m high running across the field, panels slightly tilted toward the rising sun, soft shadows on green wheat, sun low on the right, empty sky on the left third for headline | Sol üçte bir boş (başlık) |
| F2 | Gerilim (sol yarı) | Pure green winter wheat field in clear morning light, no structures, horizon line at the lower third, wind moving the wheat gently | Sağ yarıda F6 kullanılır; F6 ile aynı ufuk hizası ve ışık |
| F3 | Dönüm | Low-angle side view along one row of elevated solar trackers over wheat, panels rotated, strips of sunlight and shade alternating on the crop, late morning light, clear blue sky | Üstüne SVG panel kesiti biner; orta bölge sade |
| F4 | İkiz | Top-down drone photo of an agrivoltaic field: parallel rows of solar trackers with wheat strips between them, geometric pattern, soft morning light | Üstüne veri katmanları çizilir |
| F5 | İki dünya (sol) | Eye-level shot under an agrivoltaic installation, healthy green wheat beneath elevated panels, light filtering through gaps | Kart, dikey kırpma 4:5 da gerekir |
| F6 | İki dünya (sağ), Gerilim (sağ yarı) | Utility-scale fixed-tilt solar power plant on bare gravel land, long rows of panels, clean industrial look, clear morning light, horizon line at the lower third | Kart, 4:5 kırpma; F2 ile aynı ufuk ve ışık |
| F7 | Kapanış | Wide dusk shot over an agrivoltaic wheat field, panel silhouettes against an orange-violet sky, calm and hopeful mood, generous empty sky for text | Orta-üst boş (başlık) |

Fotoğraflar gelmeden önce aynı oranda, renk tonuna uygun degrade yer tutucular kullanılır; site fotoğrafsız da bozulmadan çalışır.

## 9. Ürün kanıt malzemesi

- Mevcut ekran görüntüleri (`assets/screenshots/*.png`, 1440×900 2×): yeniden kullanılır.
- Yeni: yerel uygulamadan Playwright ile 5–8 sn sessiz döngü videoları (WebM + MP4, ≤ 1,5 MB/adet): Canlı Tarla panel hareketi,
  Karar Motoru gün planı, Simülasyon koşusu, Analiz grafikleri. Kayıtta kişisel veri, gerçek parsel koordinatı ya da anahtar görünmez;
  konum temsili kalır.
- Örnek PDF rapor korunur.

## 10. Dosya düzeni (öneri)

```
index.html
styles/        tokens.css, base.css, sections.css
scripts/       main.js (Lenis + ScrollTrigger kurulumu), sections/*.js (bölüm başına), contact.js
vendor/        gsap.min.js, ScrollTrigger.min.js, lenis.min.js
assets/        logo/, photos/ (WebP, iki boy), screenshots/, videos/, ornekler/, fonts/
tools/         optimize-images.py (kaynak → WebP iki boy)
docs/tasarim/  bu belge
```

Eski `styles.css` ve `app.js` yeni yapıya taşınır; `CONTACT` nesnesi korunur.

## 11. Kararlaştırılanlar (kullanıcı)

- Metin ve akış (fotoğraflardan sonraki inceleme): metinler çeviri dili değil doğal Türkçe, jargonsuz (dane oranı yerine ürün verimi,
  P50/P90 yerine ortalama ve kötü yıl, platform yerine yazılım). Gerilim sahnesi ekranın ortasında sabitlenir: önce iki ayrı dünya,
  kaydırınca yarılar açılır, Agri-PV görününce akış sürer. Avrupa bölümünde yüzdeler yerine ülkelerin Agri-PV'ye bakışı
  (Fransa: önce tarım; Almanya: ana kullanım tarım; İtalya: devlet desteği; Türkiye: tarım arazisi koruması), kaynak KAYNAKLAR.md.
  Dijital ikiz tanımı sayfada. Galeri "Yazılımın içinden", görseller tıklanınca büyür. Alt bilgide GitHub teknik ayrıntı bağlantısı (yakında).
- Renk (1. parça incelemesi sonrası): tasarım yeşil ağırlıklı; logodaki beyaz, mavi, yeşil öne çıkar. Sarı yalnızca güneşte.
  Siyah zemin yok; Avrupa bölümü açık zeminde. Koyu gereken yerde orman yeşili.
- Akış: 10 bölüm, 6. bölüm karar üçgeni (bitki, ışık, elektrik fiyatı), 7. bölüm Agri-PV ve klasik GES yan yana.
- Fotoğraf dünyası A: sinematik gerçek fotoğraf.
- Ürün ekranları "gerçekten yapılmış mı?" sorusunu azaltmak için yerinde kullanılır.
- Ücretli barındırma yok; GitHub Pages. 3D sahne şimdi yok, istenirse ayrı plan.
- Logo kullanıcıdan; yer ayrılır, saydam sürüm sonra gelir.
- Renk paletinde logo renklerine önem verilir.
- Fotoğrafları kullanıcı üretir; her biri tek 16:9, mobil kırpma koddan.
- İletişim: e-posta kullanıcının adresi (`scripts/contact.js`), LinkedIn https://www.linkedin.com/in/alicanarmut/. GitHub README bağlantısı
  kullanıcı ayrı README'yi oluşturunca eklenir; o zamana kadar bağlantı gizli kalır.
- Dış görüş (Gemini) kabul edildi: sabitleme yalnızca 6 ve 9'da; 4. bölüm saatsiz hızlı geçiş; F2 iki ayrı fotoğraf + `clip-path`;
  uygulama üç parça hâlinde (aşağıda §14).

## 12. Claude'un verdiği kararlar (kullanıcı kontrol eder)

- Videoları Claude kaydeder: ana depodaki uygulama yerelde (`:8000`, `:3000`, `:5173`) temsili konumla çalıştırılır. Kayıt alınamazsa
  galeri mevcut PNG'lerle aynı çerçevede çalışır; tasarım iki duruma da uyar.
- Karar üçgeni (6. bölüm) saat satırları bir veri dosyasından (`assets/data/karar-gunu.json`) okunur. Önce ürünün /karar ekranından
  gerçek bir gün dışa alınır; alınamazsa aynı dosya elle yazılır ve sahnede "temsili gün" etiketi görünür.
- Fotoğraf üstü katmanlar (F3 kesiti, F4 veri katmanları) fotoğrafa sabit koordinatla bağlanmaz; görece konumla çizilir.
  Böylece yer tutucuyla da, gelen fotoğrafla da çalışır; fotoğraf gelince yalnızca ince ayar yapılır.
- Logo: saydam sürüm gelene kadar koyu sahnelerde kırık beyaz yuvarlak rozet içinde gösterilir.
- Alt bilgide "Geliştiren: Alican Armut" (git kullanıcı adından ve LinkedIn bağlantısından; kullanıcı düzeltebilir).

## 13. Uygulayıcıya kalanlar

- Başlık ve metinlerin son hâli (bu belgedeki öneriler çerçevesinde, rakamlar değişmeden).
- Kesin renk tonları ve kontrast ayarı; yazı tipi seçimi (açık lisans şartıyla).
- Animasyon zamanlamaları, kolaylaştırma eğrileri.
- Harita SVG'si (açık lisanslı kaynak, atıflı).
- Video kayıt senaryosu ve kırpma.

## 14. Uygulama sırası (üç parça, her parça sonunda tarayıcıda kaydırma kontrolü)

1. İskelet: dosya düzeni, `tokens.css`, yazı tipleri, menü, Lenis + ScrollTrigger kurulumu, bölüm 1–3.
2. Bölüm 4–6 (karar üçgeni ve veri dosyası dahil).
3. Bölüm 7–10, videolar, alt bilgi, mobil ve `prefers-reduced-motion` geçişi, görsel küçültme betiği.

Her parça kendi commit'i; parça bitince kullanıcı tarayıcıda kaydırma hissini kontrol eder, sonra sonraki parçaya geçilir.
