---
version: alpha
name: Makine-Nabzi-design-system
description: Makine Nabzı sitesi (Astro + saf CSS) ve Android uygulaması (React + Tailwind v4 + Capacitor) için ortak tasarım dili. Koyu, teknik, endüstriyel bir yayın arayüzü; camgöbeği canlı sinyal, kehribar son dakika ve çelik lacivert ana ton. Bu dosya görünümü tarif eder, kodu değiştirmez.

colors:
  # Marka çekirdeği (iki yüzeyde de aynı anlam)
  brand-navy: "#0b1722"
  brand-cyan: "#68d5fb"
  brand-border: "#2b5062"
  brand-amber: "#f5a524"

  # Site (koyu) — kaynak: src/styles/global.css
  site-bg: "#071019"
  site-surface: "#0d1823"
  site-surface-2: "#111f2d"
  site-line: "#203143"
  site-ink: "#eef6fb"
  site-muted: "#8fa4b8"
  site-cyan: "#5fd0ff"
  site-cyan-2: "#8ce2ff"
  site-orange: "#f5a524"
  site-footer: "#050b11"
  site-menu-bg: "#08111a"
  site-theme-color: "#081018"

  # Uygulama (açık) — kaynak: app/src/index.css
  app-bg: "oklch(0.987 0.003 225)"
  app-ink: "oklch(0.205 0.022 232)"
  app-card: "oklch(1 0 0)"
  app-primary: "oklch(0.375 0.055 225)"
  app-primary-ink: "oklch(0.985 0.005 220)"
  app-secondary: "oklch(0.968 0.006 225)"
  app-muted-ink: "oklch(0.525 0.02 230)"
  app-border: "oklch(0.916 0.008 225)"
  app-ring: "oklch(0.6 0.08 220)"
  app-destructive: "oklch(0.577 0.212 25)"
  app-pulse: "oklch(0.775 0.152 72)"
  app-signal: "oklch(0.835 0.098 218)"
  app-surface-tint: "oklch(0.972 0.006 225)"

  # Uygulama (koyu) — hazır token, varsayılan olarak açık tema kullanılır
  dark-bg: "oklch(0.18 0.018 232)"
  dark-card: "oklch(0.225 0.02 230)"
  dark-ink: "oklch(0.97 0.004 220)"
  dark-primary: "oklch(0.835 0.098 218)"
  dark-muted-ink: "oklch(0.73 0.018 224)"
  dark-border: "oklch(1 0 0 / 12%)"
  dark-pulse: "oklch(0.83 0.14 78)"

typography:
  font-sans:
    family: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    use: "Site ve uygulamada gövde, etiket, buton, form"
  font-display:
    family: "'Inter Tight', Inter, ui-sans-serif, system-ui, sans-serif"
    use: "Yalnız uygulamada başlıklar (h1–h3, kart başlığı)"
  font-mono:
    family: "ui-monospace, Consolas, monospace"
    use: "RSS bağlantısı gibi kopyalanan teknik metin"
  site-hero:
    fontSize: "clamp(3.2rem, 7vw, 6.9rem)"
    fontWeight: 800
    letterSpacing: "-0.055em"
    use: "Ana sayfa manşeti (.hero-v2 h1)"
  site-page-title:
    fontSize: "clamp(2rem, 4vw, 3.6rem)"
    letterSpacing: "-0.04em"
    use: "Sayfa başlığı (.page-head h1) ve bölüm başlığı"
  site-article-title:
    fontSize: "clamp(2.7rem, 6vw, 5.3rem)"
    letterSpacing: "-0.055em"
    use: "Haber detayı başlığı"
  site-card-title:
    fontSize: "1.27rem"
    use: "Standart kart başlığı"
  site-news-title:
    fontSize: "1.45rem"
    use: "Haber kartı başlığı"
  site-body:
    fontSize: "1.06rem"
    lineHeight: 1.9
    use: "Haber gövdesi (.article-body)"
  site-lead:
    fontSize: "1.15rem"
    use: "Sayfa giriş paragrafı (.lead)"
  site-small:
    fontSize: "0.8rem"
    use: "Tarih, kaynak, yardımcı metin"
  site-eyebrow:
    fontSize: "0.78rem"
    fontWeight: 800
    textTransform: uppercase
    letterSpacing: "0.15em"
    use: "Bölüm üstü etiket (.eyebrow)"
  app-screen-title:
    fontSize: "1.25rem"
    fontWeight: 600
    letterSpacing: "-0.025em"
    use: "Ekran başlığı (font-display text-xl)"
  app-card-title:
    fontSize: "0.98rem"
    fontWeight: 600
    use: "Haber kartı başlığı; öne çıkan haberde 1.05rem"
  app-section-title:
    fontSize: "1rem"
    fontWeight: 600
    use: "Kart/bölüm başlığı (font-display text-base)"
  app-body:
    fontSize: "0.83rem"
    lineHeight: 1.6
    use: "Haber özeti ve açıklama metni"
  app-small:
    fontSize: "0.7rem"
    use: "Kaynak, süre, tarih"
  app-micro:
    fontSize: "0.68rem"
    fontWeight: 600
    use: "Kategori rozeti, sayaç, sekme etiketi"

