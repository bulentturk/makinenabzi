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

## Kalan işler (sırayla)

1. **Firma rehberi sayfası** — Convex'te yalnız 3 örnek firma var; gerçek firma verisi eklenene kadar listede aşağıda.
2. **Android çevrimdışı okuma / service worker** — haber ve kaynakların çevrimdışı açılması.
3. **Kalıcı sektör sayfaları + haber detayı iyileştirmeleri** — sektör sayfalarının kalıcı adresleri ve haber detayında okunabilirlik.
4. **Kaynaklar filtresi** — kaynak dizininde grup/arama süzgeci.
5. **Küçük testler + Convex kullanım uyarısı** — kritik akışlar için hafif testler ve kullanım limiti uyarısı.
6. **Play Store AAB** — imzalı AAB üretimi ve Play Console adımları (kullanıcı işlemi).
7. **Eski Convex projesini silme** — `bulent-110` → `makinenabzi` → Delete project (kullanıcı işlemi, 7 gün geri alma).

## Notlar

- Site değişiklikleri yayın için commit + push ister (GitHub Pages).
- Convex değişiklikleri için `cd app && npx --no-install convex deploy` gerekir.
- Sır değerleri sohbete ve repoya yazılmaz.
