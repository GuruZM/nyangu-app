# Publishing Nyangu Auto

This app ships to both stores via EAS Build + EAS Submit.

## Identifiers

| Platform | ID | Set in |
|----------|----|----|
| iOS bundle ID | `com.guruzm.nyanguapp` | `app.json` → `ios.bundleIdentifier` |
| Android package | `com.guruzm.nyanguapp` | `app.json` → `android.package` |
| Expo slug | `nyangu-app` | `app.json` → `slug` |
| Scheme (deep links) | `nyangu` | `app.json` → `scheme` |

Bump `expo.version` for user-visible releases. Build numbers are auto-managed (`autoIncrement: true` on the production profile).

## Build profiles (`eas.json`)

- **development** — dev client, simulator-only on iOS, points at `http://localhost:8000/api/v1`. Use for local Hermes/debug work.
- **preview** — internal-distribution APK + iOS ad-hoc, points at staging API. Share via the Expo build link for QA.
- **production** — store-ready builds, points at production API.

Each profile pins its own `EXPO_PUBLIC_API_BASE_URL` so the binary always talks to the right backend.

## First-time setup

```bash
npm install -g eas-cli
eas login
eas build:configure          # only if eas.json was missing — it isn't
```

Then create the EAS project once and link it (writes `extra.eas.projectId` into `app.json`):

```bash
eas init
```

## Building

```bash
# Local dev client (one per machine, install once)
eas build --profile development --platform ios
eas build --profile development --platform android

# Internal testing build for both platforms
eas build --profile preview --platform all

# Store-ready release
eas build --profile production --platform all
```

## Submitting

### App Store (iOS)

1. Create the app in App Store Connect with bundle ID `com.guruzm.nyanguapp`.
2. Fill `eas.json` → `submit.production.ios` with your Apple ID, App Store Connect app ID (`ascAppId`), and Apple Team ID.
3. `eas submit --profile production --platform ios --latest`

Required assets for submission:

- App icon 1024×1024 (already in `assets/icon.png`).
- Screenshots: 6.7" iPhone (1290×2796), 6.5" iPhone (1242×2688), 12.9" iPad if `supportsTablet` stays true.
- Privacy policy URL (required — Nyangu collects email + auth tokens).
- App Privacy questionnaire: declare email, name, auth tokens, and any analytics.
- Age rating, support URL, marketing URL (optional).

### Play Store (Android)

1. Create the app in Google Play Console with package `com.guruzm.nyanguapp`.
2. Generate a service account JSON in Google Cloud → IAM → Service Accounts, grant it the *Release Manager* role in Play Console, drop the key at `play-service-account.json` (gitignored — see below).
3. `eas submit --profile production --platform android --latest`

The first Android submission must be uploaded manually via the Play Console (Google requires it). Set up internal testing first, then promote.

Required assets:

- Adaptive icon (already at `assets/adaptive-icon.png`).
- Feature graphic 1024×500.
- Phone screenshots: 2–8, min dimension 320 px, max 3840 px.
- Privacy policy URL.
- Data safety form: declare email + auth token collection, encryption in transit, deletable on request.
- Content rating questionnaire.

## Pre-flight checklist

- [ ] Production API URL set in `eas.json` (currently a placeholder — `https://api.nyangu.example/api/v1`).
- [ ] Privacy policy hosted and linked from both stores.
- [ ] Demo account credentials prepared for review teams. Backend ships seeded users at `*@nyangu.test` / `password` — see `database/seeders/DatabaseSeeder.php` in the backend repo; submit `buyer@nyangu.test` for review.
- [ ] `play-service-account.json` added to `.gitignore` (do this — it's a secret).
- [ ] `app.json` version bumped.
- [ ] All `EXPO_PUBLIC_*` env vars used by the binary are listed in each `eas.json` profile (env injected at build time, not runtime).
- [ ] Native rebuild after icon/splash changes: `npx expo prebuild --clean` then EAS build.

## Google sign-in

The "Continue with Google" button on the sign-in and register screens uses `expo-auth-session/providers/google`. With no client IDs set, the button runs an in-app mock flow that signs in as `demo@nyangu.com` (handy for local dev and store-review demos).

To enable real Google OAuth:

1. In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), create three OAuth 2.0 Client IDs in the same project:
   - **iOS** — bundle ID `com.guruzm.nyanguapp`
   - **Android** — package `com.guruzm.nyanguapp` + the SHA-1 from `eas credentials -p android`
   - **Web application** — used by `expo-auth-session` for the redirect URI

2. Set the three IDs in `.env` for local dev and in each `eas.json` profile's `env` block for builds:
   - `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
   - `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`
   - `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

3. Backend contract: the app POSTs to `/auth/google` with `{ id_token, access_token, device_name }`. Laravel should verify the `id_token` (via `google/apiclient` or Socialite's stateless driver), find-or-create the user, and return `{ token, user }` matching the existing `/auth/login` response shape.

The redirect URI is derived automatically from the `nyangu` scheme in `app.json` — no extra config needed. Real OAuth requires a dev client build (not Expo Go) because Expo Go's scheme differs from the production binary's.

## Local backend pairing

For dev builds against `localhost:8000`, you need to be running the Laravel app:

```bash
cd /Users/charles/Herd/nyanguauto
php artisan serve --host=0.0.0.0 --port=8000
php artisan migrate --seed   # first time only
```

`--host=0.0.0.0` is required for Android emulator (`10.0.2.2:8000`) and physical devices (LAN IP) to reach it. iOS Simulator works with default `127.0.0.1` too.