rounded:
  site-card: "18px"
  site-control: "12px"
  site-input: "10px"
  site-pill: "999px"
  app-base: "0.75rem"
  app-button: "calc(0.75rem - 2px)"
  app-card: "calc(0.75rem + 4px)"
  app-hero-card: "1rem"
  brand-mark: "15px"

spacing:
  base: "4px"
  site-container: "min(1180px, calc(100% - 40px))"
  site-container-mobile: "min(100% - 26px, 1180px)"
  site-section: "72px 0"
  site-section-mobile: "52px 0"
  site-page-head: "72px 0 40px"
  site-card-padding: "24px"
  site-header-height: "76px"
  app-screen-padding: "16px"
  app-card-padding: "16px"
  app-tab-height: "~64px + safe area"
  app-sidebar-width: "240px"
  app-content-max: "672px"
  app-shell-max: "1152px"
---

# Makine Nabzı Tasarım Sistemi

Bu dosya Makine Nabzı sitesinin ve Android uygulamasının ortak tasarım dili için tek kaynaktır.
GitHub'daki `VoltAgent/awesome-design-md` düzenine benzer şekilde yazıldı.
Her değer mevcut koddan alındı. Yeni bir sayfa veya ekran yaparken bu dosyayı okuyun.
Bu dosya görünümü değiştirmez; kural koyar.

## Kaynak dosyalar

| Alan | Dosya |
|---|---|
| Site renk, tipografi, bileşen stilleri | `src/styles/global.css` |
| Site düzeni, üst menü, alt bilgi | `src/layouts/BaseLayout.astro` |
| Ana sayfa animasyonları (GSAP) | `src/pages/index.astro` |
| Uygulama tema tokenları | `app/src/index.css` |
| Uygulama yazı tipleri ve tema rengi | `app/index.html` |
| Splash, durum çubuğu, marka rengi | `app/capacitor.config.ts` |
| Uygulama kabuğu ve sekmeler | `app/src/components/app/AppShell.tsx` |
| Haber kartları ve kategori renkleri | `app/src/components/app/NewsCard.tsx`, `app/src/lib/news.ts` |
| Marka işareti | `public/brand-mark.svg`, `app/src/components/Brand.tsx` |

## Genel Bakış

Makine Nabzı bir haber ve sektör platformudur. Arayüz sakin, teknik ve okunaklı olmalıdır.
Süs değil, içerik ve veri öne çıkar. Görsel dil endüstriyel ve mühendislik odaklıdır.

**Ortak kimlik öğeleri**
- **Marka işareti:** Koyu lacivert (`#0b1722`) kare içinde camgöbeği nabız çizgisi ve kehribar uç.
- **Yazı tipi:** Inter. Uygulamada başlıklarda Inter Tight kullanılır.
- **Vurgu renkleri:** Camgöbeği canlı/bağlantı/sinyal; kehribar "son dakika" ve uyarı.
- **Köşe yarıçapı:** Yumuşak ama abartısız. Kartlar 16–18 px, kontroller 10–12 px.
- **Işık:** Site koyu temadır. Uygulama açık temadır; koyu tokenlar hazırdır ama varsayılan açık temadır.
- **Kartlar:** İnce çizgi, hafif yüzey farkı ve yumuşak gölge. Ağır siyah gölge yoktur.

