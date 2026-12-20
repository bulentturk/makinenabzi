/**
 * Küresel Mühendislik ve Üretim Teknolojileri Takip Radarı — kaynak kütüphanesi.
 *
 * Kaynak: "İş makinesi üreticileri için küresel teknoloji takip radarı" (Rev B,
 * 2 Aralık 2026) raporundaki bağlantılar. `/kaynaklar/` sayfasında ayrı bir
 * bölüm olarak listelenir; haber taraması bu listeyi otomatik kullanmaz.
 */
export interface RadarItem {
  name: string;
  url: string;
  focus: string;
}

export interface RadarGroup {
  title: string;
  intro?: string;
  items: RadarItem[];
}

export const radarGroups: RadarGroup[] = [
  {
    title: 'Mobil iş makineleri & bileşen teknolojileri',
    items: [
      { name: 'OEM Off-Highway', url: 'https://www.oemoffhighway.com/', focus: 'İş makinesi tasarımı, üretim, hidrolik ve elektronik' },
      { name: 'iVT International', url: 'https://www.ivtinternational.com/', focus: 'Mobil makine teknolojileri ve bileşen mühendisliği' },
      { name: 'Power Progress', url: 'https://www.powerprogress.com/', focus: 'Dizel motor, güç aktarımı ve hibrit sistemler' },
      { name: 'SAE Mobilus', url: 'https://saemobilus.sae.org/', focus: 'Teknik makaleler ve mühendislik standartları' },
      { name: 'ATZ Offhighway', url: 'https://www.springerprofessional.de/', focus: 'Alman iş makinesi mühendisliği ve araç tasarımı' },
      { name: 'International Mining', url: 'https://im-mining.com/', focus: 'Madencilik makinesi teknolojileri' },
      { name: 'Mining Magazine', url: 'https://www.miningmagazine.com/', focus: 'Madencilik ekipmanları ve inovasyon' },
      { name: 'Aggregates Business', url: 'https://www.aggbusiness.com/', focus: 'Ağır makine üreticileri ve fabrika yatırımları' },
    ],
  },
  {
    title: 'Montaj ve imalat mühendisliği',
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
    title: 'Hidrolik mühendisliği',
    items: [
      { name: 'Power & Motion', url: 'https://www.powermotiontech.com/', focus: 'Hidrolik sistem tasarımı ve akışkan gücü' },
      { name: 'Fluid Power World', url: 'https://www.fluidpowerworld.com/', focus: 'Pompa, motor, valf ve elektrohidrolik' },
      { name: 'Mobile Hydraulic Tips', url: 'https://www.mobilehydraulictips.com/', focus: 'Mobil hidrolik uygulamaları' },
      { name: 'NFPA', url: 'https://www.nfpa.com/', focus: 'Akışkan gücü araştırmaları ve sektör' },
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
  },
  {
    title: 'Mekanik, rulman ve güç aktarma',
    items: [
      { name: 'SKF Evolution', url: 'https://evolution.skf.com/', focus: 'Rulman mühendisliği ve gerçek uygulamalar' },
      { name: 'Schaeffler Medias', url: 'https://medias.schaeffler.com/', focus: 'Rulman seçimi ve yataklama tasarımı' },
      { name: 'Power Transmission Engineering', url: 'https://www.powertransmission.com/', focus: 'Redüktör, rulman, kaplin ve güç aktarımı' },
      { name: 'Gear Technology', url: 'https://www.geartechnology.com/', focus: 'Dişli tasarımı ve imalatı' },
      { name: 'Machine Design', url: 'https://www.machinedesign.com/', focus: 'Makine mühendisliği ve tasarım' },
      { name: 'Engineering360', url: 'https://www.globalspec.com/', focus: 'Bileşenler ve teknik bilgiler' },
      { name: 'Trelleborg', url: 'https://www.trelleborg.com/', focus: 'Sızdırmazlık ve malzeme teknolojileri' },
      { name: 'STLE', url: 'https://www.stle.org/', focus: 'Yağlama, sürtünme, aşınma ve triboloji' },
    ],
  },
  {
    title: 'Elektrik, elektronik, otomasyon ve emniyet',
    items: [
      { name: 'CAN in Automation', url: 'https://www.can-cia.org/services/publications', focus: 'CAN, CANopen, J1939 ve CAN FD yayınları' },
      { name: 'Control Engineering', url: 'https://www.controleng.com/', focus: 'Kontrol sistemleri ve otomasyon' },
      { name: 'Automation World', url: 'https://www.automationworld.com/', focus: 'Endüstriyel otomasyon' },
      { name: 'EE Times Europe', url: 'https://www.eetimes.eu/', focus: 'Elektronik ve gömülü sistemler' },
      { name: 'EPEC', url: 'https://epec.fi/', focus: 'İş makinelerinde kontrol üniteleri ve uygulamalar' },
      { name: 'TTControl', url: 'https://www.ttcontrol.com/', focus: 'Mobil makine elektroniği ve fonksiyonel güvenlik' },
      { name: 'ifm', url: 'https://www.ifm.com/', focus: 'Mobil kontrol sistemleri, sensörler ve IO-Link' },
      { name: 'CODESYS', url: 'https://www.codesys.com/', focus: 'PLC ve mobil makine yazılımları' },
      { name: 'DieselNet', url: 'https://dieselnet.com/', focus: 'Motor teknolojileri ve emisyon sistemleri' },
      { name: 'Pilz', url: 'https://www.pilz.com/', focus: 'Makine emniyeti ve fonksiyonel güvenlik' },
      { name: 'EMESRT', url: 'https://emesrt.org/', focus: 'Maden makinesi tasarım riskleri ve araç etkileşimi' },
      { name: 'ISO 19296:2018', url: 'https://www.iso.org/standard/64455.html', focus: 'Yeraltı mobil makine emniyeti' },
      { name: 'ISO 19014-1:2026', url: 'https://www.iso.org/standard/87988.html', focus: 'Güvenlikle ilgili kontrol performansı gereksinimleri' },
      { name: 'ISO TC 127/SC 2', url: 'https://www.iso.org/committee/52180/x/catalogue/', focus: 'ISO 19014 ve ISO 17757 güncel parçaları' },
      { name: 'AB Makine Regülasyonu 2023/1230', url: 'https://eur-lex.europa.eu/eli/reg/2023/1230/en', focus: 'Yazılım/veri bütünlüğü ve uygunluk incelemesi' },
    ],
  },
  {
    title: 'Dijital fabrika ve mühendislik yönetimi',
    items: [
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
    title: 'OEM ve üretici takip listesi',
    intro: 'Doğrudan ürün yakınlığı olan ya da üretim yöntemi öğrenilebilecek üreticiler.',
    items: [
      { name: 'Normet', url: 'https://www.normet.com/', focus: 'Yeraltı servis araçları; ERP, montaj ve SmartDrive' },
      { name: 'Epiroc', url: 'https://www.epiroc.com/', focus: 'Yeraltı ve sondaj; batarya, test ve üretim mühendisliği' },
      { name: 'Sandvik', url: 'https://www.mining.sandvik/en/news-and-media/', focus: 'Tampere yatırımları, batarya değişimi ve otomasyon' },
      { name: 'MacLean', url: 'https://macleanengineering.com/', focus: 'Tekil üretim, ön montaj ve EV Series' },
      { name: 'Getman', url: 'https://getman.com/about/', focus: 'Yeraltı destek ve servis araçları' },
      { name: 'Paus', url: 'https://www.paus.de/', focus: 'Yeraltı taşıma ve özel makineler' },
      { name: 'Hencon', url: 'https://www.hencon.com/', focus: 'Özel mobil ağır araç ve elektrifikasyon' },
      { name: 'Kovatera', url: 'https://kovatera.com/', focus: 'Yeraltı utility araçları, VCU ve telemetri' },
      { name: 'Jama', url: 'https://www.jama.se/', focus: 'Yeraltı yardımcı makineler ve güvenlik' },
      { name: 'GHH', url: 'https://www.ghhmm.com/', focus: 'Yeraltı yükleyici ve kamyon platformları' },
      { name: 'Ponsse', url: 'https://www.ponsse.com/company/about-ponsse/factory', focus: 'Orman makinesi, varyantlı üretim ve MES' },
      { name: 'Wirtgen', url: 'https://www.wirtgen-group.com/en-us/company/wirtgen/production-site/', focus: 'Sabit konumlu/çevrimli montaj ve modüler üretim' },
      { name: 'Liebherr', url: 'https://www.liebherr.com/', focus: 'Hidrostatik makine, dijital fabrika ve ağır imalat' },
      { name: 'Manitou', url: 'https://www.manitou-group.com/en/group/international/', focus: 'Ürün aileleri, fabrika organizasyonu ve montaj' },
      { name: 'Powerscreen', url: 'https://www.powerscreen.com/', focus: 'Kırıcı ve elek üretim hattı, robotik kaynak' },
      { name: 'Vermeer', url: 'https://www.vermeer.com/', focus: 'Lean, kit besleme ve standardizasyon' },
      { name: 'Caterpillar', url: 'https://www.cat.com/', focus: 'Yeraltı, enerji, üretim sistemi ve kalite' },
      { name: 'Konecranes', url: 'https://www.konecranes.com/', focus: 'Vinçlerde konfigürasyon, PLM ve servis' },
      { name: 'Konecranes Zero4', url: 'https://zero4.konecranes.com/ecosystem', focus: 'Akıllı üretim, fabrika lojistiği ve dijital ikiz' },
      { name: 'Huddig', url: 'https://www.huddig.com/', focus: 'Özel iş makineleri ve hibrit güç' },
      { name: 'Junttan', url: 'https://junttan.com/', focus: 'Düşük adetli ağır kazık makineleri ve elektrifikasyon' },
      { name: 'Berco', url: 'https://www.berco.com/group/process-production/', focus: 'Dövme, ısıl işlem, palet sistemleri ve robotik imalat' },
    ],
  },
  {
    title: 'Bataryalı ve hidrojenli makineler',
    items: [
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
  },
  {
    title: 'Finlandiya ekosistemi, akademik arşivler ve araştırma',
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
    title: 'Fuarlar, konferanslar ve endüstri kuruluşları',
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
];
