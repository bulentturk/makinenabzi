/**
 * Küresel Mühendislik ve Üretim Teknolojileri Takip Radarı (Rev B, 2 Aralık 2026)
 * raporundaki kaynaklar.
 *
 * Mevcut `/kaynaklar/` kütüphanesinin düzeni korunur: konusu uyan kaynaklar
 * var olan grupların içine eklenir (`ekKaynaklar`), yeni başlık gerektirenler
 * aynı kart düzeninde yeni grup olarak listelenir (`ekGruplar`). Bu kaynaklar
 * haber taramasına otomatik girmez; editoryal izleme listesidir.
 */
export interface KaynakItem {
  name: string;
  url: string;
  focus: string;
}

/** Mevcut gruplara eklenecek kaynaklar (grup adı birebir aynı olmalı). */
export const ekKaynaklar: Record<string, KaynakItem[]> = {
  'Off-highway & genel': [
    { name: 'ATZ Offhighway', url: 'https://www.springerprofessional.de/', focus: 'Alman iş makinesi mühendisliği ve araç tasarımı' },
    { name: 'SAE Mobilus', url: 'https://saemobilus.sae.org/', focus: 'Teknik makaleler ve mühendislik standartları' },
    { name: 'Aggregates Business', url: 'https://www.aggbusiness.com/', focus: 'Ağır makine üreticileri ve fabrika yatırımları' },
  ],
  'Motor & güç aktarma': [
    { name: 'ABB Motors & Drives News', url: 'https://www.abb.com/global/en/areas/motion/about-us/news', focus: 'Elektrik motorları, sürücüler, çekiş sistemleri ve enerji verimliliği' },
    { name: 'DieselNet', url: 'https://dieselnet.com/', focus: 'Motor teknolojileri ve emisyon sistemleri' },
  ],
  'Bileşen & hidrolik': [
    { name: 'Mobile Hydraulic Tips', url: 'https://www.mobilehydraulictips.com/', focus: 'Mobil hidrolik uygulamaları' },
    { name: 'Hydraulic Institute', url: 'https://www.pumps.org/', focus: 'Pompa mühendisliği' },
    { name: 'Purdue Maha Fluid Power', url: 'https://engineering.purdue.edu/Maha/research', focus: 'Displacement control, bağımsız metering ve EHA' },
    { name: 'Tampere IHA Zonal Hydraulics', url: 'https://research.tuni.fi/iha/research/zonal-hydraulics/', focus: 'Elektrikli dağıtık hidrolik aktüatörler ve kontrol' },
    { name: 'RWTH Aachen IFAS', url: 'https://www.ifas.rwth-aachen.de/', focus: 'Akışkan gücü araştırması, pompalar ve valfler' },
    { name: 'Bosch Rexroth', url: 'https://www.boschrexroth.com/', focus: 'Hidrostatik yürüyüş, kontrol ve elektrifikasyon' },
    { name: 'Danfoss Power Solutions', url: 'https://www.danfoss.com/en/about-danfoss/our-businesses/power-solutions/', focus: 'Mobil hidrolik ve elektronik kontrol' },
    { name: 'Danfoss Dextreme Max', url: 'https://www.danfoss.com/en/about-danfoss/news/dps/danfoss-dextreme-max-system-reduces-electric-excavator-power-consumption-by-35-extending-runtime-by-53/', focus: 'Dijital deplasman ve elektrikli ekskavatör verimliliği' },
    { name: 'HYDAC', url: 'https://www.hydac.com/', focus: 'Filtrasyon, soğutma ve akümülatör' },
    { name: 'Parker', url: 'https://www.parker.com/', focus: 'Hidrolik sistemler, hortum ve bağlantılar' },
    { name: 'HAWE', url: 'https://www.hawe.com/', focus: 'Kompakt hidrolik ve mobil sistemler' },
  ],
  'Paletli yürüyüş & alt takım': [
    { name: 'Berco', url: 'https://www.berco.com/group/process-production/', focus: 'Dövme, ısıl işlem, palet sistemleri ve robotik imalat' },
  ],
  'Madencilik': [
    { name: 'Maeda Construction – Teknik Duyurular', url: 'https://www.maeda.co.jp/news/category/15.html', focus: 'Tünel ekipmanı, elektrifikasyon ve yeraltı otomasyonu; Japonca' },
    { name: 'Aeolus Tyre Company News', url: 'https://www.aeolustyre.com/aeolus/xwmt/gsxw/A090002001Gone1.html', focus: 'Maden ve ağır iş makinesi lastikleri, malzeme teknolojisi; Çince' },
    { name: 'Metso News', url: 'https://www.metso.com/corporate/media/news/', focus: 'Maden ekipmanı, mineral işleme, otomasyon ve tesis projeleri' },
    { name: 'MacLean', url: 'https://macleanengineering.com/', focus: 'Tekil üretim, ön montaj ve EV Series' },
    { name: 'Paus', url: 'https://www.paus.de/', focus: 'Yeraltı taşıma ve özel makineler' },
    { name: 'Kovatera', url: 'https://kovatera.com/', focus: 'Yeraltı utility araçları, VCU ve telemetri' },
    { name: 'Jama', url: 'https://www.jama.se/', focus: 'Yeraltı yardımcı makineler ve güvenlik' },
    { name: 'GHH', url: 'https://www.ghhmm.com/', focus: 'Yeraltı yükleyici ve kamyon platformları' },
  ],
  'Liman & malzeme elleçleme': [
    { name: 'YILPORT Newsroom', url: 'https://yilport.corexportsandterminals.com/en/media', focus: 'Liman makineleri, elektrikli filo, şarj ve terminal otomasyonu; işletmeci duyuruları' },
  ],
  'Havalimanı & GSE': [
    { name: 'Emirates Media Centre', url: 'https://www.emirates.com/media-centre/', focus: 'Yer hizmetleri ekipmanı ve şarj pilotları; GSE odaklı editoryal takip' },
  ],
  'Elektrifikasyon & batarya': [
    { name: 'MAN Truck & Bus Newsroom', url: 'https://press.mantruckandbus.com/corporate/', focus: 'Ticari araç elektrifikasyonu, batarya, şarj ve güç aktarma' },
    { name: 'Normet SmartDrive', url: 'https://www.normet.com/en/normet-smartdrive-equipment-offering', focus: 'Modüler BEV portföyü; püskürtme, taşıyıcı, servis ve mikser' },
    { name: 'MacLean EV Series', url: 'https://macleanengineering.com/ev-series/', focus: 'Bataryalı yeraltı aracı, saha duty cycle ve şarj' },
    { name: 'Sandvik AutoSwap', url: 'https://www.mining.sandvik/en/products/technology/electrification/charging-station/', focus: 'Değiştirilebilir batarya ve şarj istasyonu' },
    { name: 'GMG BEV v3', url: 'https://gmggroup.org/recommended-practices-for-battery-electric-vehicles-in-underground-mining-version-3/', focus: 'Yeraltı BEV rehberi: tasarım, ESS, şarj ve performans' },
    { name: 'CMIC EVolve', url: 'https://natural-resources.canada.ca/funding-partnerships/energy-innovation-program/evolve-project-proving-profitability-battery-electric-fleets-underground', focus: 'Kanada madenlerinde BEV filo saha demonstrasyonu' },
    { name: 'JCB H₂-ICE', url: 'https://www.jcb.com/en-GB/explore/insight/news/2025/01/landmark-start-to-2025-as-jcbs-hydrogen-engine-approved-for-use/?page=1', focus: 'Hidrojen motoru yetkilendirmeleri' },
    { name: 'Komatsu FC ekskavatör', url: 'https://www.komatsu.jp/en/newsroom/2026/20260216_1', focus: 'Yakıt hücreli ekskavatör saha denemesi' },
    { name: 'H2MAC / Horizon Europe', url: 'https://cordis.europa.eu/project/id/101137786', focus: 'Modüler FC ekskavatör araştırma projesi' },
    { name: 'Sumitomo H₂-ICE', url: 'https://www.shi.co.jp/english/info/2025/6kgpsq0000003s64.html', focus: '20 tonluk ekskavatör tabanlı hidrojen motoru' },
  ],
  'İş Makinaları OEM basın odaları': [
    { name: 'BOMAG', url: 'https://www.bomag.com/', focus: 'Sıkıştırma ve asfalt; global telematik uyumluluğu' },
    { name: 'Tesmec', url: 'https://www.tesmec.com/en', focus: 'Enerji hatları ve kazı makineleri; telematik ile servis' },
    { name: 'Dieci', url: 'https://www.dieci.com/', focus: 'Telehandler ve damper; uzaktan izleme ile servis' },
    { name: 'CIFA', url: 'https://www.cifa.com/', focus: 'Beton pompası ve taşıma makineleri; uzaktan izleme' },
    { name: 'Terex Fuchs', url: 'https://www.terex.com/fuchs/en/home', focus: 'Malzeme elleçleme; telematik portal gereksinimleri' },
    { name: 'Hydrema', url: 'https://www.hydrema.com/', focus: 'Damper ve kazıcı yükleyici; bulut bakım planlaması' },
    { name: 'Doppstadt', url: 'https://doppstadt.de/', focus: 'Geri dönüşüm makineleri; dijital servis hizmetleri' },
    { name: 'KAESER', url: 'https://kaeser.de/', focus: 'Kompresör; telematik ile müşteri desteği' },
    { name: 'Bucher Municipal', url: 'https://www.buchermunicipal.com/', focus: 'Belediye araçları; satış sonrası ve sürdürülebilir servis' },
  ],
};

