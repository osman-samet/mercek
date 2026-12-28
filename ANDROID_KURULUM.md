# TANIVO AI — Android APK Kurulum ve Derleme Adımları

TANIVO AI, **Capacitor** kullanılarak Android APK olarak derlenmeye hazır hale getirilmiştir. Güvenlik gereği yapay zekâ API anahtarı APK dosyasının içine **asla** yazılmaz; görüntü analizi `server.ts` üzerindeki sunucu uç noktasından (`/api/analyze`) gerçekleştirilir.

## 1. Sunucuyu Yayınla (API Anahtarı Burada Kalır)

1. Projeyi kendi sunucunuzda veya bulut hizmetinizde (`Cloud Run`, `Render`, `Railway`, vb.) çalıştırın.
2. Sunucu ortam değişkenine `GEMINI_API_KEY` değerini ekleyin.
3. Sunucunun genel adresini not edin (örnek: `https://tanivo-sunucunuz.example.com`).

## 2. Android Projesini Oluştur

Bilgisayarınızda **Node.js (18+)** ve **Android Studio** kurulu olmalıdır. Proje klasöründe sırasıyla çalıştırın:

```bash
npm install
VITE_API_BASE_URL="https://tanivo-sunucunuz.example.com" npm run build
npx cap add android
npx cap sync android
```

## 3. Kamera ve Galeri İzinlerini Kontrol Et

`android/app/src/main/AndroidManifest.xml` dosyasında `<manifest>` etiketi altında şu izinlerin bulunduğundan emin olun:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
```

## 4. APK Oluştur

Android Studio ile projeyi açın:

```bash
npx cap open android
```

Android Studio açıldıktan sonra üst menüden:
- **Test APK:** `Build > Build Bundle(s) / APK(s) > Build APK(s)`
- **Yayın APK (Play Store / Dağıtım):** `Build > Generate Signed Bundle / APK...`

Derlenen APK dosyası `android/app/build/outputs/apk/debug/app-debug.apk` konumunda oluşturulur.

## Güncelleme Sonrası Eşitleme

Web arayüzünde bir değişiklik yaptıktan sonra Android projesini güncellemek için:

```bash
VITE_API_BASE_URL="https://tanivo-sunucunuz.example.com" npm run cap:sync
```