**İki yüzeyin farkı**
Site koyu zemin üzerinde çalışır (`#071019`). Uygulama açık zemin üzerinde çalışır (`oklch(0.987 0.003 225)`).
Bu fark bilinçlidir. İki yüzey aynı kimliği taşır: marka laciverti, camgöbeği/kehribar vurgu, Inter, yuvarlak kartlar ve aynı içerik dili.
Uygulamanın splash, durum çubuğu ve ikon zemini marka lacivertidir (`#0b1722`).

## Renkler

### Site (koyu)
- **Zemin** (`#071019`): Sayfa arka planı. Üstte hafif camgöbeği ışıma vardır (`radial-gradient`).
- **Yüzey** (`#0d1823`): Kart, kutu, panel zemini.
- **İkincil yüzey** (`#111f2d`): Alternatif panel ve gradyan uçları.
- **Çizgi** (`#203143`): Kart, form ve bölüm çerçeveleri.
- **Metin** (`#eef6fb`): Başlık ve ana metin.
- **Soluk metin** (`#8fa4b8`): Tarih, kaynak, açıklama.
- **Camgöbeği** (`#5fd0ff`): Bağlantı, etkin durum, buton dolgusu, odak halkası. Açık tonu `#8ce2ff`.
- **Turuncu** (`#f5a524`): Uyarı, son dakika, dikkat çeken küçük vurgu.
- **Alt bilgi** (`#050b11`): Sayfa sonu koyu bandı.
- **Mobil menü** (`#08111a`): Açılır menü zemini.
- **Tema rengi** (`#081018`): Tarayıcı çubuğu.

Koyu zeminde kontrast için: ana metin `#eef6fb`, açıklama en az `#8fa4b8` veya daha açık olmalı.
Turuncu yalnız küçük vurgu ve uyarı için kullanılır; geniş alan dolgusu olmaz.
Camgöbeği birincil eylemdir; bir ekranda tek birincil buton olmalı.

### Uygulama (açık)
- **Arka plan** (`oklch(0.987 0.003 225)`): Ekran zemini. Kabuk biraz daha koyu `surface-tint` kullanır.
- **Kart** (`oklch(1 0 0)`): Haber, ilan, ayar kartları.
- **Metin** (`oklch(0.205 0.022 232)`): Başlık ve gövde.
- **Soluk metin** (`oklch(0.525 0.02 230)`): Kaynak, tarih, açıklama.
- **Birincil** (`oklch(0.375 0.055 225)`): Çelik lacivert. Buton, etkin sekme, bağlantı vurgusu.
- **İkincil** (`oklch(0.968 0.006 225)`): Çip, pasif zemin, hover.
- **Çizgi** (`oklch(0.916 0.008 225)`): Kart ve form kenarı.
- **Odak halkası** (`oklch(0.6 0.08 220)`): Klavye odak göstergesi.
- **Hata** (`oklch(0.577 0.212 25)`): Silme, reddetme, hata metni.
- **Son dakika** (`pulse`, kehribar `oklch(0.775 0.152 72)`): "SON DAKİKA" rozeti ve uyarılar.
- **Sinyal** (`signal`, camgöbeği `oklch(0.835 0.098 218)`): Canlı sinyal, "yeni" işareti.

### Koyu tema tokenları (uygulama)
`.dark` sınıfı için tokenlar `app/src/index.css` içinde hazırdır:
zemin `oklch(0.18 0.018 232)`, kart `oklch(0.225 0.02 230)`, birincil camgöbeği `oklch(0.835 0.098 218)`.
Varsayılan deneyim açık temadır. Koyu tema istenmedikçe uygulamada `.dark` sınıfı eklenmez.

### Kategori renkleri (uygulama)
Sektör rozetleri yumuşak dolgu + halka + koyu metin kullanır:
İş Makinaları kehribar, Madencilik taş, Liman & Elleçleme camgöbeği, Tarım Makineleri zümrüt,
Araç Üstü Ekipman gök mavisi, Elektrifikasyon turkuaz, Yatırım & İş Birliği çivit, Teknoloji mor.
Yeni bir etiket gelirse nötr rozet (`secondary`) kullanılır; renk uydurulmaz.

## Tipografi

