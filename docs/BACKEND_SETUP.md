# Makine Nabzı — Backend Kurulumu (Convex)

Mevcut PWA zaten Convex kullanıyor. Bu adım ilan + firma rehberi + dergi + native push tablolarını ekler.

## Yeni tablolar
- `companies` — firma rehberi (pending → approved akışı, `companies:list/getById/submit/approve`)
- `listings` — ilanlar (pending → approved, `listings:list/myListings/create/moderate/remove`)
- `magazines` — dergi sayıları / offline paket (`magazines:list/getById/createIssue`)
- `pushTokens` — Android FCM tokenları (`push:saveToken/myTokens/removeToken`)
- Mevcut: `articles`, `bookmarks`, `fairs`, `sources`, `notifications`, `notificationPrefs`, `siteSync`, `users`

## Kurulum (Node olan makinede, `app/` içinde)
```bash
npm install
npx convex dev        # ilk çalışta proje açar, _generated üretir
# yeni tablolar boş gelir; 15 dk cron otomatik doldurur:
# fairs + sources + companies (örnek 3 firma)
npx convex run fairs:reseed
npx convex run sources:reseed
```

## Gerekli env (Convex dashboard)
- `SITE_URL` — örn `https://app.makinenabzi.com`
- `JWKS`, `JWT_PRIVATE_KEY` — Convex Auth
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` — Google ile giriş (aşağıdaki kurulum)
- `RESEND_API_KEY`, `AUTH_EMAIL_FROM` — e-posta OTP (Google açılınca zorunlu değil)
- `FCM_SERVICE_ACCOUNT` — Android push için Firebase servis hesabı JSON'u (tek satır, aşağıya bakın)
- `NEWS_FEED_JSON_URL` — sadece geçici test, üretimde boş

## Vercel (app yayını)
- Root Directory: `app`
- Build: `npx convex deploy --cmd-url-env-var-name VITE_CONVEX_URL --cmd 'npm run build'`
- `VITE_CONVEX_URL` + `CONVEX_DEPLOY_KEY` tanımlı olmalı

## GitHub Pages (site yayını)
- `.github/workflows/deploy.yml` her `main` push'unda ve günde bir kez çalışır.
- Depo secret'ı `VITE_CONVEX_URL` **üretim** dağıtımının adresi olmalı
  (`https://good-ptarmigan-779.convex.cloud`); aynı değer ilan senkronuna ve
  `PUBLIC_CONVEX_URL` olarak site derlemesine verilir.
- Secret tanımlı değilse derleme yine üretim adresine düşer
  (`src/lib/convex-url.ts`); yerel `npm run build` değil, `astro dev`
  geliştirme dağıtımını kullanır.
- Yayından sonra `smoke` işi `scripts/smoke-test.mjs` ile `/hesap/`,
  `/hesabim/` ve üretim Convex sorgusunu doğrular. Aynı kontrol elle:
  `npm run smoke` (`SMOKE_BASE_URL`, `EXPECTED_CONVEX_URL` ile ezilebilir).

## Editör rolü
İlk **e-postası doğrulanmış** hesap otomatik olarak editör (`role: "admin"`) olur
(`app/src/convex/lib/founder.ts`, Convex Auth `afterUserCreatedOrUpdated`).
Misafir hesaplar ve e-posta kodu henüz doğrulanmamış kayıtlar atlanır; sistemde
bir editör varsa sonraki hesaplar normal üye kalır. Ek editör atamak için Convex
dashboard'da `users.role = "admin"` yapın.

`users.role = "admin"` olan kullanıcı:
- `news:pushStory` ile son dakika bildirimi atar
- `listings:moderate` + `companies:approve` ile ilan/firma onaylar
- `magazines:createIssue` ile dergi sayısı açar

## Android push (FCM)
Sürüm 1.2'de kurulu ve çalışıyor. Uygulama tamamen kapalıyken de bildirim gelir.

**Kod tarafı**
- `android/app/google-services.json` — Firebase Android uygulaması
  (`com.makinenabzi.app`). Git'e girmez.
- `android/app/build.gradle` — dosya varsa `com.google.gms.google-services`
  eklentisi uygulanır. `@capacitor/push-notifications` eklentisi kayıtlı.
- `src/hooks/use-native-push.ts` — izin ister, FCM tokenını `push:saveToken`
  ile hesaba yazar, bildirime dokunulunca veriyi (`tab`, `articleId`) iletir.
