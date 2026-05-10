# Nyangu App

Expo + TypeScript starter for **Resonant Technologies**, wired with **NativeWind v4** and **Moti** (powered by `react-native-reanimated`).

## Stack

| Concern        | Library                                        |
| -------------- | ---------------------------------------------- |
| Framework      | Expo SDK 54 (`expo`)                           |
| Language       | TypeScript                                     |
| Styling        | NativeWind v4 + Tailwind CSS v3.4              |
| Animation      | Moti + react-native-reanimated v4              |
| Safe area      | react-native-safe-area-context                 |

## First-time setup

```bash
cd "Nyangu App"
npm install
```

## Run

```bash
npm run ios       # iOS simulator (macOS)
npm run android   # Android emulator / device
npm run web       # Web (Metro)
npm start         # Expo dev menu — pick a target
```

## Type-check

```bash
npm run typecheck
```

## What's wired up

- `tailwind.config.js` — uses `nativewind/preset`, includes a `nyangu` brand color ramp.
- `global.css` — Tailwind directives, imported once at the top of `App.tsx`.
- `babel.config.js` — `babel-preset-expo` with `jsxImportSource: "nativewind"`, `nativewind/babel`, and `react-native-reanimated/plugin` (must remain last).
- `metro.config.js` — wraps the Expo Metro config with `withNativeWind({ input: "./global.css" })`.
- `nativewind-env.d.ts` — TypeScript types for the `className` prop.
- `App.tsx` — sample screen using `MotiView` (entry, spring, and tap-driven animations) styled with NativeWind.

## Project structure

```
Nyangu App/
├── App.tsx
├── app.json
├── babel.config.js
├── global.css
├── index.ts
├── metro.config.js
├── nativewind-env.d.ts
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## Adding screens

Drop new components under `src/` — `tailwind.config.js` already scans `./src/**/*.{js,jsx,ts,tsx}`. When you're ready for navigation, add `expo-router` (file-based) or `@react-navigation/native` (stack/tab).

## Notes

- After running `npm install`, do **not** also run `npx expo install` for these packages — the versions in `package.json` are already pinned to ones compatible with Expo SDK 54.
- If you bump Expo SDK later, run `npx expo install --check` to verify NativeWind / Reanimated are still on compatible versions.
