# Tidebound Android APK (Trusted Web Activity)

This folder builds a lightweight **auto-updating Android APK** (Trusted Web Activity / TWA) for Tidebound.

- **Always up to date:** The app loads `https://tidebound.prikichi.workers.dev/` inside Android's fullscreen Trusted Web Activity shell (with an automatic WebView fallback), so every push to `main` updates the game without needing to reinstall the APK.
- **Fullscreen (no URL bar):** Chrome verifies `https://tidebound.prikichi.workers.dev/.well-known/assetlinks.json` against the APK's signing certificate SHA-256 fingerprint.

## Building locally

Requires Java 17+ and Android SDK (`ANDROID_HOME` set, platform 35):

```sh
cd android
gradle assembleRelease
```

To sign with your own keystore:

```sh
ANDROID_KEYSTORE_PATH=/path/to/your.jks \
ANDROID_KEYSTORE_PASSWORD=yourpass \
ANDROID_KEY_ALIAS=tidebound \
gradle assembleRelease
```

To build for a custom domain:

```sh
gradle assembleRelease -PAPP_HOST=your-domain.example
```

## Updating `assetlinks.json` for a new signing key

If you create your own signing keystore (for example for Google Play), get its SHA-256 fingerprint:

```sh
keytool -list -v -keystore your.jks -alias tidebound | grep SHA256
```

Add that SHA-256 string to `tools/assetlinks.json`, run `sh build-site.sh`, and push `public/` to `main`.