- `src/pages/Dashboard.tsx` — hook'u çağırır, `data.tab` / `data.articleId`
  ile ilgili sekmeyi veya haberi açar; çıkışta `push:removeToken` çağırır.
- `src/convex/push.ts` — `sendToUsers` (FCM HTTP v1), `tokensForUsers`,
  `removeTokens`. `FCM_SERVICE_ACCOUNT` tanımlı değilse gönderim sessizce
  atlanır ve `{configured:false}` döner. Geçersiz token (404 / UNREGISTERED)
  `pushTokens` tablosundan silinir.
- `news:notifyFollowers`, `news:pushStory` ve `fairs` hatırlatması
  `internal.push.sendToUsers` çağırır. Sessiz saatlerde telefon push'u
gönderilmez; bildirim kutusuna yine yazılır.

**Kurulum (bir kez)**
1. Firebase'de proje aç, Android uygulaması ekle (`com.makinenabzi.app`),
   `google-services.json` dosyasını `android/app/` içine koy.
2. Google Cloud'da `fcm.googleapis.com` ve `iam.googleapis.com` API'lerini aç.
3. Servis hesabı oluştur ve en dar rolü ver:
   `roles/firebasecloudmessaging.admin`. Özel anahtar (JSON) üret.
   Kurulu projede hesap: `fcm-sender@makine-nabzi-app.iam.gserviceaccount.com`.
4. JSON'un tamamını tek satır olarak Convex üretim dağıtımına yaz:
   ```bash
   cd app
   npx convex env set --prod FCM_SERVICE_ACCOUNT "$(cat fcm-service-account.json)"
   ```
5. Web derle, Android'i eşitle, APK'yı derle ve cihaza kur:
   ```bash
   cd app
   VITE_CONVEX_URL=https://good-ptarmigan-779.convex.cloud \
   VITE_CONVEX_SITE_URL=https://good-ptarmigan-779.convex.site npm run build
   npx cap sync android
   cd android && ./gradlew assembleDebug --no-daemon
   ```
   APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

**Doğrulama**
- Uygulamada bildirim iznini ver. Convex'de token satırı oluşmalı:
  `npx convex data pushTokens --prod`
- Test gönderimi:
  ```bash
  npx convex run --prod push:sendToUsers \
    '{"userIds":["<userId>"],"title":"Test","body":"Test","data":{"tab":"bildirimler"}}'
  ```
  Sonuç `configured: true`, `sent: 1` olmalı.
- Kapalıyken test: `adb shell am force-stop com.makinenabzi.app` ardından
  yukarıdaki komutu çalıştır.

**Notlar**
- `google-services.json` ve servis hesabı anahtarı git'e eklenmez.
- Yayın (release) APK'sında aynı `google-services.json` dosyası gerekir.

## Google ile giriş (önerilen yol)

Kod tarafı hazır: `src/convex/auth.ts` içinde `Google` sağlayıcısı kayıtlı,
giriş ekranında "Google ile devam et" düğmesi var. Eksik olan tek şey OAuth
istemcisi.

1. [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
   üzerinde **OAuth client ID → Web application** oluştur.
2. **Authorized JavaScript origins** alanına ekle:
   - `https://app.makinenabzi.com`
   - `http://localhost:5175` (yerel geliştirme)
3. **Authorized redirect URIs** alanına Convex dağıtımının callback adresini ekle:
   - Geliştirme: `https://flexible-ibex-197.eu-west-1.convex.site/api/auth/callback/google`
   - Üretim: `https://<üretim-dağıtımı>.convex.site/api/auth/callback/google`
     (`npx convex env get CONVEX_SITE_URL` ile kesin adresi görürsün)
4. Client ID / secret değerlerini Convex'e yaz:
   ```bash
   cd app
   npx convex env set AUTH_GOOGLE_ID <client-id>
   npx convex env set AUTH_GOOGLE_SECRET <client-secret>
   ```
   Üretim dağıtımı için `npx convex env set --prod ...` kullan.
5. OAuth consent screen'i "External" + test kullanıcısı ekleyerek yayına almadan
   deneyebilirsin; yalnızca eklediğin hesaplar giriş yapabilir.

Doğrulama: giriş ekranında düğmeye basıldığında Google'a `client_id` ile
yönlendirme yapılmalı. Anahtarlar yoksa Google "invalid_client" hatası döner —
bu, sağlayıcının bağlı olduğunu ama istemcinin tanımlanmadığını gösterir.