**İlkeler**
- Gövde ve etiketlerde Inter. Başlıkta sadece uygulamada Inter Tight (display).
- Başlıklar sıkı harf aralığı (`tracking-tight` / negatif letter-spacing) ve kalın ağırlık kullanır.
- Haber gövdesi rahat okunur: site 1.06rem / 1.9 satır yüksekliği.
- Etiket ve rozetler küçük, büyük harfli ve geniş aralıklıdır; gövde metni asla büyük harf olmaz.
- Sayısal istatistikler büyük ve nettir (site istatistik kutuları 1.75–1.9rem, uygulama sayaçları küçük kalır).
- Kopyalanacak teknik metin (RSS bağlantısı) monospace kullanır.

**Site hiyerarşisi**
| Rol | Boyut | Not |
|---|---|---|
| Ana manşet | `clamp(3.2rem, 7vw, 6.9rem)` | İki satır, ikinci satır camgöbeği olabilir |
| Sayfa başlığı | `clamp(2rem, 4vw, 3.6rem)` | `.page-head h1`, bölüm başlığı |
| Haber başlığı | `clamp(2.7rem, 6vw, 5.3rem)` | Haber detayı |
| Kart başlığı | `1.27–1.45rem` | Haber kartı 1.45rem |
| Giriş | `1.15rem` | `.lead` |
| Gövde | `1.06rem` / 1.9 | Haber metni |
| Küçük | `0.7–0.86rem` | Tarih, kaynak, yardımcı metin |
| Bölüm etiketi | `0.78rem`, 800, uppercase | Camgöbeği, solda kısa çizgi |

**Uygulama hiyerarşisi**
| Rol | Sınıf / boyut |
|---|---|
| Ekran başlığı | `font-display text-xl font-semibold tracking-tight` |
| Öne çıkan haber | `font-display text-base sm:text-[1.05rem] font-semibold` |
| Haber kartı başlığı | `font-display text-[0.98rem] leading-snug font-semibold` |
| Bölüm başlığı | `font-display text-base font-semibold tracking-tight` |
| Özet / açıklama | `text-[0.83rem] leading-relaxed text-muted-foreground` |
| Kaynak / süre | `text-[0.7rem] font-medium text-muted-foreground` |
| Rozet / sayaç | `text-[0.68rem] font-semibold` |

## Bileşenler

### Butonlar
- **Site birincil:** Camgöbeği dolgu (`#5fd0ff`), koyu metin (`#041019`), yarıçap 12px, min yükseklik 46px, yatay dolgu 19px. Üzerine gelince açık camgöbeği.
- **Site ikincil (ghost):** Şeffaf zemin, çizgi çerçeve, hover'da camgöbeği çerçeve ve metin.
- **Site küçük eylem:** 38px yükseklik, 999px yuvarlak (`.story-action`). Aktif durum camgöbeği düşük dolgu + camgöbeği metin.
- **Uygulama:** `Button` bileşeni (cva). Varsayılan 36px yükseklik, `rounded-md`, birincil çelik lacivert; `outline`, `secondary`, `ghost`, `link`, `destructive` varyantları var. Küçük `sm` 32px, büyük `lg` 40px, ikon 32–40px.
- Kural: Bir ekranda tek birincil buton. Silme/yıkıcı eylem `destructive` veya kırmızı kenar kullanır, asla camgöbeği olmaz.

### Kartlar
- **Site kartı:** `#0d1823` zemin, 1px `#203143` çerçeve, 18px yarıçap, 24px iç boşluk. Hover: 3px yukarı kalkma + camgöbeği çerçeve.
- **Haber kartı:** Başlık, özet (en fazla 2–3 satır), kaynak, okuma süresi. Gölge ve köşe aynı.
- **Uygulama haber kartı:** `rounded-2xl border border-border/70 bg-card p-4 shadow-soft`. Hover'da hafif kalkma ve `shadow-lift`. Sol kenarda kategori renginde 3px şerit hover'da görünür.
- **Öne çıkan haber (uygulama):** `rounded-2xl`, hafif birincil gradyan, "SON DAKİKA" kehribar rozeti veya "GÜNCEL" camgöbeği rozeti, sağ kenarda kategori şeridi.
- **Standart UI kartı (`Card`):** `rounded-xl` (16px), `py-6`, `px-6`, ince çerçeve, `shadow-sm`.

