# Technology

What the game is built with. A version here is what was read or tried on that date; the versions in use are in the `package.json` files.

| id | fact | status | source | read | recheck_by | kept by |
|---|---|---|---|---|---|---|
| K-TECH-01 | Capacitor 9 needs Node 24 or newer. | verified | [page](https://capacitorjs.com/docs/updating/9-0) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-02 | Capacitor 9 compiles for and targets API 37, runs from API 26 (Android 8), and shrinks release code with R8. | verified | [page](https://capacitorjs.com/docs/updating/9-0) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-03 | These versions built and ran together on a Pixel 9a: Capacitor core, android and cli 9.2.1, pixi.js 8.24.0, @capacitor-community/admob 9.1.2, vite 8.4.6, Gradle 9.8.2, Java 21, Android platform 37.0, build tools 37.0.0. | verified | [page](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial) | 2026-12-27 | 2027-02-14 | Claude |
| K-TECH-04 | The AdMob plugin asks for an open version range of io.github.webview-native-ui:engine. The trial pinned it with nativeUIEngineVersion=1.3.0 in gradle.properties. | verified | [page](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial) | 2026-12-27 | 2027-02-14 | Claude |
| K-TECH-05 | Maven Central answered 429 (too many requests) during the Android build. --max-workers=1 with pauses finished it. | second-hand | [page](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial) | 2026-12-27 | 2027-02-14 | Claude |
| K-TECH-06 | Purchases: @revenuecat/purchases-capacitor 15.5.1 declares Capacitor 8 or newer. | verified | [page](https://registry.npmjs.org/@revenuecat%2Fpurchases-capacitor) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-07 | Purchases, the alternative: @capgo/native-purchases 9.0.1 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capgo%2Fnative-purchases) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-08 | Files: @capacitor/filesystem 9.0.0 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capacitor%2Ffilesystem) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-09 | Crashes: @capacitor-firebase/crashlytics 9.0.0 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capacitor-firebase%2Fcrashlytics) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-10 | Statistics: @capacitor-firebase/analytics 9.0.0 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capacitor-firebase%2Fanalytics) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-11 | In-app review: @capacitor-community/in-app-review 9.0.0 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capacitor-community%2Fin-app-review) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-12 | Local notifications: @capacitor/local-notifications 9.0.1 declares Capacitor 9. | verified | [page](https://registry.npmjs.org/@capacitor%2Flocal-notifications) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-13 | break_eternity.js is maintained: 2.2.2 on 2026-11-13, MIT. | verified | [page](https://registry.npmjs.org/break_eternity.js) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-14 | @pixi/react 9.0.1 needs React 19 or newer and pixi.js 8.2.6 or newer. | verified | [page](https://registry.npmjs.org/@pixi%2Freact) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-15 | PixiJS draws with WebGL, WebGPU or Canvas, tried in that order. | verified | [page](https://registry.npmjs.org/pixi.js) | 2026-12-25 | 2027-02-14 | Claude |
| K-TECH-16 | typescript-eslint 8.77.0 accepts TypeScript below 6.1 only, so the project stays on TypeScript 6.0 until that changes. | verified | [page](https://registry.npmjs.org/typescript-eslint) | 2026-12-27 | 2027-02-14 | Claude |
| K-TECH-17 | Godot 4.8 (MIT) is the stable version, the way out if PixiJS proves too slow. | verified | [page](https://godotengine.org/download/archive/) | 2026-12-25 | 2027-09-20 | Claude |
| K-TECH-18 | Unity's terms allow automated runs, AI agents included, only under Build Server, which its Personal tier can't use. | verified | [page](https://unity.com/legal/editor-terms-of-service/software) | 2026-12-25 | 2027-09-20 | Claude |
| K-TECH-19 | With a Node older than 24, npm silently picked older Capacitor plugin versions during the phone test. | second-hand | [page](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial) | 2026-12-27 | 2027-02-14 | Claude |
| K-TECH-20 | Android's `SystemClock.elapsedRealtime` counts from start-up, deep sleep included, and is the basis for timing intervals; the wall clock can be set by the user or the phone network. | verified | [page](https://chromium.googlesource.com/android_tools/+/HEAD/sdk/sources/android-25/android/os/SystemClock.java) | 2026-12-28 | 2027-09-20 | Claude |
| K-TECH-21 | Android's `Settings.Global.BOOT_COUNT` (from API 24) tells whether the phone restarted. | verified | [page](https://developer.android.com/sdk/api_diff/24/changes/android.provider.Settings.Global) | 2026-12-28 | 2027-09-20 | Claude |