/** Kütüphaneye aynı kart düzeniyle eklenen yeni gruplar. */
export const ekGruplar: { title: string; items: KaynakItem[] }[] = [
  {
    title: 'Montaj & imalat mühendisliği',
    items: [
      { name: 'ASSEMBLY Magazine', url: 'https://www.assemblymag.com/', focus: 'Montaj teknikleri, hat tasarımı ve bağlantı teknolojileri' },
      { name: 'Fraunhofer IPA', url: 'https://www.ipa.fraunhofer.de/en.html', focus: 'Fabrika tasarımı, modüler montaj ve dijitalleşme' },
      { name: 'Lean Enterprise Institute', url: 'https://www.lean.org/', focus: 'Yalın üretim, standart iş ve süreç iyileştirme' },
      { name: 'The Fabricator', url: 'https://www.thefabricator.com/', focus: 'Kaynak, sac işleme, büküm ve robotizasyon' },
      { name: 'Modern Machine Shop', url: 'https://www.mmsonline.com/', focus: 'CNC, talaşlı imalat ve işleme yöntemleri' },
      { name: 'SME', url: 'https://www.sme.org/', focus: 'İleri imalat ve Manufacturing Engineering' },
      { name: 'Quality Magazine', url: 'https://www.qualitymag.com/', focus: 'Metroloji, ölçüm ve kalite kontrol' },
      { name: 'Atlas Copco Expert Hub', url: 'https://www.atlascopco.com/en-us/itba/expert-hub', focus: 'Akıllı tork ekipmanı ve montaj izlenebilirliği' },
      { name: 'Manufacturing Digital', url: 'https://manufacturingdigital.com/', focus: 'Dijital fabrikalar ve üretici dönüşümleri' },
      { name: 'Fastems', url: 'https://www.fastems.com/', focus: 'Esnek imalat ve üretim otomasyonu' },
    ],
  },
  {
    title: 'Mekanik, rulman & güç aktarma',
    items: [
      { name: 'SKF Newsroom', url: 'https://www.skf.com/group/news-and-events/news', focus: 'Rulman, otomatik yağlama ve endüstriyel güvenilirlik duyuruları' },
      { name: 'SKF Evolution', url: 'https://evolution.skf.com/', focus: 'Rulman mühendisliği ve gerçek uygulamalar' },
      { name: 'Schaeffler Medias', url: 'https://medias.schaeffler.com/', focus: 'Rulman seçimi ve yataklama tasarımı' },
      { name: 'Machine Design', url: 'https://www.machinedesign.com/', focus: 'Makine mühendisliği ve tasarım' },
      { name: 'Engineering360', url: 'https://www.globalspec.com/', focus: 'Bileşenler ve teknik bilgiler' },
      { name: 'Trelleborg', url: 'https://www.trelleborg.com/', focus: 'Sızdırmazlık ve malzeme teknolojileri' },
      { name: 'STLE', url: 'https://www.stle.org/', focus: 'Yağlama, sürtünme, aşınma ve triboloji' },
    ],
  },
  {
    title: 'Elektrik, elektronik, otomasyon & emniyet',
    items: [
      { name: 'Avrupa Komisyonu — Makine uyumlaştırılmış standartları', url: 'https://single-market-economy.ec.europa.eu/single-market/goods/european-standards/harmonised-standards/machinery-mr_en', focus: 'AB Makine Tüzüğü kapsamındaki standart referansları ve mevzuat güncellemeleri' },
      { name: 'CAN in Automation', url: 'https://www.can-cia.org/services/publications', focus: 'CAN, CANopen, J1939 ve CAN FD yayınları' },
      { name: 'Control Engineering', url: 'https://www.controleng.com/', focus: 'Kontrol sistemleri ve otomasyon' },
      { name: 'Automation World', url: 'https://www.automationworld.com/', focus: 'Endüstriyel otomasyon' },
      { name: 'EE Times Europe', url: 'https://www.eetimes.eu/', focus: 'Elektronik ve gömülü sistemler' },
      { name: 'EPEC', url: 'https://epec.fi/', focus: 'İş makinelerinde kontrol üniteleri ve uygulamalar' },
      { name: 'TTControl', url: 'https://www.ttcontrol.com/', focus: 'Mobil makine elektroniği ve fonksiyonel güvenlik' },
      { name: 'ifm', url: 'https://www.ifm.com/', focus: 'Mobil kontrol sistemleri, sensörler ve IO-Link' },
      { name: 'CODESYS', url: 'https://www.codesys.com/', focus: 'PLC ve mobil makine yazılımları' },
      { name: 'Pilz', url: 'https://www.pilz.com/', focus: 'Makine emniyeti ve fonksiyonel güvenlik' },
      { name: 'EMESRT', url: 'https://emesrt.org/', focus: 'Maden makinesi tasarım riskleri ve araç etkileşimi' },
      { name: 'ISO 19296:2018', url: 'https://www.iso.org/standard/64455.html', focus: 'Yeraltı mobil makine emniyeti' },
      { name: 'ISO 19014-1:2026', url: 'https://www.iso.org/standard/87988.html', focus: 'Güvenlikle ilgili kontrol performansı gereksinimleri' },
      { name: 'ISO TC 127/SC 2', url: 'https://www.iso.org/committee/52180/x/catalogue/', focus: 'ISO 19014 ve ISO 17757 güncel parçaları' },
      { name: 'AB Makine Regülasyonu 2023/1230', url: 'https://eur-lex.europa.eu/eli/reg/2023/1230/en', focus: 'Yazılım/veri bütünlüğü ve uygunluk incelemesi' },
    ],
  },
  {
    title: 'Dijital fabrika & mühendislik yönetimi',
    items: [
      { name: 'ReVisionz Press Releases', url: 'https://revisionz.com/press-releases/', focus: 'Dijital ikiz, ekipman etiketleri ve varlık verisi yönetimi' },
      { name: 'Kobelco Systems News', url: 'https://www.kobelcosys.co.jp/news/', focus: 'MES, ERP, SAP ve fabrika IoT entegrasyonu; Japonca' },
      { name: 'Siemens Teamcenter Blog', url: 'https://blogs.sw.siemens.com/teamcenter/', focus: 'PLM, BOM, ürün konfigürasyonu ve değişiklikler' },
      { name: 'Siemens Resources', url: 'https://resources.sw.siemens.com/', focus: 'Fabrika dönüşüm projeleri' },
      { name: 'SAP Learning', url: 'https://learning.sap.com/', focus: 'ERP, PP, QM ve Digital Manufacturing' },
      { name: 'SAP Community', url: 'https://community.sap.com/', focus: 'SAP uygulama deneyimleri' },
      { name: 'PTC Case Studies', url: 'https://www.ptc.com/en/case-studies', focus: 'Windchill, PLM, PDM ve dijital talimatlar' },
      { name: 'Dassault Systèmes', url: 'https://www.3ds.com/', focus: 'DELMIA, simülasyon ve dijital ikiz' },
      { name: 'ISA', url: 'https://www.isa.org/', focus: 'ISA-95 ve ERP–MES entegrasyonu' },
      { name: 'NoMuda VisualFactory', url: 'https://nomuda.com/', focus: 'Çok varyasyonlu montaj ve dijital iş talimatı' },
      { name: 'Tulip', url: 'https://tulip.co/', focus: 'Operatör uygulamaları ve dijital istasyonlar' },
      { name: 'Industrie Informatik', url: 'https://www.industrieinformatik.com/en/', focus: 'MES ve üretim yönetimi' },
      { name: 'Solita', url: 'https://www.solita.fi/', focus: 'İskandinav dijital dönüşüm projeleri' },
      { name: 'Gofore', url: 'https://gofore.com/en/', focus: 'ERP, süreç dönüşümü ve endüstriyel yazılım' },
    ],
  },
  {
    title: 'Global OEM üretim & teknoloji takibi',
    items: [
      { name: 'Ponsse', url: 'https://www.ponsse.com/company/about-ponsse/factory', focus: 'Orman makinesi, varyantlı üretim ve MES' },
      { name: 'Wirtgen', url: 'https://www.wirtgen-group.com/en-us/company/wirtgen/production-site/', focus: 'Sabit konumlu/çevrimli montaj ve modüler üretim' },
      { name: 'Liebherr', url: 'https://www.liebherr.com/', focus: 'Hidrostatik makine, dijital fabrika ve ağır imalat' },
      { name: 'Manitou', url: 'https://www.manitou-group.com/en/group/international/', focus: 'Ürün aileleri, fabrika organizasyonu ve montaj' },
      { name: 'Powerscreen', url: 'https://www.powerscreen.com/', focus: 'Kırıcı ve elek üretim hattı, robotik kaynak' },
      { name: 'Vermeer', url: 'https://www.vermeer.com/', focus: 'Lean, kit besleme ve standardizasyon' },
      { name: 'Konecranes', url: 'https://www.konecranes.com/', focus: 'Vinçlerde konfigürasyon, PLM ve servis' },
      { name: 'Konecranes Zero4', url: 'https://zero4.konecranes.com/ecosystem', focus: 'Akıllı üretim, fabrika lojistiği ve dijital ikiz' },
      { name: 'Huddig', url: 'https://www.huddig.com/', focus: 'Özel iş makineleri ve hibrit güç' },
      { name: 'Junttan', url: 'https://junttan.com/', focus: 'Düşük adetli ağır kazık makineleri ve elektrifikasyon' },
    ],
  },
  {
    title: 'Araştırma ağları & akademik arşivler',
    items: [
      { name: 'FIMA', url: 'https://www.fima.fi/about', focus: 'Akıllı iş makineleri, otomasyon, yapay zekâ ve enerji verimliliği' },
      { name: 'SIX Mobile Work Machines', url: 'https://www.six.fi/mobile-work-machines', focus: 'Mobil iş makineleri teknoloji yol haritaları' },
      { name: 'VTT Research', url: 'https://www.vttresearch.com/en', focus: 'Elektrifikasyon, otonom makineler ve ileri üretim' },
      { name: 'Tampere University', url: 'https://www.tuni.fi/en/tau/research/platform-excellence-mobile-work-machines', focus: 'Hidrolik, elektromekanik aktüatörler ve kontrol' },
      { name: 'Theseus', url: 'https://www.theseus.fi/', focus: 'Finlandiya uygulamalı bilimler üniversitelerinin tezleri' },
      { name: 'Trepo', url: 'https://trepo.tuni.fi/', focus: 'Tampere Üniversitesi tezleri' },
      { name: 'AaltoDoc', url: 'https://aaltodoc.aalto.fi/', focus: 'Aalto Üniversitesi mühendislik araştırmaları' },
      { name: 'LUTPub', url: 'https://lutpub.lut.fi/', focus: 'Üretim, enerji ve makine mühendisliği tezleri' },
      { name: 'DiVA Portal', url: 'https://www.diva-portal.org/', focus: 'İsveç üniversiteleri ve sanayi araştırmaları' },
      { name: 'Lund LUP', url: 'https://lup.lub.lu.se/student-papers/', focus: 'Üretim lojistiği ve tesis araştırmaları' },
      { name: 'Google Scholar', url: 'https://scholar.google.com/', focus: 'Küresel akademik araştırmalar' },
      { name: 'CORDIS', url: 'https://cordis.europa.eu/', focus: 'AB Ar-Ge konsorsiyumları, sonuç ve raporlama' },
      { name: 'NIST MEP Success Stories', url: 'https://www.nist.gov/mep/successstories', focus: 'ABD KOBİ saha iyileştirmeleri' },
      { name: 'Trillium Network', url: 'https://trilliummfg.ca/', focus: 'Kanada imalat sanayii firma profilleri' },
      { name: 'CanmetMINING', url: 'https://natural-resources.canada.ca/minerals-mining/mining-research-innovation-canmetmining', focus: 'Kanada maden teknolojisi ve elektrifikasyon' },
      { name: 'Canada grants database', url: 'https://search.open.canada.ca/grants/', focus: 'Ar-Ge destekleri ve proje hedefleri' },
      { name: 'GMG', url: 'https://gmggroup.org/', focus: 'Ortak maden teknolojisi rehberleri' },
    ],
  },
  {
    title: 'Fuarlar, konferanslar & endüstri kuruluşları',
    items: [
      { name: 'iVT Expo', url: 'https://ivtexpo.com/', focus: 'İş makinesi bileşenleri, hidrolik, elektrifikasyon ve kontrol' },
      { name: 'CONEXPO-CON/AGG', url: 'https://www.conexpoconagg.com/', focus: 'ABD ağır iş makinesi fuarı; IFPE programı' },
      { name: 'CIM CONNECT', url: 'https://cimconnect.ca/', focus: 'Kanada madencilik teknik oturumları ve OEM saha deneyimleri' },
      { name: 'PDAC', url: 'https://pdac.ca/convention-2027/', focus: 'Maden yatırımları ve yenilik gündemi' },
      { name: 'CIM MEMO', url: 'https://www.cim.org/featured-events/', focus: 'Bakım, mühendislik ve maden işletmesi' },
      { name: 'Bauma', url: 'https://bauma.de/', focus: 'Ağır makine, güç aktarımı ve elektrifikasyon' },
      { name: 'Hannover Messe', url: 'https://www.hannovermesse.de/', focus: 'Endüstriyel otomasyon, MES/ERP, robot ve dijital fabrika' },
      { name: 'Motek', url: 'https://www.motek-messe.de/', focus: 'Montaj ekipmanı, besleme ve esnek istasyonlar' },
      { name: 'FABTECH', url: 'https://www.fabtechexpo.com/', focus: 'Kaynak, sac ve imalat teknolojileri' },
      { name: 'MINExpo', url: 'https://www.minexpo.com/', focus: 'Madencilik makineleri ve teknoloji ortakları' },
      { name: 'Agritechnica', url: 'https://www.agritechnica.com/', focus: 'Mobil makine teknolojileri' },
      { name: 'EMO Hannover', url: 'https://emo-hannover.com/', focus: 'Talaşlı imalat' },
      { name: 'Schweissen & Schneiden', url: 'https://www.schweissen-schneiden.com/', focus: 'Kaynak ve birleştirme' },
      { name: 'Control', url: 'https://www.control-messe.de/', focus: 'Kalite kontrol ve ölçüm' },
      { name: 'VDMA', url: 'https://www.vdma.eu/en/construction-equipment', focus: 'Avrupa makine imalatı ve teknoloji' },
      { name: 'CECE', url: 'https://www.cece.eu/', focus: 'Avrupa iş makineleri ve regülasyonlar' },
    ],
  },
  {
    title: 'Telematik, ECU & bağlantılı makine',
    items: [
      { name: 'Proemion', url: 'https://www.proemion.com/en/', focus: 'Mobil makine telematiği, CAN verisi ve OEM bulut platformu' },
      { name: 'Proemion vaka çalışmaları', url: 'https://www.proemion.com/en/success-stories/case-studies.html', focus: 'OEM telematik kurulumları: BOMAG, Dieci, CIFA, Hydrema, Tesmec' },
      { name: 'AEMP', url: 'https://aemp.org/', focus: 'Filo yönetimi ve telematik veri standardı (ISO 15143-3)' },
      { name: 'ISO/TS 15143-3:2020', url: 'https://www.iso.org/standard/76394.html', focus: 'İş makinesi telematik veri değişimi; karma filo API\'si' },
      { name: 'AEM ISO 15143 standartları', url: 'https://www.aem.org/standards/iso15143', focus: 'Telematik ve iş sahası veri değişimi standartları (bölüm 3-4)' },
    ],
  },
  {
    title: 'Siber güvenlik: ECU & telematik mevzuatı',
    items: [
      { name: 'ISO/FDIS 24882', url: 'https://www.iso.org/standard/88353.html', focus: 'Tarım, hafriyat ve iş makineleri için ürün siber güvenliği (taslak)' },
      { name: 'AB Makine Tüzüğü (EU) 2023/1230', url: 'https://eur-lex.europa.eu/eli/reg/2023/1230/en', focus: 'Ek III 1.1.9: yazılım bütünlüğü, yetkisiz müdahale ve güvenli kontrol' },
      { name: 'AB Siber Dayanıklılık Yasası (CRA) 2024/2847', url: 'https://eur-lex.europa.eu/eli/reg/2024/2847/oj', focus: 'Dijital unsurlu ürünlerde güvenlik güncellemeleri ve SBOM' },
      { name: 'UNECE R155', url: 'https://unece.org/transport/documents/2021/03/standards/un-regulation-no-155-cyber-security-and-cyber-security', focus: 'Siber güvenlik yönetim sistemi (CSMS)' },
      { name: 'UNECE R156', url: 'https://unece.org/transport/documents/2021/03/standards/un-regulation-no-156-software-update-and-software-update', focus: 'Yazılım güncelleme yönetim sistemi (SUMS)' },
      { name: 'ISO/SAE 21434:2021', url: 'https://www.iso.org/standard/70918.html', focus: 'Araç siber güvenlik mühendisliği (TARA dahil)' },
      { name: 'ISO 24089:2023', url: 'https://www.iso.org/standard/77796.html', focus: 'Yazılım güncelleme mühendisliği' },
      { name: 'ISA/IEC 62443', url: 'https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards', focus: 'Endüstriyel kontrol ve OT sistemleri siber güvenliği' },
      { name: 'NIST SP 800-82r3', url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final', focus: 'Operasyonel teknoloji (OT) güvenlik rehberi' },
      { name: 'NIST CSF 2.0', url: 'https://www.nist.gov/cyberframework', focus: 'Siber güvenlik risk yönetimi çerçevesi' },
      { name: 'AEM Cybersecurity Rehberi', url: 'https://aem.org/guidance-documents', focus: 'İş makinelerinde makine verisi siber güvenliği rehberi' },
      { name: 'VDMA Cybersecurity', url: 'https://vdma.eu/en/cybersecurity', focus: 'Makine imalatı için CRA, IEC 62443 ve tedarik zinciri güvenliği' },
      { name: 'ENISA CAM Güvenliği', url: 'https://enisa.europa.eu/publications/recommendations-for-the-security-of-cam/', focus: 'Bağlantılı ve otomatik hareketlilikte siber güvenlik önerileri' },
    ],
  },
];