### Çipler, filtreler, etiketler
- **Site filtre çipi:** 999px yuvarlak, 1px çizgi, min yükseklik 34–38px. Aktif: camgöbeği çerçeve ve metin.
- **Site etiket (tag):** Küçük camgöbeği tonlu dolgu, 999px, 0.73rem, büyük harf.
- **Uygulama kategori rozeti:** 999px, yumuşak renk dolgusu + 1px halka, ikon + etiket, 0.68rem.
- **Kaydetme düğmesi:** Yuvarlak 32px ikon buton. Kayıtlı durumda birincil tonlu dolgu ve dolu yer imi. `aria-pressed` ve Türkçe `aria-label` zorunlu.
- Kural: Filtre çipleri tek satırda yatay kaydırılır (`.no-scrollbar`); "Tümü" daima ilk çip ve varsayılan seçimdir.

### Formlar ve girişler
- **Site input/select/textarea:** Koyu zemin (`rgba(8,17,26,.6)`), 1px `#203143`, yarıçap 10–12px, min yükseklik 44–46px, odakta 2px camgöbeği halka.
- **Uygulama:** `Input`, `Select`, `Textarea` 36px yükseklik, `rounded-md`, ince çerçeve, `ring` odak halkası. Etiketler üstte; yardımcı metin `text-muted-foreground`.
- Hata metni kırmızı ve alanın altında. Hata yalnız renkle anlatılmaz; metin de yazılır.
- Dokunma hedefi mobilde en az 44px (site) / 40px (uygulama) olmalı.

### Haber akışı ve listeler
- **Site:** Manşet + yan haberler ızgarası, altında 2 sütun haber kartları veya ince çizgili satır listesi. Arama, sektör çipleri ve sayaç aynı blokta.
- **Uygulama:** Tek sütun akış, `p-4` kartlar arası 12px boşluk, ilk haber öne çıkan kart. Yeni haberlerde camgöbeği nokta ve "yeni" işareti (6 saat).
- **Boş durum:** Kesikli çerçeveli kutu, sade açıklama ve gerekiyorsa tek eylem. Örnek: "Bu klasörde kayıtlı haber yok."

### Uyarı ve bildirim kutuları
- **Site uyarı (`.notice`):** Soluk turuncu zemin, solda 3px turuncu çizgi, sağ köşeler yuvarlak.
- **Site bilgi kutusu:** Camgöbeği tonlu dolgu, ince çerçeve, 16–18px yarıçap.
- **Uygulama uyarısı:** `rounded-xl border px-3 py-2 text-[0.75rem]`. Çevrimdışı bandı: kehribar tonlu zemin + `WifiOff` ikonu + "Çevrimdışısınız…" metni. Hata: kırmızı ton; başarı: camgöbeği ton.

### Üst menü, sekmeler ve alt bilgi
- **Site üst menü:** Yapışkan, yarı saydam koyu zemin + bulanıklık, 76px yükseklik, solda marka, sağda bağlantılar ve hesap butonu. 900px altında hamburger menü açılır.
- **Site alt bilgi:** `#050b11` zemin, 4 sütun (2fr + 3×1fr), sütun başlıkları 0.86rem, bağlantılar `#7f95a8`.
- **Uygulama alt sekme çubuğu:** 6 sekme (Akış, Keşfet, Kaynaklar, Pazar, Bildirimler, Hesabım), sabit alt, güvenli alan dolgusu. Etkin sekme birincil renk, diğerleri soluk.
- **Uygulama masaüstü (lg):** Solda 240px sabit kenar çubuğu; içerik en fazla 672px, dış kabuk en fazla 1152px.
- **Okuma ilerleme çubuğu (site haber):** Üstte 3px sabit çubuk, camgöbeğinden turuncuya gradyan.

### Veri ve istatistik blokları
- **Site:** 4 sütun istatistik kartı (`pulse-stats`), büyük sayı + küçük büyük harfli etiket. Yatay çubuklar 7px yükseklik, camgöbeği gradyan.
- **Sektör sayfası:** Yuvarlak istatistik çipleri (`sector-hub-stat`), güçlü sayı + soluk açıklama.
- Sayılar daima Türkçe biçimde ve kaynak/tarih bilgisiyle gösterilir.

## Düzen ve Boşluk

