# Türkçe Çeviri — Sürüm Takibi

Growtify'ın İngilizce gelen arayüzlerini (GHL tabanlı) Türkçeye çeviren bütün katmanların tek sürüm kaydı.
Her yayın burada bir satırla görünür; D1'deki takip kaydı (`ART-growtify-ai-dev-tr-i18n-tracker-rNNN`)
bu dosyanın o anki özetidir.

## Sürüm kuralı

- Sürüm biçimi `ANA.ARA.YAMA`:
  - **YAMA** — metin düzeltmesi, birkaç eksik çeviri, terim düzeltmesi.
  - **ARA** — yeni ekran/modül kapsamı, katalog genişlemesi, yeni özellik (ör. TR/EN düğmesi).
  - **ANA** — yöntem değişikliği (ör. DOM sözlüğünden katalog katmanına geçiş) veya geriye dönük uyumsuz değişiklik.
- Yayına giden her değişiklik: sürüm artışı + bu dosyaya bir satır + (ARA/ANA ise) D1'de yeni revizyon kaydı
  (`supersedes` ile bir öncekine bağlı). YAMA'lar bir sonraki D1 revizyonunda toplu görünür.
- Katalog dosyası sürümü taşır; sayfada doğrulanır:
  - CRM: `<html data-gai-crm-tr="X.Y.Z">` (sürüm `scripts/crm-i18n/VERSION` dosyasından gelir)
  - Panel: değişiklik kaydı bu dosyada; yükleyici `?v=1` sabit kalır (dosyalar 60 sn önbellekle yenilenir).
- GHL güncellemesi bir çeviriyi bozarsa: belirti + kök neden + düzeltme YAMA satırına yazılır.

## Bileşenler ve güncel sürüm

