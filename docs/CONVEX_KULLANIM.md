# Convex kullanım uyarısı

Son güncelleme: 21 Aralık 2026

## Durum

`makinenabziapp` projesinde prod dağıtımı `good-ptarmigan-779` kullanılıyor.
Convex CLI, deploy sırasında şu uyarıyı verdi:

> Your projects are above the Free plan limits.
> Decrease your usage or upgrade to avoid service interruption.

Bu, ödeme sayfasının uyarısıdır; kullanım Free plan sınırının üzerinde. Uzun süre devam ederse Convex fonksiyon çağrıları hata döndürebilir.

## Ne yapılmalı

1. Convex panelinde kullanımı izle: https://dashboard.convex.dev/t/bulent-110 (Usage sayfası).
2. Hangi projenin kullanımı artırıyor bak:
   - Kullanılmayan eski `makinenabzi` projesini sil (panel → `makinenabzi` → Delete project; 7 gün geri alma var).
   - Geliştirme dağıtımı `flexible-ibex-197` üzerinde çalışan test/ajan işlerini durdur.
   - Gerekirse Free plan yerine uygun plana geç veya deployment usage limit ayarla.
3. Deploy çıktısında bu uyarı tekrar görünürse kullanım hâlâ sınırın üzerindedir.

## Kontrol komutu

```bash
cd app
CONVEX_DEPLOYMENT=good-ptarmigan-779 npx --no-install convex deploy --typecheck disable
# Çıktıda "Your projects are above the Free plan limits" satırı var mı diye bak.
```

Sır değerleri (token, anahtar) sohbete ve repoya yazılmaz.