### Site
- **Kapsayıcı:** `min(1180px, calc(100% - 40px))`; mobilde `min(100% - 26px, 1180px)`.
- **Bölüm:** Dikey 72px boşluk; mobilde 52px. Alternatif bölüm ince çizgi ve hafif açık zeminle ayrılır.
- **Izgaralar:** Masaüstü 3–4 sütun; 900px altında 2 sütun; 620px altında 1 sütun.
- **Sayfa başlığı:** Üstte 72px, altta 40px boşluk ve alt çizgi.
- **Haber detayı:** İçerik 780px, yan sütun; 900px altında tek sütun.
- **Kırılma noktaları:** 1050px (bazı paneller), 950px, 900px, 620px.

### Uygulama
- Ölçek Tailwind 4px birimidir (1 = 4px).
- Ekran yan boşluğu 16px; kart içi 16px; kartlar arası 12px; bölümler arası 24–32px.
- Mobilde tek sütun; geniş ekranda kenar çubuğu + ortalanmış içerik.
- Alt sekme çubuğu içerikle çakışmasın diye sayfa altında 112px boşluk bırakılır (`pb-28`).
- Sabit katmanlarda güvenli alan kullanılır (`pb-safe`, `env(safe-area-inset-bottom)`).

## Yükseklik ve Gölge

### Site
- **Seviye 0:** Düz yüzey ve 1px çizgi (çoğu kart ve bölüm).
- **Seviye 1:** `0 18px 48px rgba(0,0,0,.22)` — öne çıkan paneller (`.pulse-card`, `.hesap-card`).
- **Seviye 2 (hareket):** Hover'da kart 2–3px yukarı kalkar, çerçeve camgöbeğine döner.
- Işıma yalnız dekoratif arka plan için hafif camgöbeği radyal gradyandır; metin altına gölge konmaz.

### Uygulama
- **`shadow-soft`:** `0 1px 2px .../5%, 0 10px 26px -16px .../22%` — kartlar, etkin sekme, panel.
- **`shadow-lift`:** `0 2px 6px .../5%, 0 24px 48px -24px .../28%` — hover'daki haber kartı.
- Form ve küçük kontrollerde `shadow-xs` yeterlidir.

## Şekiller

- Site kart ve panelleri 18px; form kontrolleri 10–12px; çipler, etiketler ve rozetler 999px.
- Uygulamada taban yarıçap 0.75rem. Butonlar `rounded-md` (10px), standart kart `rounded-xl` (16px), haber kartı `rounded-2xl` (20px).
- Marka işareti 15px yarıçaplı karedir. Yeni ikon veya logo türetilmez; `brand-mark.svg` kullanılır.
- Büyük görsel ve kapaklarda 12–18px yarıçap; keskin köşe yalnız tam genişlik bantlarda kullanılabilir.

## Hareket

- **Kütüphane:** Ana sayfa animasyonları GSAP + ScrollTrigger ile yapılır (`gsap` paketi, script `src/pages/index.astro` içinde). Başka bir animasyon kütüphanesi eklenmez.
- **Hero girişi:** Sayfa açılınca `.eyebrow`, `h1`, `.lead`, `.hero-actions` ve `.hero-stats` sırayla yukarı kayarak belirir. Her adım 0,5 sn, `power2.out`; adımlar 0,35 sn üst üste biner. Toplam süre ~1,1 sn'dir.
- **Kaydırmayla belirme:** `.pulse-story`, `.highlight-card`, `.sector-card`, `.tech-card` ve `.format-card` ekrana girince 18px aşağıdan yukarı kayarak belirir. Süre 0,45 sn, `power2.out`, kartlar arası 0,08 sn gecikme. Her kart yalnız bir kez oynar (`once: true`).
- **Hareket azaltma:** Animasyonlar `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` içinde kurulur. Kullanıcı hareketi azaltmayı seçtiyse animasyon hiç oluşmaz; içerik doğrudan görünür kalır.
- **Diğer geçişler:** Hover, odak ve menü geçişleri kısa ve yumuşak kalır: 150–200ms, `ease`. GSAP bu geçişlerin yerini almaz.
- Hover'da kart yukarı kalkar ve çerçeve renklenir. Zıplama, döndürme, scroll'u ele geçiren animasyon ve sürekli animasyon yoktur.
- Canlı sinyal için yalnız küçük nabız noktası (`animate-pulse`) kullanılır.
- Yeni bir animasyon eklerken `prefers-reduced-motion` kuralını koruyun; ilk durumu CSS ile gizlemeyin, JS açıksa script içinde ayarlayın.

## Yapılacaklar ve Yapılmayacaklar

