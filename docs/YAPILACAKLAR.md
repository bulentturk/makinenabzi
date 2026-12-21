# Makine Nabzı — Yapılacaklar

Son güncelleme: 21 Aralık 2026

## Tamamlananlar (özet)

- Bildirim kutusu, haftalık özet e-postası, kaynak takibi, haber arama ve etiket süzgeci.
- Fuar hatırlatması, fuar takvimine “Takvime ekle” (.ics) ve “Google Takvim”; Android'de Samsung Takvim'e ekleme.
- Okur katkı formu ve editör onay kuyruğu (ilan + katkı).
- Android FCM push, kişisel RSS bağlantısı, otomatik takip push'u.
- İlan panosu: gerçek görüntülenme sayacı (app + site), favorilere ekleme, favori sayısı, Favoriler ekranı (app + site).
- İlan onay bildirimi: bildirim kutusu kaydı, FCM push, e-posta (Resend).
- Sektör Nabzı sayfası (`/sektor-nabzi/`): son 30 gün etiket bulutu, sektör/kaynak dağılımı, öne çıkan haberler.
- Kaydedilenleri klasörleme ve not (app + site).
- APK, ilk 4 iş sonrası yeniden derlenip tablete kuruldu.
- Firma rehberi sayfası (`/firmalar/`): Convex'teki onaylı firmalar otomatik listelenir; örnek/seed firmalar gizlenir; boş durum ve filtre/arama var.
- Android çevrimdışı okuma: haber akışı, haber detayı, kaydedilenler ve kayıtlı haber kimlikleri cihazda saklanır; çevrimdışı uyarı bandı eklendi.
- Kalıcı sektör sayfaları: `/sektorler/` ve 8 sektör için ayrı sayfa (haberler, etiketler, fuarlar, istatistikler).
- Haber detayı iyileştirmeleri: okuma ilerleme çubuğu, bağlantı kopyala / WhatsApp / X paylaşımı, etiket bağlantıları, önceki-sonraki haber.
- Kaynaklar filtresi: arama, grup çipleri, sonuç sayacı ve temizleme.
- Küçük testler: Sektör Nabzı hesaplama ve içerik verisi testleri eklendi; Windows yol hatası düzeltildi (15 test geçiyor).
- Convex kullanım uyarısı: `docs/CONVEX_KULLANIM.md` yazıldı; uyarı deploy çıktısında görünüyor.

## Kalan işler (sırayla)

1. **Play Store AAB** — imzalı AAB üretimi ve Play Console adımları (keystore + Play Console kullanıcı işlemi).
2. **Eski Convex projesini silme** — `bulent-110` → `makinenabzi` → Delete project (kullanıcı işlemi, 7 gün geri alma).
3. **Convex kullanım limiti** — Free plan uyarısı için kullanımı azaltma veya plan yükseltme (kullanıcı işlemi; `docs/CONVEX_KULLANIM.md`).
4. **Firma rehberi verisi** — gerçek, onaylı firma kayıtları eklendikçe `/firmalar/` otomatik dolar; site günlük derlemede güncellenir.
5. **Tablet kontrolü** — yeni APK'da çevrimdışı okuma, favoriler ve kayıt klasör/not ekranlarını cihazda denemek.

## Notlar

- Site değişiklikleri yayın için commit + push ister (GitHub Pages).
- Convex değişiklikleri için `cd app && npx --no-install convex deploy` gerekir.
- Sır değerleri sohbete ve repoya yazılmaz.
