# Quiz Mobile

React Native (CLI) app for the Quiz platform. It uses the same API as the web app.

- Plan and status: [docs/MOBILE_APP_PLAN.md](docs/MOBILE_APP_PLAN.md)

## Setup

- 64-bit Node 24 (`nvm use 24.15.0`; see `.nvmrc`). Check with `node -p process.arch`, it must print `x64`.
- JDK 17 and Android Studio with an emulator, or a phone with USB debugging.
  Gradle downloads the Android SDK platform, build tools and NDK it needs.
- Keep the project in a short path without spaces. Native builds on Windows fail on long paths.

```bash
npm install
npm start              # Metro, keep it running
npm run android        # in a second terminal: build, install and open the app
```

This uses the live API from `.env`. For a backend on this PC, copy `.env.local.example`
to `.env.local` and use `npm run android:local`. Settings are compiled into the app, so
changing them needs a new build.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```

## Release build

```bash
cd android
./gradlew app:assembleRelease   # APK to install on a phone: app/build/outputs/apk/release
./gradlew app:bundleRelease     # AAB for the Play Store: app/build/outputs/bundle/release
```

Without a release key these are signed with the debug key: fine for testing, refused by the
Play Store. To create the key once (keep the file and passwords safe, they cannot be replaced):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore android/release.jks -alias quizzes -keyalg RSA -keysize 2048 -validity 10000
```

Then create `android/keystore.properties` (git-ignored):

```properties
storeFile=release.jks
storePassword=...
keyAlias=quizzes
keyPassword=...
```

Raise `versionCode` in `android/app/build.gradle` for every upload.

## Folders

| Folder | What is in it |
|---|---|
| `src/api` | Axios client (token refresh, wake-up retries), session, endpoints, queries |
| `src/store` | Data kept on the phone: settings, unfinished quizzes, practice |
| `src/features` | Logic shared by screens: results, reminder, server status |
| `src/screens`, `src/components` | UI |
| `src/i18n` | English and Bangla texts |
| `src/theme` | Colours for light and dark |

## Regular jobs

| When | Do |
|---|---|
| The API contract changed | `npm run api:types` |
| New quiz covers in the web app | `npm run covers -- "<web app>/public/quiz-covers"` |
| New font file | add it to `src/assets/fonts`, then `npx react-native-asset` |