### Yapın
- Site koyu, uygulama açık kalır. İki yüzeyde de marka laciverti, camgöbeği ve kehribar anlamını koruyun.
- Yeni ekranlarda önce mevcut tokenları kullanın. Yeni renk gerekiyorsa önce bu dosyayı güncelleyin.
- Haber başlıklarını Inter Tight / sıkı aralıkla, gövdeyi Inter ile yazın.
- Kartlarda ince çizgi, yumuşak gölge ve 16–20px yarıçap kullanın.
- Her eyleme Türkçe, açık etiket ve gerekiyorsa `aria-label` verin; dokunma hedefini 44px'in altına düşürmeyin.
- Boş, yükleniyor, hata ve çevrimdışı durumlarını tasarlayın.
- Tarih, sayı ve metinlerde Türkçe dil kurallarını kullanın. "dk okuma" gibi kısa biçimler mevcuttur.
- Mobil önce tasarlayın; 620px ve 900px kırılmalarını kontrol edin.

### Yapmayın
- Siteyi açık temaya çevirmeyin veya uygulamaya zorla koyu tema eklemeyin.
- Mor/mavi gradyan, neon ışıma veya ağır gölge gibi yeni bir görsel dil eklemeyin.
- Turuncuyu geniş alan veya ana buton rengi yapmayın; camgöbeği ile rekabet ettirmeyin.
- Kart başlığı ve gövde için yeni yazı tipi yüklemeyin (mevcut Inter ve Inter Tight yeterli).
- Erişilebilirliği bozacak düşük kontrastlı metin, ikonsuz renk anlamı veya hedefsiz tıklama alanı kullanmayın.
- Bileşenleri kopyalayıp stil uydurmayın; mevcut sınıfları ve bileşenleri yeniden kullanın.
- Haber görsellerini kırpmadan bozacak sabit yükseklikler koymayın; `object-fit: cover` ve en-boy oranı kullanın.
- Yeni bir renk değerini doğrudan CSS'e yazmayın; önce token olarak ekleyin.

## Duyarlılık ve Erişilebilirlik

- **Kırılma noktaları (site):** 1050px, 950px, 900px, 620px. (Uygulama Tailwind `sm`, `md`, `lg` kullanır.)
- **Dokunma:** Site buton ve girişlerinde en az 44px yükseklik; uygulamada ikon butonlarda 32–40px, ana eylemlerde 36–40px.
- **Odak:** Site 2px camgöbeği `outline`; uygulama `ring` (3px) ve `focus-visible`. Odak göstergesi kaldırılmaz.
- **Klavye:** Menü, sekme, diyalog ve formlar klavyeyle kullanılabilir olmalı. İkon butonların erişilebilir adı olmalı.
- **Hareket:** Animasyonlar kısa; hareket azaltma tercihinde sadeleşir.
- **Görsel:** Anlam taşıyan görsellerde alternatif metin; dekoratif görsellerde boş `alt`.
- **Dil:** Tüm arayüz metni Türkçe. Teknik terim ilk geçişte açıklanır.

## Ajan İstemi için Hızlı Başvuru

Yeni bir sayfa veya ekran isterken şu bilgileri verin:
1. Yüzey: **site** (koyu) veya **uygulama** (açık).
2. Ekranın amacı ve ana eylem (tek birincil buton).
3. Hangi mevcut bileşenlerin kullanılacağı (kart, çip, rozet, form, boş durum).
4. Boş, hata ve çevrimdışı durum metinleri.

Örnek istem:
> Site için yeni bir "Firma profili" sayfası yap. `DESIGN.md` kurallarına uy. Koyu tema, camgöbeği birincil buton, 18px yarıçaplı kartlar, Inter yazı tipi. Haber kartı ve çip bileşenlerini yeniden kullan. Boş durum ve mobil 620px düzenini ekle.

Örnek istem:
> Uygulamada kaydedilenler ekranına klasör filtresi ekle. `DESIGN.md` kurallarına uy. Açık tema, `rounded-full` çipler, Inter gövde ve `font-display` başlık. Etkin çip birincil renk. Boş klasör için mevcut boş durum stilini kullan.

**Doğrulama komutları**
- Site derlemesi: `npm run build`
- Testler: `npm test`
- Uygulama derlemesi: `cd app && npm run build`
- APK: `cd app && npm run build && npx cap sync android && cd android && ./gradlew assembleDebug`