| Bileşen | Nerede | Güncel sürüm | Durum |
|---|---|---|---|
| Öğrenci paneli | panel.growtify.ai (GHL Client Portal) | **2.8.0** | Yayında |
| Ödeme sayfası | odeme.growtify.app (GHL ödeme linki) | **1.2.0** | Yayında (2026-11-02, Worker 9c3284d1) |
| Program satın alma sayfası | panel.growtify.ai/courses/offers/* | **1.1.0** | Yayında |
| CRM | Growtify.app CRM (admin.growtify.app) | **1.31.3** | Yayında — varsayılan Türkçe (Harrington Housing ve Rentser İngilizce) |
| CRM iframe ekranları: takvim ayarları, İşletme Profili, E-posta Hizmetleri, Otomasyon, E-postalar, Satış Ortaklığı, Sohbet Sağlayıcıları | crm-takvim / crm-ayarlar / crm-eposta / crm-otomasyon / crm-epostalar / crm-ortaklik / crm-sohbet .growtify.app (workers/crm-frames) | **1.4.3** | Yayında |
| Yapay Zeka Stüdyosu | crm-studyo.growtify.app (leadgen-vibe-ai-builder) | **1.6.0** | Yayında |
| Form / Anket / Test oluşturucu | crm-formlar.growtify.app (leadgen-apps-form-survey-builder) | **1.6.3** | Yayında |
| Satış hunisi / web sitesi sayfa oluşturucu | crm-sayfa.growtify.app (page-builder) | **1.7.0** | Yayında |
| Üyelikler > Kurslar (ürünler, kurs düzenleyici, teklif ayrıntıları) | crm-uyelik.growtify.app (backend.memberships.apisystem.tech) | **1.15.2** | Yayında |
| E-posta oluşturucu | crm-eposta-tasarim.growtify.app (email-builder-prod) — şablon düzenleyici CRM sayfasında; kampanya düzenleyicisi E-postalar içinde iç içe | **1.8.1** | Açık (önce hazırla ile): şablon düzenleyici CRM sayfasında, kampanya düzenleyicisi E-postalar içinde iç içe |
| Mobil | Telefon tarayıcısı + ana ekran simgesi | — | Lansman sonrası test; kendi uygulamamız yok (CEO kararı) |

## Değişiklik kaydı

### CRM (Growtify.app CRM)
- **1.31.3** — 2027-01-02 — Takvim müsaitliğinde Perşembe "Sıklık" görünüyordu ("Thu" → "Per" → "Sıklık" zincirleme çeviri);
  düzeltildi, derleyici artık bu zinciri yakalayıp durur. Toplu silme penceresi, İşletme Profili'nde ülke ve para birimi.
- **1.31.2** — 2027-01-02 — Yeni açılan hesapta görülenler: "₺" simgeli tutarlar Türkçe biçimde (₺4.549,00 · ₺3,93 B),
  Başlangıç sayfası ve alt hesap formunda "CRM" yerine panel / müşteri takibi, posta kodu örneği, "Kişi ara".
- **1.31.1** — 2027-01-02 — Canlı ekran kontrolünde eylem listesinde kalan son dört ad (kişi birleştirme, e-posta doğrulama,
  fırsata ilişkili kayıt ekleme ve kaldırma).
- **1.31.0** — 2027-01-02 — Ana ekran taraması tamamlandı (58 sayfa, kalan 457 anahtar: Yapay Zekaya Sor aday bulma,
  yapay zeka kampanyası kitle seçici, ilişkili kayıt alanları). İş akışında "Eylem ekle" ve "Tetikleyici ekle" listeleri
  baştan sona ekranda gezildi, İngilizce kalan yaklaşık 190 ad çevrildi (GHL bu adları sunucudan veriyor, katalogda yok →
  `frames.json` `wf.text`; cümle ve başlık düzeni birlikte). Tuvaldeki "Tag added includes" özeti düzeltildi.
- **1.30.1** — 2027-01-02 — İş akışı "Eylem ekle" listesinde İngilizce kalan eylem adları (GHL adları cümle düzenine çevirdi ve
  sunucudan gönderiyor, katalogda yok): Edit conversation, Add task, Modify contact engagement score, Add/Remove contact
  followers ve benzer 20 ad. Yapay Zeka Ajanları: Weekly Creative Studio.
- **1.30.0** — 2027-01-02 — GHL güncellemesi (2026-12-25…2027-01-02, bekçi #282). Gömülü ekranlar 80 metin (iş akışı 71:
  tetikleyici kaydetme uyarıları, gelen webhook doğrulaması; stüdyo 7, takvim 2). Ana ekran: 7.904 yeni + 49 değişen anahtar,
  4.977 benzersiz metin yeni çevrildi. Başlıca: **yeni "Alt hesap oluştur" penceresi** (`locationsApp.createSubAccountV2`) ve alt
  hesap yönetimi, hesap şablonları, güvenlik merkezi, yeniden satış + WhatsApp denemesi, WordPress taşıma sihirbazı, Yapay Zekaya
  Sor başlangıç ekranı, Yıl Özeti, bildirim ayarları, uygulama uzmanları. Pencerede sunucudan gelen içerik adları → sayfa sözlüğü
  `/sub-accounts` (Panolar, Yapay Zeka Stüdyosu…). Doğrulama 0 hata. Ajansın platforma ödeme yaptığı faturalandırma ekranları,
  HIPAA belgesi ve platform ortaklık paneli bilerek İngilizce (yalnız ajans sahibi görür). Tarama 272 sayfanın yaklaşık 155'inde
  kesildi (Chrome belleği); kalan sayfalar ikinci turda.
- **1.29.1** — 2027-01-02 — İş akışı tuvalindeki özetler Türkçe. Uygulama bu cümleleri kodda İngilizce parçalardan kuruyor,
  katalogda yok: tetikleyici özeti (`Tag Added includes "x"` → `Eklenen etiket: "x"`), koşul özeti (`If "Tags" … and if …` →
  `Eğer "Etiketler" … ve …`), "None" dalı ve açıklaması, süre birimleri, VE/VEYA. `frames.json` → `wf.text` (10 metin) + yeni
  çerçeveye özel kalıp alanı `wf.rules` (23 kalıp; genel kalıplardan önce denenir, yalnız o çerçevede). Katalog değişmedi.
- **1.29.0** — 2026-12-25 — GHL güncellemesi (2026-12-21…25, bekçi #280). Gömülü ekranlar 91 metin (e-posta oluşturucu 42:
  marka bazlı sistem e-postaları; iş akışı 27: paralel kollar, tarihten önce/sonra; sayfa oluşturucu 8, stüdyo 8, e-posta
  hizmetleri 4, üyelik 2). Ana ekran (178 sayfa): 11.281 yeni + 200 değişen anahtar; 6.568 benzersiz metin yeni çevrildi:
  Yapay Zekaya Sor'un yeni arayüzü (rutinler, kasa, bellek, onaylar, ajans yönetimi), Sosyal Dinleme modülü, Performans Yapay
  Zekası ajan değerlendirmeleri, Süper Ajan paylaşımı, numara taşıma, çok hatlı arama. Laboratuvar 34 metin; Yapay Zekaya Sor'un alt sayfaları (bağlayıcılar, kanallar,
  beceriler, şablonlar) GHL kodunda sabit İngilizce → sayfa sözlüğü `/ask-ai` 231 kayıt + 2 sayı kalıbı. Doğrulama 0 hata.
  Tek kelimelik eşleşmelerde bağlam hatası ayıklandı (ör. "Mine" → "Benimkiler", "Open" düğmesi → "Aç").
- **1.28.0** — 2026-12-21 — GHL güncellemesi (2026-12-05…21, bekçi #275). Gömülü ekranlar 568 metin (iş akışı 345: yeni
  düzenleyici, MCP ile Claude/ChatGPT'den iş akışı kurma; e-posta hizmetleri 151: Mailgun anahtarı yenileme; e-posta
  oluşturucu 45, stüdyo 15, form 7, üyelik 4, ayarlar 1). Ana ekran tam tarama (160 sayfa): 4.115 yeni + 252 değişen anahtar;
  3.291'i mevcut Türkçeyle eşleşti (GHL yeni sohbet ekranını ana uygulamaya taşıdı, 3.588 anahtar), 1.076'sı yeni çevrildi:
  sohbet ilk kullanım turu, takvim yapay zekası saha hizmeti kurulumu, A2P taşıma, RCS, markalı arama, WhatsApp, görevlerde
  "görünüm", yardım masası, geçiş anahtarıyla giriş.
  Laboratuvar 75 metin. RCS gönderen kanıtında yer değişmiş iki başlık (Kanıt / Demo videosu) düzeltildi. Doğrulama 0 hata.
  Yöntem: tarama artık **İngilizce modda ham kataloğu** toplayıp `crm-en.flat.json` ile karşılaştırıyor → İngilizcesi
  **değişen** metinler de yakalanıyor (Türkçe moddaki eski tarama yalnız yeni anahtarı görüyordu; ör. "Disable Google
  sign-in" → "Allow Google sign-up & login" olmuş, Türkçesi ters anlamda kalmıştı).
- **1.27.1** — 2026-12-05 — Laboratuvar sayfası: GHL'in yeni eklediği özellik başlık ve açıklamaları (sunucudan gelen metin,
  sayfa sözlüğü) — 422 metin (Client App Builder, GPT Live 1.1, gelişmiş akıllı liste, kurs yapay zekası…).
- **1.27.0** — 2026-12-05 — Uçtan uca kontrol (CEO: "tüm sistemi uçtan uca kontrol et"). Gömülü ekranlar 127 (iş akışı 84:
  iş akışı haritası/erişim, e-posta 25, stüdyo 9, sayfa 8, ortaklık 1); ana ekran tam tarama 2.077 anahtar (1.580 mevcut
  Türkçe, 497 yeni: Laboratuvar özellik listesi 204, WhatsApp işletme kullanıcı adı 73, numara satın alma 52, itibar,
  Superagents, Voice AI tuşlama/DTMF, fırsat aşama süreleri, Uygulama Pazarı). Doğrulama 0 hata. Canlı kontrol: ödeme
  sayfası, Temel/Tam satın alma sayfaları (9.999 / 49.000 TL) ve öğrenci paneli temiz.
- **1.26.1** — 2026-11-27 — Yapay Zeka Ajanları üst sekmesi "AI Usage" → "Yapay Zeka Kullanımı".
- **1.26.0** — 2026-11-27 — Ana ekran tam tarama (126 sayfa, Türkçe modda): **4.122 anahtar**, 1.261'i mevcut
  Türkçeyle eşleşti, 2.861 yeni: **Superagents** (623: ajan, alt ajan, rutin, bilgisayar, Güvenli Depo), reklam yayınlamada
  **ChatGPT (OpenAI) reklamları** (526), **ajan kayıtları / izleme** (517), CRM ortak metinleri + akıllı liste formülleri ve
  **markalı arama** (500), diğer (695: Voice AI, sertifikalar, sohbet widget'ı, Uygulama Pazarı, marka panosu…). Doğrulama
  4.122/4.122, 0 hata; beyaz etiket ihlali yok. Katalog 5,76 → 5,99 MB (sıkıştırılmış 1,68 MB).
  Not: tarayıcıda dil EN seçiliyken tarama katmanı devre dışı görür ("unpatched") → taramadan önce `gai_crm_lang=tr`.
- **1.25.0** — 2026-11-27 — GHL güncellemesi (2026-11-19…26), gömülü ekranlar 62 metin: takvim bildirimlerinde
  **WhatsApp hesabı seçimi** (11), ayarlarda yeni kenar çubuğu simgesi / tam logo (10), e-postada yeniden adlandırma ve
  E-posta Yapay Zekası kullanım sınırı (16), iş akışında "Eki oku" yapay zeka eylemi ve tarih biçimleri (9), Yapay Zeka
  Stüdyosu model seçici (8), sayfa oluşturucuda sohbet widget'ı artık `{source}` (huni ya da site) (5), form (2), satış
  ortaklığı hakediş açıklaması (1). Doğrulama 62/62, 0 hata.
- **1.24.1** — 2026-11-19 — Sohbetler boş kutu düğmesi: GHL kelimeleri tek tek dizdiği için "Görüntüle Tümü Ekip gelen kutusu
  Sohbetler" çıkıyordu → "Tüm Ekip gelen kutusu sohbetlerini görüntüle" (sayfa kuralı).
- **1.24.0** — 2026-11-19 — Ana ekran **tam sayfa sayfa tarama** (CEO: "tümü güncel olsun"; 126 sayfa, liste yeniden
  çıkarıldı): **7.230 anahtar**. 5.651'i GHL'in eski metinleri yeni anahtarlara taşıması (aynı İngilizce → mevcut Türkçe
  kullanıldı), 1.579'u gerçekten yeni: müşteri portalı oluşturucu (383: roller ve erişim, yeni portal geçişi), reklam
  yayınlama (368: TikTok, senkron, dönüşüm yeri), yeni sohbet ekranı (449: compact composer, aramalar, Ses Analizi,
  yazma yardımı), takvim/e-posta/mağaza/Yapay Zekaya Sor/itibar/hediye kartları/telefon (379). Doğrulama 7.230/7.230,
  0 hata. Katalog 5,39 → 5,76 MB (sıkıştırılmış 1,6 MB). GHL bekçi izleri güncellendi.
- **1.23.0** — 2026-11-19 — GHL güncellemesi (2026-11-09…18), gömülü ekranlar 621 yeni metin: sayfa oluşturucu 526
  (yeni **etkinlik/bilet sayfaları**: etkinlik ayrıntısı, program, konuşmacılar, sergileyen firmalar, bilet ödeme ve onay
  ekranları — son müşterinin gördüğü metinler "siz" hitabıyla; editör tarafı "sen"), Yapay Zeka Stüdyosu 69 (Beceriler,
  Bulut), satış ortaklığı 18 (onay formu, uyumluluk, W9/W8), iş akışı 8 (test çalıştırması). Sürümler: sayfa 1.7.0,
  stüdyo 1.6.0, iframe ekranları 1.4.3. Doğrulama 621/621, 0 hata (9 uyarı: marka adı/sembol, beklenen).
- **1.22.0** — 2026-11-07 — Ana ekran taraması (103 sayfa): GHL güncellemesinden 207 yeni metin. "Yapay Zekaya Sor"un yeni
  **bilgisayar** özelliği (152: kontrol al/geri ver, arka plan işleri, onay türleri, Güvenli Depo'ya oturum kaydı, örnek
  görevler TR'ye uyarlandı), **üyelik/müşteri portalı geçiş duyurusu** (klasik portal 1 Aralık 2026'da kalkıyor, 30 Kasım'a
  kadar geri dönülebilir), Facebook ve Instagram Mağazaları, Facebook sorun giderme, telefon numarası A2P durumları (12).
  "HighLevel Marketplace" → "Uygulama Pazarı" (white-label). Doğrulama 207/207, 0 hata. GHL bekçi izleri güncellendi.
- **1.21.0** — 2026-11-07 — GHL güncellemesi (2026-11-02…06), gömülü ekranlar 28 yeni metin: sayfa oluşturucuda yeni
  **stok durumu** ayarları (23: Stokta var / Stokta az kaldı / Son {token} adet / Stokta yok, renkler, eşik), form (fatura
  adresi, "Otomatik" yükseklik), iş akışı arama anahtar kelimeleri (Metin, Metin mesajı), satış ortaklığı (ürün yükleme hatası).
  Gömülü ekran sürümleri: sayfa 1.6.7, form 1.6.3, iframe ekranları (otomasyon, ortaklık) 1.4.2. Doğrulama: 28/28, 0 hata.
- **1.20.0** — 2026-11-03 — **"Ad" → "Reklam" hatası düzeldi** (CEO: "tüm sistemde Name Reklam olarak çevrilmiş"): "First Name"
  doğru şekilde "Ad"a çevriliyor, sonra yedek sözlük bu "Ad"ı İngilizce "ad" (reklam) sanıp bir kez daha çeviriyordu. Artık
  bizim Türkçe çıktılarımızla aynı yazılan İngilizce metinler yedeğe girmiyor (zincirleme çeviri sınıfı kapandı). Uzun metinler
  (≤600 karakter) birebir eşleşmeyle çevriliyor: kişi silme uyarısı Türkçe + "Silinen kişileri geri yükleme süresi: 60 gün."
  GHL güncellemesi (2026-10-28…31): e-posta düzenleyici "Vibe Editor" → "AI editor" (4 metin, "Yapay zeka düzenleyici"),
  ayarlarda yeni yetki başlığı "İçerik Üretici Stüdyosu". Yedek sözlük 50.023 → 51.037 metin.
- **1.19.3** — 2026-10-28 — Konuşmalar: "Oluşturulma: 24 Haz 2026, 9:32 PM" → "…, 21:32" (saat 24 saat biçiminde). 15 liste sayfası tarandı, başka İngilizce tarih kalmadı.
- **1.19.2** — 2026-10-28 — Tarihler (CEO: "tarihleri de Türkçe yap"): "Oct 1 at 04:40 PM" → "1 Eki 16:40", yıllısı "1 Eki 2026 16:40"; "Today/Yesterday/Tomorrow at …" → "Bugün/Dün/Yarın 16:40".
- **1.19.1** — 2026-10-28 — E-posta pazarlama: "Templates" sekmesi ve etkileşim grafiği etiketleri (birden çok karşılığı olduğu için yedek sözlükte yoktu) sayfa sözlüğüne. Canlı kontrol: E-posta pazarlama, Ajan Stüdyosu, Ödemeler > Ürünler Türkçe.
- **1.19.0** — 2026-10-28 — **Yedek sözlük + tam ekran turu.** CEO: "çeviriler yine karışık", "tüm sistemi tara baştan sona".
  Ekran turu (323 sayfa, tıklamalı) 495 İngilizce metin buldu. Kök neden: GHL bazı uygulamaları kabuğa kendi (dışarıdan
  erişilemeyen) dil nesneleriyle yerleştiriyor — E-posta pazarlama ana sayfası (eskiden iframe), Ödemeler (kupon, ürün,
  pano bileşenleri), Ajan Stüdyosu (Yönetilen Ajanlar). Metinlerin çoğu kataloğumuzda zaten Türkçe. Çözüm: `crm-yedek.json`
  (≈50 bin güvenli birebir eşleşme: yer tutucusuz, tek karşılıklı; çerçeve uygulamaları ve oluşturucular hariç) — yükleyici
  sayfa açıldıktan 2,5 sn sonra boşta indirir, sayfa sözlüğünde olmayanları ekler, ekranı yeniden tarar. Katalogda hiç
  olmayan 50 metin (Ajan Stüdyosu şablonları, kurs/teklif açıklamaları, e-posta istatistikleri) sayfa sözlüğüne.
  Not: Ajan Stüdyosu/Bilgi Bankası/Yapay Zeka Büyüme/Şablon Kütüphanesi GHL'in çalışma anı çeviri önbelleğini
  (`localStorage i18n_cache_<uygulama>_en-US`, anahtar = sha256(İngilizce)) kullanıyor — kalan boşluklar için kaynak liste.
- **1.18.0** — 2026-10-28 — **Copilot (Yapay Zekaya Sor) Türkçe: 1.458 metin** (bekçi #245 kabuk kısmı). GHL'in yeni yapay zeka yardımcısı `copilotApp` (projeler, güvenli depo, bilgisayar kullanımı, alt hesap toplu işlemleri). 325 mevcut çeviriden, 1.133 yeni (5 paralel çeviri, validate 0 hata). Kabuk taraması 103 sayfa.
- **1.17.1** — 2026-10-28 — Günlük kontrol (bekçi #245): E-postalar + e-posta oluşturucu 8 yeni + 22 değişen (gelen kutusu önizlemesi "Generate" → "Prepare", kampanya zamanlamasında segment dondurma). Kabuk taraması ayrı.
- **1.17.0** — 2026-10-26 — **GHL güncellemesi (bekçi #204) — kabuk: 3.587 metin.** Yeni WordPress barındırma uygulaması
  (`wordpressApp`, 3.044), güç arayıcı (186), bloglar (115), şablon kütüphanesi (86), fırsatlar, telefon sistemi (34), özel
  nesneler, pazar yeri, kuponlar. Kabuk taraması admin.growtify.app'te (rota listesinden uygulama başına 1 sayfa, 103 sayfa;
  ilerleme localStorage'da, tam yenileme yapan 6 rota atlandı). 983'ü mevcut çevirilerden, 2.604 yeni (6 paralel çeviri,
  validate 0 hata). Analitikteki ülke listesi Türkçe (ICU bölge adları). instance-keys'e 5 yeni kabuk üst anahtarı.
- **1.16.0** — 2026-10-26 — **GHL güncellemesi (bekçi #204) — gömülü ekranlar: 938 metin.** Otomasyon (wf) 768 yeni + 105
  değişen (iş akışı haritası/görünümleri, temizlik paneli, yapay zeka yardımcısı istemleri), sayfa oluşturucu (page) 65 yeni
  (sohbet widget'ı, blog yorumları). `frame-diff.mjs` oturumsuz; 125'i mevcut çevirilerden, 813 yeni (3 paralel çeviri,
  validate 0 hata). Kabuk taraması ayrı sürümde.
- **1.15.2** — 2026-10-26 — Üyelikler kullanıcıya açıldı (`crm-config.json` `frames`). Kodda sabit iki düzeltme: üye sayısındaki İngilizce çoğul eki ("30 Üyes" → "30 Üye", dom-rules) ve tamamlama ipucu. Canlı denemede ürün listesi + kurs düzenleyici Türkçe.
- **1.15.1** — 2026-10-26 — Üyelikler kataloğu uygulanmıyordu: `instance-keys.json`'a `memb` üst anahtarları eklenmemişti (eşleşme puanı 0). "Your Products" → "Ürünler".
- **1.15.0** — 2026-10-26 — **Üyelikler > Kurslar Türkçe (CEO: "çevirilerde hâlâ çok İngilizce var, özellikle üyeliklerde").**
  Kurs/ürün oluşturucu GHL'in ayrı bir Vue 2 uygulaması (`backend.memberships.apisystem.tech`, iframe `membership-builder`);
  katmana hiç girmemişti. Katalog uygulama dosyasında `JSON.parse` içinde (13 dil; İngilizce 1.049 metin) → 443'ü mevcut
  çevirilerden, 606'sı yeni (validate 0 hata). Terimler öğrenci paneliyle aynı: Category → Bölüm, Post → Ders, Drip →
  Zamanlı Açılım, Offer → Teklif, Upsell → Ek Satış, Credentials → Sertifikalar. Yükleyici artık Vue 2 + vue-i18n 8
  örneklerini de tanıyor (kök bileşenin `$i18n`'i; dil düz metin). Yeni vekil `crm-uyelik.growtify.app` (dosyalar GHL'in
  Google Cloud deposundan doğrudan, CORS açık).
- **1.14.0** — 2026-10-17 — **GHL güncellemesi (bekçi #201): 2.132 yeni/değişen metin Türkçe.** Kabuk (CEO Chrome, yalnız sekmede geçici
  TR, 114 sayfa catalog-sweep) 1.101: telefon 529 (RCS, WhatsApp akışları, Ses Analizi ayarları), Sesli Yapay Zeka sürümleme, arama
  sonrası ekranı (Power Dialer), Takvim Yapay Zekası, Copilot, uygulama pazarı 186, elle randevu formu 28. Gömülü ekranlar (yeni
  `scripts/crm-i18n/frame-diff.mjs`, oturumsuz) 1.031: otomasyon 417 (destek talepleri, A/B testi, iş akışı haritaları), Yapay Zeka
  Stüdyosu 246 (Git, sohbet widget'ları), e-posta hizmetleri 174 (alan adı ısıtma), form 138, sayfa 52, takvim 4; e-postalar ve
  e-posta oluşturucuda değişiklik yok. 7 paralel çeviri, validate 0 hata, beyaz etiket taraması 0. Katalog 122.342. Bekçi izleri güncellendi.
- **1.13.1** — 2026-10-12 — **Yapay Zeka Stüdyosu güncellemesi Türkçe** (CEO: "buna da bak"). Katalog oturumsuz, doğrudan uygulama
  dosyasından çıkarıldı (acorn ile `nav`+`chat` içeren mesaj nesnesi; bölümler değişkenlere ayrılmış, çözümlendi): 814 metin. GHL
  "Ayarlar" bölümünü "Daha fazla"ya taşımış (150 anahtar) + yeni Analitik ve Form gönderimleri sayfaları: 177 yeni/değişen → 104'ü
  taşınan metnin mevcut Türkçesi, 73 yeni çeviri. validate 0 hata. Sabit metin sözlüğü (31) ve vekildeki şablon istemi
  değişimleri (12) yeni kodda birebir duruyor → çalışmaya devam ediyor. Bekçi izi güncellendi; GHL güncelleme kaydı kapatıldı.
- **1.13.0** — 2026-10-12 — **GHL güncellemesi: 5.170 yeni metin Türkçe** (bekçi #194 "kabuk, takvim, sayfa değişti"; CEO: "kontrol
  et, sürekli güncel kalalım"). CEO'nun Chrome'unda (app.gohighlevel.com, yalnız o sekmede geçici TR) 114 sayfada katalog anahtar
  karşılaştırması: ana katalog 3.238 (Takvim Yapay Zekası, toplu işlemler + içe aktarma sihirbazı, Sesli Yapay Zeka oluşturucu,
  konum raporlama panosu, sosyal planlayıcı ayarları, Copilot, markalı uygulama…), telefon 789 (RCS, WhatsApp, taşınan numaralar,
  Güven Merkezi), takvim (cal-a) 665 (saha hizmetleri, randevu penceresi, kiralamalar), sohbet 195 (mesaj ilişkilendirmeleri,
  sosyal yorumlar), analitik 163, nesneler 109, pazar yeri 7, çalışma programı 4. 10 paralel çeviri, validate 0 hata; beyaz etiket
  taraması 0. "Highline" (GHL'in Labs'taki yeni gezinmesi) → "yeni gezinme". Kabuk sonrası katalog 117.281.
  - **Gömülü ekranlar da (aynı sürüm):** çerçeve uygulamalarının İngilizce katalogları oturumsuz, başsız tarayıcıyla indirildi
    (`frame-extract.js` mantığı) → 3.259 yeni/değişen metin: otomasyon 969, e-postalar 741 (e-posta oluşturucu aynı kataloğu
    paylaşıyor, aynı çeviri), sayfa oluşturucu 575, form 217, e-posta hizmetleri 12, takvim ayarları 3, ayarlar 1. 5 paralel
    çeviri, validate 0 hata, beyaz etiket taraması 0. Katalog 117.281 → 120.083. Bekçi izleri güncellendi (Yapay Zeka Stüdyosu
    hariç: vue-i18n kullanmıyor, sabit metin sözlüğü — ayrı kontrol edilecek, bekçi o yüzden onu hâlâ işaretli tutuyor).
  - **Risk notu:** GHL Labs'taki yeni gezinme ("Highline") açılırsa "eski kenar çubuğu için özel CSS/JS çalışmaz" uyarısı var →
    Türkçe katman özel JS; yeni gezinmeyle denenecek.
- **1.12.0** — 2026-10-05 — **Tanıtım turları sayfayı kilitlemiyor (CEO: "ilk girişte adım adım açılan pencereler sayfayı kilitliyor
  gibi"; "tüm sistemdekileri tara, bloklamasın").**
  - **Tarama:** ana uygulama + 129 alt uygulama (GHL manifest) + 11 vekil çerçeve uygulamasının tüm JS kodu indirildi (~12.500
    dosya). Sayfayı kilitleyen tek mekanizma GHL'in Launchpad tur motoru (driver.js): ana sayfada (Launchpad, e-posta dizileri,
    mağaza bileşenleri) ve takvim, otomasyon, e-postalar, ayarlar, e-posta oluşturucu, e-posta hizmetleri, sayfa oluşturucu
    çerçevelerinde aynı kurulumla: `allowClose:false`, `allowKeyboardControl:false`, `disableActiveInteraction:true`, balonda yalnız
    "İleri/Tamamla" düğmesi — kapat düğmesi yok, ESC ve karartılmış alana tıklama çalışmıyor, vurgulanan öğe tıklanamıyor. Yeni
    kullanıcıda Launchpad tanıtım videosu kapanınca kendiliğinden başlıyor; takvim gibi çerçeveli ekranlarda tur çerçeveye taşınıp
    orada sürüyor. Ayrıca bir adım sonraki öğeyi beklerken (GHL 20 sn'ye kadar bekler) balon ve karartma gizleniyor ama sayfa
    görünmeden kilitli kalıyor — "kilitliyor gibi" hissinin asıl kaynağı. Diğerleri kilitlemiyor: GHL'in öteki driver.js turları
    (sosyal planlayıcı, WordPress…) kapatılabilir; pencereler (Naive UI) kapat düğmeli; "yeni özellik" kartları ve dürtmeler
    küçük kart. HighLevel'in kendi rehberleri (Pendo — "Pathfinder") her ekranda yükleniyor; İngilizce ve HighLevel içeriği.
  - **Tur bekçisi (`crm-i18n.js`, ana sayfa + bütün çerçeveler, TR ve EN):** her tur balonuna "Turu kapat" (×) düğmesi (turun
    kendi kapat düğmesi görünüyorsa eklenmez), ESC ve karartılmış alana tıklama turu kapatır, vurgulanan öğeye tıklama turu
    kapatmaz. Kapatma GHL'in kendi kullandığı `destroy()` ile (GHL'in "kapatma" engeli atlanır, temizlik ve kayıt GHL kodunda).
    Tur örneği her uygulamada başka adla duruyor — `driver` (ana sayfa, otomasyon, ayarlar, sayfa oluşturucu…), `driver_frame`
    (takvim), `driver_email_home` (e-postalar, e-posta dizileri), `driver_email_builder` (e-posta oluşturucu); bekçi "driver" ile
    başlayan bütün etkin örnekleri kapatır ve boşaltır → GHL kapanan turu sonraki ekranda çerçeveye taşıyıp diriltmez. Adım beklerken
    (balon gizli, 1,2 sn) sayfanın kilidi ve karartma kalkar — sürücü fare olayında karartmayı yeniden çizip tıklamayı yutuyordu;
    balon yeniden görünce tur normal sürer. 30 sn balonsuz kalan tur temizlenir.
  - **HighLevel rehberleri (Pendo) Türkçe sayfada gösterilmiyor:** `pendo.stopGuides()` (yalnız o sayfa yüklemesi; GHL Pendo'yu
    yeniden başlatırsa tekrar) + yedek gizleme. GHL kodu Pendo'yu yalnız olay kaydı ve bu rehberler için kullanıyor (yardım
    menüsü vb. değil) → işlev kaybı yok. Açmak için `crm-config.json` `"hlGuides": "show"`. İngilizcede dokunulmuyor.
  - **Test (yerel, GHL'in birebir tur kurulumu + driver.js 1.3.1, gerçek fare/klavye):** × → tur kapandı, GHL `onDestroyed`
    çalıştı, `window.driver` boş; ESC → kapandı; karartılmış alana tıklama → kapandı, alttaki düğmeye tıklama geçmedi; vurgulanan
    öğeye tıklama → tur sürdü; bekleyen adımda sayfa düğmesine gerçek tıklama → çalıştı (düzeltmeden önce karartma yutuyordu),
    sonraki adım gelince tur sürdü ve yeni balonda × vardı; takılı tur → sayfa hep kullanılabilir, 30. sn'de temizlendi;
    kapatılabilir turda kendi düğmesi kaldı, ikinci × eklenmedi; EN: "Close tour", Pendo'ya dokunulmadı.
- **1.11.2** — 2026-10-04 — **Yeni tarayıcıda sayfalar yavaştı (CEO, gizli pencerede kullanıcı hesabıyla): arka plan hazırlığı artık
  yalnız sayfa sakinken.**
  - **Kök neden:** yeni tarayıcıda (gizli pencere, yeni kullanıcı) GHL kendi dosyalarını sıfırdan indirirken katman girişten 2,5 sn
    sonra 10 gömülü uygulamanın dosyalarını arka planda indirmeye başlıyordu → bağlantı paylaşılıyordu. Ölçüm (sıkıştırılmış,
    önbelleksiz): toplam 29,4 MB — e-posta oluşturucu 7,1 · e-postalar 4,8 · sayfa 4,7 · ayarlar 3,7 · takvim 3,2 · formlar 2,7 ·
    sohbet 1,5 · satış ortaklığı 1,3 · stüdyo 0,4. (Türkçe katalog 1,3 MB, tarayıcı başına bir kez — sorun değil.)
  - **Düzeltme:** hazırlık girişten en az 30 sn sonra, son 8 sn'de sayfa ağdan 20 KB'tan büyük bir şey indirmemişse ve tarayıcı
    boştayken başlar; HER uygulamadan önce aynı koşul yeniden beklenir (kişi gezinirken hazırlık durur). Dokunmatik cihazda ve
    4G'den yavaş bağlantıda hiç yapılmaz. Sıra: takvim, ayarlar, formlar, sayfa, e-postalar, e-posta oluşturucu, sohbet, satış
    ortaklığı, stüdyo. Hazır olmayan ekran ilk açılışta yükleme ekranıyla bir kez iner (değişmedi).
  - **Test (yerel):** 15–45 sn arası sürekli büyük indirme benzetimi → hazırlık 57. sn'de başladı (eskisi: 2,5. sn), uygulamalar
    arasında ~10 sn sakin bekleme.
- **1.11.1** — 2026-10-04 — **İkinci tur (canlı 1.11.0 üzerinde) + hız ölçümü.**
  - **Tur:** 114 sayfa, hata 0; gömülü (vekil) ekran kontrolü 19, kalıntı 0. Arayüzde kalan tek İngilizce "Task Bilgi" (görev
    filtreleri: GHL nesne adını İngilizce ekliyor) → kalıp "{nesne} Bilgi / Info" → "Görev Bilgisi", "Kişi Bilgisi"…
    Kapsam dışı (bilerek): "Google Contacts" (marka), Uygulama Pazarı'ndaki 34 üçüncü taraf uygulama adı/tanıtımı, kişinin
    aşama adları ("Call Completed" artık doğru biçimde dokunulmadan kalıyor), sohbet mesajı önizlemesi.
  - **Canlı doğrulama (1.11.0):** sertifika/rozet/şablon ekranları, kurs analizi, kurs ayarları, ürünler, ödeme bağlantıları,
    görevler, Yapay Zeka Ajanları → kalıntı 0; sertifika başlığı "Öyle sertifikalar tasarla ki resmi görünsün"; pano "0 TL /
    0,2 TL / %20". Dönen tanıtım kartları 30 sn izlendi: 215 değişiklik, ekrana düşen İngilizce 0.
  - **Hız (CRM penceresi arka planda — Chrome GHL'in zamanlayıcılarını kısıyor; iki mod aynı koşulda, 3–5 tur medyanı, ms,
    TR / EN):** SPA geçişi kişiler 1794 / 1736 · sohbetler 1743 / 1689 · fırsatlar 2783 / 2769 · kişi detayı 2946 / 3651 ·
    pano tam yükleme 19.355 / 19.380 (GHL kartları sırayla, iki modda aynı) · gömülü ekran açılışı takvim ayarları 1256 / 1634,
    e-postalar 1579 / 1617. Katmanın 50 ms'yi aşan işi yok. Bilinen tek bekleme bizim dışımızda: tam sayfa yenilemede GHL
    Custom JS'i geç ekliyor (ön planda 4–7,6 sn; SPA içi geçişte yok).
  - **Bakım araçları:** tur ve katalog taraması beklemeleri Worker sayacıyla — arka plan sekmesinde Chrome `setTimeout`'u
    dakikada bire indiriyordu (tur 14 dk'da 6 sayfaya düşmüştü).
  - **Ön planda ölçüm (CEO pencereyi öne aldı, 2026-10-04 01:40):** tam sayfa açılışı (pano, 2'şer): GHL betiğimizi 3,5–4,9 sn'de
    ekliyor, Türkçe 0,2–0,6 sn sonra uygulanıyor; ana içerik (LCP) TR 4,7–7,1 sn / EN 4,6–5,4 sn — önbellekli açılışta fark
    ~0,1 sn, Türkçe ana içerikten ÖNCE geliyor. Ekran geçişi (TR): kişiler 2,1–2,7 sn, sohbetler 1,9–2,7, fırsatlar 0,3–0,7,
    kişi detayı 1,9–3,8; gömülü ekran açılışı takvim ayarları 1,2–2,5, e-postalar 1,5–2,3, otomasyon 2,2. (EN ekran geçişi
    ön planda ölçülemedi: GHL sayfaları ön planda sürekli canlı güncelleme yaptığı için "içerik oturdu" ölçütü zaman aşımına
    düştü; TR/EN geçiş karşılaştırması yukarıdaki aynı koşul ölçümüdür.)
- **1.11.0** — 2026-10-04 — **Lansman öncesi tam tur: 145 ekran tıklamalarla gezildi, kalan İngilizce + biçim + akıcılık (CEO: "tam tur
  yapıp hiçbir yerde kalmadığından emin ol").**
  - **Tur:** 145 sayfa (bölüm içi bağlantılar + güvenli düğmeler: sekme, filtre, sıralama, alan yönetimi; kayıt/silme/gönderme yok),
    yenilenme 0, hata 0. Gömülü (vekil) ekranlarda kalıntı 0. Ardından her ekranın i18n kataloğu bizimkiyle anahtar anahtar
    karşılaştırıldı (katalog taraması v2b): GHL'in sonradan eklediği **967 yeni metin** (Yeterlilik Belgeleri: sertifika/rozet,
    mağaza kataloğu: ürün/koleksiyon/değerlendirme, ödeme bağlantıları) + kurs ayarları ekranının hiç eşleşmeyen kataloğu
    (**259 metin**, yeni örnek `msettings`) + kurs analizi (`mlytics`, 148 metin) çevrildi (5 paralel paket, doğrulayıcı temiz).
  - **Çizimden önce çeviri:** değişen düğümler artık tarayıcı boyamadan önce çevriliyor (eskiden 150 ms sonra). Kendi kendine dönen
    içerik (Yapay Zeka Ajanları tanıtım kartları her ~5 sn'de İngilizce bir an görünüyordu) artık hiç İngilizce görünmüyor; yeni
    bağlanan uygulamanın kataloğu da ilk boyamadan önce Türkçeleşiyor. Döngü sigortası (art arda 30 tur → eski toplu yöntem) +
    sonuç önbelleği. Ölçüm (yerel test): 10.000 metin düğümü ~80 ms; tekil metin araması ~5 µs.
  - **Türkçe büyük harf:** sayfanın dili `tr` (önceden `en-US`) — CSS büyük harf dönüşümü "DESTEKLI" yerine "DESTEKLİ" yazar
    (oluşturucu çerçevelerinde değil: tuval kişinin içeriği).
  - **Para ve yüzde biçimi:** "TL2,546.00" → "2.546,00 TL", grafik ekseni "TL0.2" → "0,2 TL", "33.33%" → "%33,33", "+38%" → "+%38".
  - **Yapay zeka ürün adları her yerde Türkçe** (menüdekiyle aynı): Conversation AI → Sohbet Yapay Zekası, Voice AI → Sesli Yapay Zeka,
    Email AI → E-posta Yapay Zekası, Reviews AI → Değerlendirme Yapay Zekası, Funnel AI → Satış Hunisi Yapay Zekası, Workflow AI →
    İş Akışı Yapay Zekası, Calendar AI → Takvim Yapay Zekası, Content AI → İçerik Yapay Zekası — 322 cümlede, Türkçe eklerle
    ("Sohbet Yapay Zekasını", "Sesli Yapay Zekayı"). Çeviri rehberi güncellendi.
  - **Kalıp/kural düzeltmeleri:** "Won   TL0" (çoklu boşluk) → "Kazanıldı   0 TL"; satır sonu/çift boşluklu düğümler tek boşlukla
    yeniden denenir ("1 - 5 of 5", "Completion Rate…"); iç içe kurallar ikinci kez uygulanır ("Last updated: 9 minutes ago" →
    "Son güncelleme: 9 dakika önce"); görev filtreleri "Created At ( +03 )" → "Oluşturulma Tarihi ( +03 )"; fırsat tahmini
    "Slipped 1+ times…" → "1+ kez ertelendi…"; "Birincil Company (Associated Company)" → "Birincil Şirket (İlişkili Şirket)".
  - **Kişi verisi korunuyor:** "Call {name}" kalıbı yalnız ipucu/yer tutucuda uygulanır — kişinin kendi aşama adı "Call Completed"
    artık "Telefonla ara: Completed"e dönmüyor.
  - **Genel adlı kataloglar** (`analytics`, `common/nav/settings`) yalnız kendi bağlanma noktasına verilir (`instance-roots.json`).
  - **Sözlük:** +82 metin (Yapay Zeka Ajanları kartları, pazar yeri kategorileri, fatura/sipariş filtreleri, kurs panosu,
    entegrasyon açıklamaları, sertifika sayfası); +27 kural. Katalog 110.934 → **112.186** metin (+1.374 anahtar), bozuk 0.
  - **TR düğmesi:** Türkçe zaten açıkken basınca sayfa yenilenir (her zaman "Türkçeyi yeniden yükle" — CEO: "göremedim").
  - **Bakım:** çerçeveye `{gaiTiming: 1}` → açılış süreleri (DOM hazır, yükleme, Türkçenin ilk uygulandığı an, LCP) — hız testi için.
  - Kapsam dışı (kişi/üçüncü taraf verisi, bilerek dokunulmadı): pazar yeri uygulama adları/tanıtımları, aşama adları
    ("New Lead", "Order Completed"), özel alan adları ("GAI - …"), dosya adları.
- **1.10.0** — 2026-10-03 — **Kişi / fırsat / görev ekranlarındaki İngilizce kalıntılar (CEO ekran görüntüleriyle).**
  - **Sağ panel (contacts-highrise):** GHL'in kişi sayfası modülü metinlerini sayfaya bağlamadan kendi içinde tutuyor (yükleyicinin
    ulaşabildiği hiçbir katalogda yok). Modülün dosyalarından İngilizce metin blokları çıkarıldı (1.461 metin; 1.103'ü mevcut
    çevirilerden, 357'si yeni — 3 paralel çeviri, doğrulama temiz) → sayfa sözlüğü (`dom-highrise.json`, birebir) + kalıplar.
  - **Kalıp eşleyici (`textTpl`):** değişken içeren metinler ekrandaki hâliyle çevrilir ("83 / 2000 characters" → "83 / 2000
    karakter", "{objectLabel} Details" → "… Ayrıntıları"); her kalıp en ayırt edici kelimesiyle dizinlenir (hızlı). Nesne adı
    yerindeki İngilizce değer Türkçeleşir; Türkçe kataloğumuzdaki nesne adı alan kalıplar da (Türkçe → Türkçe): "İlişkili Company yok"
    → "İlişkili Şirket yok", "İlişkili Contacts" → "İlişkili Kişiler", "Yeni Contact ekleme…" → "Yeni Kişi ekleme…", "Companies (0)"
    → "Şirketler (0)". Kişinin verisi (görev başlığı, kişi adı) eşleşmez. Çerçevelerde yalnız o uygulamanın kendi kalıpları
    (oluşturucularda hiç); sağ panel sözlüğü yalnız CRM sayfalarında (çerçeve katalogları büyümedi).
  - **Tarih:** "Oluşturulma tarihi: Oct 3, 2026 12:36 PM (GMT +03)" → "… 3 Eki 2026 12:36 (GMT +03)".
  - **Büyük harf hatası:** GHL'in kelime başı büyütmesi büyük Türkçe harften sonra da bozuyordu ("ŞIrketler", "Add ŞIrket") →
    düzeltildi (ÜRÜN gibi tamamı büyük kelimelere dokunulmaz).
  - **Terimler:** "Agent Studio / Voice AI / Conversation AI / Content AI" → "Ajan Stüdyosu / Sesli Yapay Zeka / Sohbet Yapay Zekası /
    İçerik Yapay Zekası" (56 yer; ürün adı diye bırakılmıştı); ajanlarda "Deploy" → "Devreye al" ("Hemen dağıt" → "Hemen devreye al",
    18 yer); "Associate new" → "İlişkilendir:" (nesne adı ayrı parça olarak arkasına geliyor); "Build Using AI" (otomasyon).
  - **Bakım:** `sessionStorage gai_crm_lang_tab` (yalnız o sekmede dil — hız ölçümü için; kayıtlı seçim değişmez);
    `performance.mark("gai-crm-tr")` (Türkçenin ilk uygulandığı an).
  - CEO'nun gönderdiği 42 kalıntı metin simülasyonda 42/42 Türkçe.
- **1.9.3** — 2026-10-03 — **TR düğmesi "yeniden dene" (CEO: "İngilizceye döndüğünde kullanıcı TR'ye basınca ikincide TR
  gelir mi").** Önceden TR zaten seçiliyken düğme hiçbir şey yapmıyordu (yalnız sayfa yenileme işe yarıyordu). Artık bir
  gömülü ekran güvenlik ağıyla GHL'in İngilizce sürümüne dönerse TR düğmesinde "TR ↻" görünür (ipucu: "Bu ekran İngilizce
  açıldı — Türkçe yeniden yükle"); basınca sayfa yenilenip Türkçe yeniden denenir (ikinci deneme hızlı: dosyalar ilk denemede
  inmiş olur). İç içe çerçevedeki geri dönüş de üst pencereye bildirilir. 1.9.2 ile E-posta Hizmetleri denendi: vekilden
  Türkçe, el sıkışma yüklemeden 0,5 sn sonra.
- **1.9.2** — 2026-10-03 — **E-posta Hizmetleri İngilizce açılıyordu (CEO: "bu neden İngilizce").** Kök neden: güvenlik ağı sayfa
  yüklendikten sonra 5 sn içinde uygulamadan mesaj bekliyor; E-posta Hizmetleri asıl kodunu yüklemeden SONRA indiriyor, GHL
  yavaşken ilk mesajı 5 sn'yi geçti (ölçüm: vekil sayfası 4,9 sn'de yüklendi, 5 sn mesajsız → 9,9 sn'de GHL'e dönüldü; GHL
  sürümünde el sıkışma yüklemeden 0,5 sn sonra — dosyalar artık önbellekteydi). Kural en baştan beri vardı; bugünkü yavaşlıkta
  ortaya çıktı. Artık çerçevedeki yükleyici "buradayım" dediyse (vekil sağlam) 20 sn, ilk açılışta 30 sn beklenir; haber yoksa
  eskisi gibi 5 sn. Uygulamanın ilk mesajı gelir gelmez (yarım saniyelik kontrol) başarı sayılır.
- **1.9.1** — 2026-10-03 — İlk açılış süren ekran arka plan hazırlık sırasından çıkarılır (aynı dosyalar iki kez inmesin).
  Uçtan uca denendi (CEO tarayıcısı): takvim ekranının "hazır" kaydı silinip açıldı → vekilden Türkçe geldi, kayıt yeniden
  yazıldı; ancak açılış sürerken arka plan hazırlığı da aynı ekranı başlatmıştı (dosyalar önbellekte olduğu için zararsızdı).
- **1.9.0** — 2026-10-03 — **İlk açılışta İngilizce yerine Growtify yükleme ekranı (CEO önerisi).** CEO ilkesi: "ilk yüklemede,
  eğer bir daha beklemeyecekse bekleme toleransı olabilir; devam süreçlerinde başka bekleme kabul edilemez." Hazır olmayan
  gömülü ekran artık GHL'in İngilizce sürümüne düşmüyor: kullanılabilir bağlantıda vekilden açılır, çerçevede Growtify yükleme
  ekranı döner (growtify yazısı + zıplayan mercan nokta + mor→mercan ilerleme çizgisi + "Yükleniyor…"; 0,4 sn'den kısa
  yüklemede görünmez, uygulama çizilince ya da en geç 90 sn'de kalkar). Ekran yalnız ilk açılışta eklenir (yükleyici
  `?gai_boot=1` verir, Worker yalnız o zaman ekler; adresten hemen silinir) — hazır ekranlarda sayfaya hiç eklenmez. İlk açılış
  başarıyla bitince ekran "hazır" kaydedilir; dosyalar tarayıcıda 1 yıl → o ekran için bir daha bekleme yok. Sonraki
  süreçlerde bekleme olmasın diye arka plan kontrolü saatte bir (GHL bir uygulamayı güncellerse yeni dosyalar kişi ekranı
  açmadan iner; değişiklik yoksa ağ kullanılmaz). Veri tasarrufu / 2G: GHL sürümü (orada ilk yükleme dakikalar sürer).
  Güvenlik ağı: ilk açılışta en çok 90 sn, hazır ekranda 45 sn.
- **1.8.3** — 2026-10-03 — **İngilizce kaçağı daraltma (CEO: "TR pazarındaki müşteri İngilizce kaçağı mı görüyor").** Önce hazırla
  kuralında GHL sürümü yalnız dosyalar tarayıcıda hazır değilken açılıyor; bu pencere küçültüldü: hazırlık girişten 2,5 sn
  sonra başlıyor (8 sn yerine), en çok kullanılan ekranlar önde (E-postalar, e-posta oluşturucu, takvim, ayarlar, sohbet,
  formlar, sayfa, ortaklık, stüdyo, e-posta hizmetleri), kayıt 30 gün geçerli (7 yerine; dosyalar tarayıcıda 1 yıl), 3G'de de
  hazırlanıyor (yalnız veri tasarrufu ve 2G hariç). Kalan kaçak: yepyeni bir tarayıcının ilk dakikaları ve 2G / veri
  tasarrufu. CRM'in gömülü olmayan ekranları (menüler, kişiler, sohbetler, fırsatlar, ödemeler…) bu kuraldan etkilenmez,
  her zaman Türkçe.
- **1.8.2** — 2026-10-03 — Kişinin kendi verdiği adlar korunur: web sitesi sayfa adları (`#website-header h6`) ve satış
  hunisi adımları (`#step-container p`, `#funnel-step-details span.truncate`) sözlükteki bir ifadeyle aynı olsa da çevrilmez
  ("Home" adlı sayfa "Ana sayfa" olmuyordu). Sayfa oluşturucu bölüm başlığı "Formlar & Anketler" (uygulama başlığı CSS ile
  kelime kelime büyütüyor; "ve" → "Ve" oluyordu).
- **1.8.1** — 2026-10-03 — Şablon düzenleyicinin CRM'deki üst çubuğu: "Otomatik kaydetme açık/kapalı", "Şablonu kaydet",
  "Test E-postası", "Sürüm Geçmişini Gör", "Değişiklikleri senkronize et" (sayfa sözlüğü; çubuk tuvalin dışında). Kampanya
  düzenleyicisi açıldı: E-postalar çerçevesinin `nested` alanı (önce hazırla kuralıyla). CEO'nun tarayıcısında ölçüldü:
  oluşturucunun dosyaları hazırken vekilden açılışı 1,5 sn (GHL'in kendisi 1,7 sn); E-postalar ekranı iç içe vekil
  desteğiyle sorunsuz (hata ve başarısız istek yok). Arka plan hazırlığı tarayıcıda düşük öncelikle yavaş ilerliyor
  (takvim 3,2 MB → 38 sn) — kullanıcı görmüyor; vekilin kendisi hızlı (aynı dosyalar 1,6 sn).
- **1.8.0** — 2026-10-03 — **Önce hazırla: Türkçe ekranlar hiçbir zaman GHL'den yavaş açılmaz (CEO: "tık diye gelmesi lazım").**
  Ölçüm: vekilden açılan uygulamaların açılış dosyaları GHL'inkinden ayrı iniyor (sıkıştırılmış: e-posta oluşturucu 7,1 MB,
  E-postalar 4,8, sayfa oluşturucu 4,7, İşletme Profili 3,7, takvim 3,2, form 2,7, sohbet/ortaklık 1,3–1,5 MB; Otomasyon
  dosyalarını zaten GHL'den aldığı için ek yok). İlk açılışta e-posta oluşturucu 65 sn sürdü; dosyalar tarayıcıdayken
  2,1 sn (GHL'in kendisi 1,7 sn). Kural: `crm-config.json` `warm` listesindeki ekran ancak dosyaları bu tarayıcıda hazırsa
  vekilden (Türkçe) açılır; hazır değilse GHL'in kendi sürümü anında açılır ve dosyalar arka planda, görünmez bir çerçevede
  (vekilin `/__gai/warm` sayfası) yalnız iyi bağlantıda (mobil veri tasarrufu / 2G / 3G'de hiç), sırayla ve düşük öncelikle
  hazırlanır; CRM açıldıktan 8 sn sonra başlar, 12 saatte bir tazelenir, 7 günden eski kayıt geçersiz. Vekil: adında içerik
  özeti olan dosyalar tarayıcıda 1 yıl (`immutable`; GHL yeni sürümde adı değiştiriyor), diğerleri 1 gün. Yükleme süresi
  güvenlik ağı: çerçeve "buradayım" dediyse en çok 45 sn beklenir. Adres çevirmede hata olursa GHL adresi kullanılır.
  E-posta şablonu düzenleyicisi (`email-builder-prod`) `frames`'e eklendi: CEO'nun tarayıcısında Türkçe açıldı (Email AI
  paneli, öneriler, düğmeler), şablon içeriği olduğu gibi. Kampanya düzenleyicisi (E-postalar içinde iç içe) henüz kapalı.
- **1.7.1** — 2026-10-03 — **Güvenlik ağı büyük uygulamaları beklesin.** Şablon düzenleyici CEO'nun tarayıcısında denendi:
  oluşturucu E-postalar'ın içinde değil, CRM'in kendi sayfasında açılıyor (`/emails/create/<id>/builder`, iframe
  `email-builder`) → üst düzey `frames` listesiyle çevrilebilir (kampanya düzenleyicisi E-postalar içinde iç içe). Vekilden
  açılış başladı ama uygulama ilk açılışta 26 MB indiği için 25 sn'de bitmedi ve güvenlik ağı GHL'in kendi (İngilizce)
  sürümüne döndü (ekran bozulmadı; GHL'inki tarayıcı önbelleğinden geldiği için hızlı). Artık çerçevedeki yükleyici açılır
  açılmaz üst pencereye "buradayım" der (`gaiFrameAlive`, uygulamaya iletilmez); bu haber geldiyse vekil çalışıyor demektir,
  yükleme bitene kadar beklenir (en çok 2 dk). Haber gelmezse eskisi gibi 25 sn'de GHL'e dönülür. Vekilin kenar önbelleği
  oluşturucu dosyalarıyla dolduruldu (72 dosya, 26 MB). Düzeltme: 1.7.0 notundaki "Kampanyalar/Şablonlar GHL'de açılmıyor"
  tespiti yanlıştı — sekmeler çalışıyor; bakım aracım CRM'deki gömülü ekranların içine tıklayamıyordu.
- **1.7.0** — 2026-10-03 — **İç içe çerçeve desteği + e-posta oluşturucu kataloğu (kullanıcıya kapalı).** E-postalar
  (`crm-epostalar`) kampanya/şablon düzenlerken e-posta oluşturucuyu (`email-builder-prod`) kendi içinde postmate ile gömüyor;
  CRM'deki yükleyici oraya ulaşamıyordu. Artık çerçevedeki yükleyici de iç içe iframe'i vekile çevirebiliyor: liste
  `frames.json` → `<id>.nested` (derlemede çerçeve kataloğuna), yalnız GHL adresi → `crm-*.growtify.app` kabul; deneme için
  yalnız bir sekmede üst pencereden `{gaiNested: …}` mesajı. Oluşturucu kendi ebeveyninin adresini doğrulamıyor (postmate
  el sıkışmasındaki adresi öğreniyor) → vekilden açılan ebeveynle uyumlu. Vekil: `crm-eposta-tasarim.growtify.app`
  (dosyaları CORS vermiyor → vekilden, kenar önbelleğiyle). Katalog 3.555 metin; 3.550'si E-postalar kataloğuyla birebir
  aynı anahtarlardan (aynı mesaj dosyası), kalan 5'i "1/3 : 2/3" gibi sütun oranları (çeviri gerekmez). Tuval kişinin
  e-postası → `noDom`; öğe tür adları uygulama yüklenirken bir kez hesaplandığı için sınırlı sözlük üst araç çubuğu, kenar
  panelleri ve ipuçlarında (`domText: catalog`).
- **1.6.7** — 2026-10-03 — **Yükleyici önceliği (CEO onayı).** GHL Ajans Ayarları → White Label → Custom JS satırına
  `s.fetchPriority="high"` eklendi (başka değişiklik yok; 893 → 916 karakter). Kök neden: GHL yükleyiciyi `async` ve düşük
  öncelikli ekliyordu; ağır sayfalarda Chrome isteği 15–28 sn kuyrukta bekletiyor, o arada açılan çerçeveler İngilizce
  kalıyordu. Canlı ölçüm (sayfa doğrudan açılarak): Pano, Otomasyon, Sohbetler — kuyruk 0–3 ms; yükleyici GHL'in Custom JS'i
  eklediği anda (4–7,6 sn) iniyor, Otomasyon çerçevesi vekilden (`crm-otomasyon`) Türkçe açıldı. Kalan gecikme GHL'in kendi
  açılış sırası (Custom JS'i ayarları çektikten sonra ekliyor) — bizim tarafımızda değil.
- **1.6.6** — 2026-10-03 — **Sayfa oluşturucu kullanıcıya açık.** `frames`'e `crm-sayfa` eklendi. CEO'nun tarayıcısında denendi:
  üst çubuk (Geri, Otomatik kaydetme kapalı, Yayınla, Alan Adı Bağla), Yapay Zekaya Sor paneli, öğe ekleme paneli (Hızlı Ekle,
  Bölümler, Satırlar, Öğeler; "1 Sütun", "Başlık", "Paragraf") Türkçe; tuvaldeki sayfa (müşterinin içeriği) ve sayfa adları
  olduğu gibi; tanıda hata yok. Araç çubuğu ipuçları (`.hr-tooltip__content`) iki oluşturucuda da sınırlı sözlükte.
  Bilinen kozmetik: uygulama bazı başlıkları CSS ile kelime kelime büyütüyor ("Formlar Ve Anketler").
- **1.6.5** — 2026-10-03 — Sayfa oluşturucu öğe paleti: tanının kapsayıcı izi kartların `.gui__builder-card` olduğunu gösterdi
  → sınırlı sözlüğe eklendi. Vekil yükleyiciyi `?f=2` ile ekliyor (çerçeve önbelleği eski yükleyicide takılı kalmıştı;
  gerektiğinde bu sayı artırılır).
- **1.6.4** — 2026-10-03 — Sayfa oluşturucu: öğe paleti ("1 Column", "Headline", "Paragraph"…) açılışta bir kez hesaplanıyor →
  sınırlı sözlük yalnız araç panellerinde (öğe ekleme, ayarlar, katmanlar, yazı tipi, arka plan, SEO, açılır pencereler);
  sayfalar listesi (kişinin sayfa adları) ve tuval hariç. Bu çerçevede genel sayfa sözlüğü kullanılmıyor, yalnız uygulamanın
  kendi kataloğundan eşlemeler (`domText: catalog`).
- **1.6.3** — 2026-10-03 — Bakım: çerçeve tanısı İngilizce kalan metnin kapsayıcılarını da bildiriyor (`where`); sınırlı
  sözlük seçicisi tahminle değil kanıtla seçilsin (sayfa oluşturucunun öğe paleti için).
- **1.6.2** — 2026-10-03 — **Form / Anket / Test oluşturucu kullanıcıya açık + sayfa oluşturucu kataloğu (kapalı).**
  `frames`'e `crm-formlar` eklendi. CEO'nun tarayıcısında denendi: üst menü, sekmeler, düğmeler ve öğe paleti Türkçe (Kişisel
  Bilgiler, Ad Soyad, Telefon, E-posta, Gönder); tuvaldeki form (müşterinin kendi alanları) olduğu gibi; tanıda hata yok.
  Sayfa oluşturucu (page-builder, `crm-sayfa`) kataloğu 6.380 metin (902'si mevcut çeviriden, 8 çeviri grubu); "zekâ" →
  CRM'deki "zeka" yazımı, "Generate with AI" → "Yapay Zekayla Oluştur", şema alanlarında terim birliği (Genel puan,
  Yayın tarihi, İl/Bölge). Not: ağır sayfalar doğrudan açıldığında yükleyici kuyrukta beklediği için oluşturucu o ziyarette
  İngilizce açılabiliyordu (1.6.7'de Custom JS öncelik ayarıyla çözüldü).
- **1.6.1** — 2026-10-03 — **Oluşturucularda sınırlı sözlük (`domOnly`).** Form oluşturucunun öğe paleti ("Personal Info",
  "Full Name", "Email"…) uygulama açılışında bir kez hesaplanıyor; Türkçe katalog sonradan gelince güncellenmiyor. Sözlük artık
  yalnız izin verilen arayüz alanlarında uygulanıyor (form: sol öğe paleti + alan ayarı etiketleri), tuval yine dokunulmaz.
  Bu alanların sözlüğü uygulamanın kendi kataloğundan üretiliyor (kısa, tek anlamlı İngilizce → Türkçe).
- **1.6.0** — 2026-10-03 — **Form / Anket / Test oluşturucu kataloğu (henüz kullanıcıya kapalı) + oluşturucu koruması.**
  Oluşturucu ayrı bir uygulama (leadgen-apps-form-survey-builder), vekil `crm-formlar.growtify.app`. Katalog 1.328 metin
  (346'sı mevcut çeviriden; "Filled" → "Dolgulu", yazı tipi "Weight" → "Kalınlık" bağlam düzeltmeleri; `{{contact.email}}`
  etiketi vue-i18n biçimiyle). Uygulama "form/anket/test" kelimesini `{product}` ile cümleye ekliyor → Türkçede bu yer
  tutucuya ek takılmadı ("{Product} kaydedildi", "{product} adı"). **Yeni: `noDom`** — oluşturucularda sayfa sözlüğü
  kapalı: tuvaldeki önizleme kişinin kendi içeriği; "Email", "Submit" gibi alan adları önizlemede Türkçeleşip kaydedilen
  formla çelişmesin. Yalnız uygulamanın kendi kataloğu çevrilir. Ayrıca vekilde sayfa oluşturucu adresi hazır
  (`crm-sayfa.growtify.app` → page-builder; katalog çeviride).
- **1.5.3** — 2026-10-03 — **Kalite turu.** En çok kullanılan 25 sayfada görünen 213 Türkçe metin tek tek okundu. Düzeltmeler:
  panodaki fırsat durumu grafiğinde İngilizce kalan "abandoned" → "vazgeçildi"; Başlangıç başlığı "Başarıya giden yolda ilk
  adımları birlikte atalım"; WhatsApp açıklamasındaki "anlık ve gerçek zamanlı" tekrarı kaldırıldı; her sayfadaki sohbet
  düğmesinin ekran okuyucu etiketi "Sohbeti aç". Bu sayfalarda başka çevrilmemiş arayüz metni yok (ürün adları hariç).
- **1.5.2** — 2026-10-03 — **Satış Ortaklığı tanıtım çizimi Türkçe.** Çizimdeki altı satır (Satış Ortaklarını Davet Et,
  Tanıt ve Takip Et, Hakedişleri Otomatikleştir + açıklamaları) SVG'de harf şekli olduğu için metin olarak çevrilemiyordu;
  aynı çizimin Türkçe yazılı kopyası `public/crm/frames/assets/aff-hero.tr.svg`, vekil (`ASSET_TR`) İngilizce dosya yerine
  onu sunuyor (kopya alınamazsa ya da GHL çizimi değiştirirse İngilizcesi gelir). İlke (CEO): iskelet Türkçe; müşteri verisi,
  yapay zekâ çıktısı ve sunucudan gelen adlar olduğu gibi kalır.
- **1.5.1** — 2026-10-03 — **Yapay Zeka Stüdyosu kullanıcıya açık.** `frames`'e eklendi (crm-studyo). CEO'nun tarayıcısında
  bakım ayarıyla denendi: ana sayfa (menü, yazı animasyonu, istem kutusu, sekmeler, şablon adları), Tüm projeler, boş durum
  Türkçe; tanıda hata yok. Şablon kartındaki istem açıklamaları ekran sözlüğüne de eklendi (uygulama dosyası tarayıcı
  önbelleğinden eski haliyle gelirse de Türkçe görünsün).
- **1.5.0** — 2026-10-03 — **Yapay Zeka Stüdyosu kataloğu (henüz kullanıcıya kapalı) + daha hızlı Türkçe.** Uygulama
  (`vibe`, leadgen-vibe-ai-builder) aslında kendi metin kataloğunu kullanıyor: 790 metin (157'si mevcut çeviriden; "Margin" →
  "Dış Boşluk" bağlam düzeltmesi). Kodda sabit olanlar uygulamaya özel sözlükte: şablon adları, Yenilikler penceresi. Ana sayfa
  başlığı harf harf yazılıyor ("Let's build" + ifade) → "Hadi bir açılış sayfası oluşturalım". Şablona tıklayınca kutuya
  yazılan 12 hazır istem Türkçe (yapay zekâ siteyi Türkçe kurar): vekil, uygulama dosyasında metni değiştiriyor
  (`JS_TEXT`, yalnız Türkçe arayüzde kullanılan `crm-studyo.growtify.app`). Yükleyici: Türkçe katalog ayar dosyasını beklemeden
  isteniyor (son ayardan kalan küçük özetle); gömülü ekranlarda ayar dosyası hiç beklenmiyor.
- **1.4.1** — 2026-10-03 — **Hızlı ve bozulmaz açılış.** Ölçüm: GHL yükleyici betiğini düşük öncelikle (async) ekliyor; CRM'in
  yoğun açılışlarında betiğin ağdan gelmesi iki kez 16–20 sn sürdü, o sürede ekran İngilizce kaldı. Betik artık tarayıcı
  önbelleğinden hemen çalışıyor ve arka planda yenileniyor (`stale-while-revalidate`; yeni sürüm ~1 dk sonra, en geç bir sonraki
  açılışta yayılır). Vekil (Worker) çerçevedeki uygulamayı yükleyiciyi beklemeden açıyor: dil işareti sayfa başındaki küçük
  betikte okunup adresten siliniyor, yükleyici `async` geliyor (growtify.ai yavaşlarsa uygulama bekletilmez). `/crm/*`
  yanıtlarına ölçüm için `Timing-Allow-Origin`.
- **1.4.0** — 2026-10-03 — **Sohbet Sağlayıcıları Türkçe.** Ayarlar > Sohbet Sağlayıcıları (`conv`,
  client-app-crm-conversations) `frames` listesine eklendi, `crm-sohbet.growtify.app` vekilinden açılıyor. Uygulamanın
  bütün kataloğu 10 metin (CRM içinde, el sıkışmadan sonra yükleniyor; bakım ayarıyla vekilden açılıp toplandı). Tablodaki
  sağlayıcı türü sunucudan İngilizce geliyor ("Call") → yalnız bu uygulamada geçerli sözlük: Arama / E-posta.
  Derleme: `frames.json` içinde uygulamaya özel `text` desteği.
- **1.3.1** — 2026-10-03 — **Satış Ortaklığı terimleri Türkçe, adres çubuğu temiz.** Satış Ortaklığı Yöneticisi "Affiliate",
  "Campaign", "Payout" kelimelerini çalışırken İngilizce olarak cümleye yerleştiriyordu ("Affiliate Ağını…", "bir Campaign
  başlat"). Bu yer tutucular kaldırıldı; 348 cümle Türkçe terimlerle, ekleri doğru olacak şekilde yeniden yazıldı: satış ortağı,
  kampanya, hakediş (ödeme yöntemi yine "ödeme yöntemi"). Kampanyanın gerçek adını gösteren tek uyarıda ad korunuyor. Üst menü
  çoğul: Kampanyalar · Satış Ortakları · Hakedişler. Not: Türkçe arayüzde bu terimlerin hesap ayarlarından özelleştirilmesi
  etkisiz (doğal Türkçe için bilinçli tercih). Yükleyici: çerçevedeki uygulamalar dil işaretini (`gai_frame`) açılmadan
  adresinden siliyor ve yalnız o sekmede saklıyor; Otomasyon'un CRM adres çubuğuna yansıttığı `?gai_frame=tr` artık görünmüyor,
  aynı anda TR ve EN hesap açıkken çerçeve dili birbirini değiştirmiyor. Otomasyon: "İnceleme gerekiyor" sekmesi kesiliyordu →
  "İncelenecek". Sözlük: "Global Workflow Settings", "Close drawer" (ekran okuyucu etiketleri).
- **1.3.0** — 2026-10-03 — **Otomasyon, E-postalar ve Satış Ortaklığı Türkçe** (CEO: "çeviri işiyle ilgili her şeyi bitirene kadar
  devam… markete native Türkçe gibi çıkmamız lazım, tam white-label"). Üç ekran `frames` listesine eklendi: iş akışı listesi ve
  kurucusu (`wf`, 7.055/7.060), Pazarlama > E-postalar (`email`, 3.546/3.555), Satış Ortaklığı Yöneticisi (`aff`, 1.446/1.447).
  Yükleyici: iframe'in adresi eklendikten sonra verilse de yakalanır (otomasyon bazen önce adressiz ekliyor — ilk denemede
  tutuyor, ikincide kaçıyordu); kişi yüklenmekte olan ekrandan çıkarsa güvenlik ağı vekili bozuk saymaz. Bu bilgisayarda
  CEO'nun dil tercihine dokunmadan denendi: otomasyon üç ziyarette de vekilden açıldı, liste ve kurucu Türkçe; tanı: hata yok,
  yüklenemeyen dosya yok, ekranda İngilizce kalan metin yok (E-postalar: "Updated On/by" sözlüğe eklendi).
- **1.2.3** — 2026-10-03 — Kataloglar ve düzeltmeler (yeni ekranlar henüz `frames` listesinde değil). E-postalar (`email`, 3.555
  metin; Zamanla, Akıllı Gönderim, Dizi, geri dönme) ve Satış Ortaklığı (`aff`, 1.447 metin; satış ortağı, komisyon, ödeme, kademe)
  katalogları `public/crm/frames/`. Satış Ortaklığı tanıtımındaki GHL örnek müşteri yorumu (kişi adı + "10 dakikada kurdum, bir
  haftada ilk satış") Türkçede kişisiz, rakamsız bir ipucuyla değiştirildi (uydurma vaka/rakam kuralı). Yükleyici: TR/EN düğmesi
  üst çubuğu olmayan tam ekran sayfalarda gizlenir (iş akışı kurucusunda Kaydet'in üstüne biniyordu); "Jun 02 2026, 2:50 PM" →
  "02 Haz 2026, 14:50"; bakım için çerçeve cevabına ekranda İngilizce kalan metinler, çerçevedeki hatalar ve yüklenemeyen
  dosyalar eklendi.
- **1.2.2** — 2026-10-03 — Otomasyon hazırlığı (otomasyon ekranı henüz `frames` listesinde değil). Otomasyon uygulamasının
  kataloğu (`wf`, 7.060 metin; 8 çeviri + 1 gözden geçirme alt ajanı, ortak terim listesi: İş Akışı, Tetikleyici, Eylem, Olay,
  Eğer/Değilse, Bekle, dahil etme, Çalışma Günlükleri…) `public/crm/frames/wf.json`. Yükleyici düzeltmeleri: çerçeve dil
  işareti `gai_frame` (bazı uygulamalar adreslerini CRM'in adres çubuğuna yansıtıyor; `gai_lang` olsaydı kişinin dil seçimi
  değişirdi — denemede yaşandı, geri alındı); kancaları atlayarak eklenen iframe'ler (otomasyon `workflow-builder`) eklendiği
  anda vekile çevrilir; uygulamanın geçerli dili boşsa (CRM içinde `en_US`, metinler `en` altında) eşleştirme yedek dilden;
  güvenlik ağı yükleme süresi 25 sn. Vekil: otomasyon kod dosyaları GHL'den doğrudan (tarayıcı önbelleği), diğer
  uygulamaların dosyaları Worker kenar önbelleğinde.
- **1.2.1** — 2026-10-03 — Bakım altyapısı (kullanıcıya görünen değişiklik yok; CEO: "çeviri işiyle ilgili her şeyi bitirene
  kadar devam"). Vekile dört yeni adres (henüz `frames` listesinde değil, kullanıcıya kapalı): `crm-otomasyon`
  (Otomasyon > İş Akışları), `crm-epostalar` (Pazarlama > E-postalar), `crm-sohbet` (Sohbet Sağlayıcıları),
  `crm-ortaklik` (Satış Ortaklığı). Yükleyici: çerçeve uygulaması istenince İngilizce kataloğunu CRM'e gönderir
  (`{gaiCollect: 1}`; E-postalar ve Sohbet Sağlayıcıları metinlerini yalnız CRM içinde yüklüyor), bakım için
  çerçeveyi İngilizce açma (`sessionStorage gai_frame_lang`); katalog alınamazsa saniyede bir yerine giderek
  seyrelen yeniden deneme.
- **1.2.0** — 2026-10-03 (#154 fcf74b4 + Cloudflare `growtify-crm-frames`, CEO "bitince yayınla son haliyle") — **iframe ekranları Türkçe** (CEO: "çözümüne bak", yerel deneme "denemeyi çalıştır",
  kalıcı sürüm "evet"). GHL'in ayrı alan adında çalışan üç uygulaması Growtify vekil adresinden açılır
  (`workers/crm-frames`, Cloudflare): takvim ayarları (`calapp`, 2.830 metin: takvim/hizmet menüsü/oda/ekipman
  listeleri, tercihler, bağlı hesaplar), İşletme Profili (`crmset`, 5.578 metin; 4.961'i mevcut çeviriden, 236
  kısa eşleşme bağlamına göre gözden geçirildi → 36 düzeltme), E-posta Hizmetleri (`isv`, 1.354 metin; "LeadConnector
  Email System" → "Platformun E-posta Sistemi"). Katalog toplam **87.047** metin. Kullanıcı aynı ekranda kalır;
  yalnız iframe kaynağı değişir. CEO'nun onayıyla bu bilgisayarda yerel vekille denendi: üç ekran Türkçe, CRM ↔
  uygulama köprüsü çalışıyor. **Güvenlik ağı:** vekil sağlık yoklaması + iframe
  birkaç saniyede cevap vermezse GHL'in kendi adresine dönüş (denendi: kapalı vekilde ekran ~6 sn'de
  İngilizce açıldı); `crm-config.json` `frames` silinerek tümü kapatılır. GHL bu uygulamalarda CSP/X-Frame-
  Options göndermiyor — vekil hiçbir korumayı kaldırmıyor; çerez iletilmez/saklanmaz. **Laboratuvar:** sunucudan
  gelen parçalı açıklamalar sayfaya özel sözlükle (`dom-pages.json`, 415 parça; 160 karakter sınırı yok).
  **Diğer:** Kullanıcılar sayfası "Ajans Sahibi / Hesap - yönetici"; Profilim > Bildirimler satırları; bildirim
  akışı ("5 dakika önce", "Yeni e-posta: …"); saatler 24 saat ("15:12"), "30 dk"; çeviri avı listesinden 152
  sayfa metni + 20 kalıp kuralı. Ana katalog küçüldü: iframe katalogları ayrı dosyada (`public/crm/frames/`).
  Hâlâ İngilizce: Sohbet Sağlayıcıları (katalogunu yalnız CRM içinde yüklüyor), otomasyon kurucusu, Yapay Zeka Stüdyosu.
  Canlı doğrulama: üç vekilin `/__gai/health` yanıtı tamam; canlı CRM'de üç iframe crm-*.growtify.app'ten açıldı, Takvimler Türkçe.
  D1: `ART-growtify-ai-dev-tr-i18n-tracker-r005`.
- **1.1.0** — 2026-10-03 (#153, CEO "birleştirip yayına al") — Eksiksizlik turu (CEO: "tümünü yeniden kontrol et tek tek tamamla", "tıklamalar dahil
  turla"). Katalog 59.580 → **77.432** metin. **Tıklamalı tur:** 296 sayfa, 367 tıklama (sekmeler, filtre/sütun/sıralama düğmeleri, açılır menüler;
  hiçbir şey kaydedilmedi/silinmedi/gönderilmedi) → 1.562 aday metin. **Katalog farkı turu:** GHL'in sayfa açılınca
  sonradan yüklediği kabuk bölümleri ilk toplamada yoktu (reklam yöneticisi, müşteri portalı ayarları,
  hizmetler/hizmet menüsü, kiralamalar, Yext ile listeleme, ajans/bayilik, şablon kütüphanesi, fiyat teklifleri…)
  → 11.742 yeni kabuk metni. **Yeni alt uygulama katalogları:** Telefon Sistemi ayarları (`phone`, 5.287 metin:
  numaralar, numara havuzları, WhatsApp Business, A2P/Güven Merkezi, SIP) ve takvim ayarları uygulaması
  (`calsched`, 1.612 metin: çalışma programları, tarihe özel saatler, sorun giderme, hizmetler, odalar/ekipman)
  + önceki turda bulunan toplu işlemler (`bulk`) ve Wave/Xero (`wave`). ABD operatörlerine gönderilen hazır A2P
  metinleri bilerek İngilizce. Sayfa sözlüğü 828 metne çıktı (GHL kodunda sabit metinler: Yapay Zeka
  Ajanları tanıtımı, Labs özellik listesi, kurs oluşturma/Kajabi içe aktarma, ödeme sağlayıcı açıklamaları,
  entegrasyon açıklamaları, faturalandırma uyarıları…), sayı kalıpları 52 kural (görüntülenme/arama/üye/kayıt
  sayıları, "Adım 2", "10 / sayfa", sekmelerdeki "(0)" sayaçları). **Yükleyici:** Türkçe büyük harf hatası
  düzeltmesi ("KişIler" → "Kişiler", "FıRsatlar" → "Fırsatlar"), sayıdan sonra tekil ("584 Kişi", "7/103 sütun"),
  "Ekle Kişi" → "Kişi Ekle", uzun ay adları ve tarih aralıkları ("28 Eylül 2026", "19 Eyl 2026 – 3 Eki 2026";
  ay adı tam listeyle eşleşir). Terim birliği: opt-out = "abonelikten çıkma", buffer = "ara süre", slug =
  "URL kısa adı". Kalan: takvim ayarlarındaki takvim/hizmet menüsü/oda/ekipman LİSTESİ ve otomasyon kurucusu
  GHL'in ayrı sitesinden iframe ile geliyor (dev-028); Voice AI arama puanları kataloğu (küçük) yakalanamadı.
- **1.0.0** — 2026-10-03 — Lansman. Yükleyici GHL Ajans Ayarları → White Label → Custom JS'te (CEO "yayına al";
  favicon betiği korundu). Varsayılan dil Türkçe; Harrington Housing ve Rentser alt hesapları İngilizce açılır
  (CEO kararı); kişinin TR/EN seçimi her zaman önce gelir (`crm-config.json`: `default`, `english`, `turkish`).
  Tarih seçicilerde ay ve gün adları Türkçe (Ekim 2026, Pz Pt Sa Ça Pe Cu Ct); takvim görünümünde gün başlıkları
  ("28 Pzt"), 24 saat etiketleri ve tarih aralığı ("28 Eyl – 4 Eki 2026"); listelerdeki tarih metinleri
  ("3 Eki 2026"). Panoda kalan başlıklar ve CEO'nun bildirdiği metinler Türkçe. Gizli bakım modu
  **çeviri avı** (`?gai_hunt=1` açar, `?gai_hunt=0` kapatır): Türkçe açıkken ekranda İngilizce kalan arayüz
  metinlerini ve eşleşmeyen katalogları yalnız tarayıcıda biriktirir, sol alttaki rozetten kopyalanır.
- **0.3.0** — 2026-10-03 (#151, aynı gün yayına alındı) — Yayın adayı: 97 parçanın tamamı çevrildi (58 bin metin; ana kabuk + sohbet, takvim,
  ödeme, pazar yeri, nesneler, hediye kartı uygulamaları). Son kontrol: terim birliği (Niyet, Fiyat Teklifi,
  Kampanya, Çoğalt/Kopyala, Google İşletme Profili, Transkript…), white-label (metinlerde HighLevel/GHL/
  LeadConnector adı yok), hitap (arayüz "sen"; müşterinin gördüğü sayfalar "siz"), birleştirme etiketleri
  (`{{ … }}`) olduğu gibi görünür. Yükleyici: GHL sonradan metin eklediğinde yalnız o bölümü yeniden yazar;
  katalogda olmayan sabit metinler için birebir eşleşen sayfa sözlüğü. CEO'nun CRM sekmesinde 178 sayfalık
  taramayla denendi.
- **0.2.0** — 2026-10-03 (sürüyor) — CRM'in tamamı çevriliyor: 84.959 metinlik tam katalog toplandı; 97 parçalık
  çeviri, terim tutarlılık kontrolü (`terms-check.mjs`) ve düzeltme katmanı (`overrides.tr.json`). Yükleyici
  sürümü sayfaya yazıyor (`data-gai-crm-tr`).
- **0.1.0** — 2026-10-03 — 1. aşama (24 parça, ~15 bin metin: menü, kişiler, sohbetler, fırsatlar, takvim, pano,
  başlangıç, ayarlar, giriş) + yükleyici: alt hesap listesi Türkçe açılır, herkese TR/EN düğmesi (tarayıcıda
  hatırlanır). CEO'nun CRM sekmesinde dosya yükleme yöntemiyle doğrulandı; yayında değil.

### Öğrenci paneli (panel.growtify.ai)
- **2.8.0** — 2027-01-02 — GHL güncellemesi (bekçi #283): 29 yeni metin — etkinlik ödülleri, etkinlik kilit türleri, içerik
  üretici kontrol listesi. Katalog 5.905/5.905 Türkçe.
- **2.7.0** — 2026-12-25 — GHL güncellemesi (bekçi #279): 107 yeni metin — topluluk kurulum listesi, abonelik planı üyeleri,
  sıralı kilit ipucu. Katalog 5.881/5.881 Türkçe.
- **2.6.0** — 2026-12-21 — GHL güncellemesi: 309 yeni + 6 değişen metin (grup ayarlarında **Keşfet ve Büyüme** + GoKollab
  reklamları, ödüller, özellik tanıtım kartları, topluluk analizleri, etkinlik kaydı paylaşımı, sadakat cüzdanı
  bağlantısı). Panel bekçisi #276.
- **2.5.2** — 2026-12-05 — GHL: 11 yeni metin (uygulama içi bildirim tercihleri, sohbette indirme durumu, satın alma sonrası
  "Kurs erişimin hazırlanıyor"). Panel bekçisi #272.
- **2.5.1** — 2026-11-27 — GHL: 4 yeni + 6 değişen metin (satış ortaklığı hakediş vadeleri "Net-30" → "Ay bitiminden
  30 gün sonra", sertifika önizleme, kopyalama hatası, tepkiler "Tümü"). Panel bekçisi #267.
- **2.5.0** — 2026-11-19 — GHL güncellemesi: 60 yeni + 9 değişen metin. Satış ortaklığı **onay formu** akışı (hakediş
  ödemesi onaya bağlı), grup **ücretsiz plan** seçeneği, randevu kataloğunda **kiralık ürünler**, yorum sıralama, ajans
  e-postası senkronu, etkinlik "Sergileyen Firma" sayfası. Panel bekçisi kaydı #262.
- **2.4.0** — 2026-11-07 — GHL güncellemesi: 66 yeni + 3 değişen metin. Topluluk oyunlaştırmasında yeni **puan kaynakları**
  (gönderi, yorum, tepki, davet, onaylanmış spam) ve **kurs tamamlama puanları**; hesap ekranında e-postayla **şifre belirleme**
  akışı; satış ortaklığında "Customise" → "Customize" yazım değişikliği (Türkçe aynı kaldı). Panel bekçisi kaydı #255.
- **2.3.1** — 2026-10-28 — Bekçi #247: 2 metin (bildirimlerde "Daha fazla / az göster").
- **2.3.0** — 2026-10-26 — **GHL güncellemesi (bekçi #205): 9 metin** (8 yeni + 1 değişen): etkinlik katılımcı listesinde
  görünürlük ("Beni listede göster", Görünür/Gizli), "Tarih ve saat", takip edilen gönderilere yorum bildirimi, kurs dili
  Fransızca/Portekizce. Katalog 5.356, tamamı Türkçe.
- **2.2.0** — 2026-10-17 — **GHL güncellemesi (bekçi #202 — panel bekçisinin ilk yakaladığı fark): 385 metin** (356 yeni + 29 değişen;
  rozetler, karşılama kurulumu, etkinlik hesap sayfaları, ödeme/deneme metinleri). Katalog 5.011 → 5.358, tamamı Türkçe.
- **2.1.0** — 2026-10-12 — **Yeni Sadakat (Loyalty) sayfası + GHL'in sonradan eklediği metinler Türkçe** (CEO: "Loyalty sekmesi
  eklenmiş, çevirileri lazım"). GHL kataloğu 4.327 → 5.011 metin: 741 yeni + 15 İngilizcesi değişen = 756 çeviri (sadakat 142,
  etkinlikler/panel 207, gruplar 103, hesap 96, grup ayarları 60, kanal 55, keşfet 38, randevular 29…). Terimler: Loyalty → Sadakat
  (menü), Rewards Program → Ödül Programı, Redeem → Kullan, Activity → Hareket (Etkinlik = Event). Parça parça kurulan cümlelerin sırası
  panel kodundan doğrulandı (yönlendirme bonusu, puan harcama, kullanım sonucu, şartlar onayı). validate 0 hata; 5.011/5.011 metin.
- **2.0.0** — 2026-10-03 (#150) — Panelin kendi metin kataloğu çevrildi: 4.327/4.327 metin (`public/portal/panel-tr.json`).
  Katalog katmanı GHL'in metin değişikliklerinde Türkçeyi yeniden uygular; EN grupta İngilizce korunur.
- **1.3.0** — 2026-10-03 (#149) — GHL güncellemesi metinleri boşlukla sarınca çevirilerin hiç eşleşmemesi düzeltildi.
- **1.2.0** — 2026-10-01 (#144) — GHL güncellemesinin bozduğu ~170 metin + yarım çeviri koruması.
- **1.1.0** — 2026-06-19 → 2026-07-10 (#59–#109) — sözlük genişletmeleri (bildirimler, profil, quiz, mesajlaşma, mobil).
- **1.0.0** — 2026-06-03 — Harici yükleyici (`community-i18n.js`, GHL Header Code'da tek satır), DOM sözlüğü.

### Ödeme sayfası (odeme.growtify.app)
- **1.2.0** — 2026-11-02 — Yükleme ekranı: dönen halka yerine CRM'in gömülü ekranlarındaki Growtify animasyonu
  ("growtify" + zıplayan nokta + akan çubuk), koyu zemine uyarlandı; 0,3 sn sonra belirir (kısa yüklemede görünmez).
- **1.1.1** — 2026-11-02 — GHL sayfanın ilk halini sunucuda İngilizce çizmeye başladı; sayfa Türkçe mesajlar yüklenince
  açıldığı için ~1 sn "First Name / Subtotal / Pay" görünüyordu. Artık ekranda İngilizce etiket kalmayınca açılıyor
  (emniyet süresi 3,5 sn aynı). Sayfa üzerinde ölçüldü: İngilizce aralıkta kapalı, Türkçe gelince açık.
- **1.1.0** — 2026-10-01 (#146 içinde) — "Powered by" yazısı gizlendi. Canlıda doğrulandı (2026-10-03): yayındaki sayfa
  depodaki `client.client.js` ve `brand.css` ile birebir aynı (Worker sürümü 9c603dbc, 2026-10-01 14:00).
- **1.0.0** — 2026-10-01 (#146) — Türkçe, Growtify markalı ödeme sayfası (Cloudflare Worker): tutar biçimi
  `40.000,00 TL`, "Sipariş Özeti", kart içi logo tekrarı kaldırıldı. CEO canlı deneme ödemesiyle doğruladı.

### Program satın alma sayfası (panel.growtify.ai/courses/offers/*)
- **1.1.0** — 2026-10-01 (#147, #148) — kişiye özel kupon otomatik uygulanır, geri sayım (kupon bitişi).
- **1.0.0** — 2026-10-01 (#147) — teklif ödeme ekranı Türkçe: metinler, Stripe kart alanları, TR telefon, TL biçimi.

## Bakım araçları
- **GHL güncelleme takibi** (2026-10-03): `scripts/crm-i18n/watch-ghl.mjs` + GitHub Actions `crm-i18n-watch` (dosya hazır, devreye almak için GitHub `workflow` izni gerekiyor) her gün CRM kabuğunun ve 8 gömülü uygulamanın sürüm izini karşılaştırır; değişen olursa repo'da issue açar (bilgisayardan bağımsız). İzler: `scripts/crm-i18n/source/ghl-versions.json`.
- Panel: `scripts/panel-i18n/` (EN katalog dökümü → fark → çeviri → doğrulama → derleme).
- CRM: `scripts/crm-i18n/` (katalog toplama, çeviri rehberi, doğrulama, terim kontrolü, derleme).
