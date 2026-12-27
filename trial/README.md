# Phone speed trial (throwaway)

Answers one question (WO-04): is PixiJS inside Capacitor fast enough on the owner's phone and a cheap one, or do we use Godot? **Never merge this folder into `main`.**

| Check | Passes when | How it is measured |
|---|---|---|
| Start | The middle of the last 3 to 5 full starts is under 3 s | From Android starting the process to the first finished picture |
| 60 pictures | At least 50 images a second over 30 s | The lower of the page's count and Android's own count of drawn frames |
| List of 1,000 rows | At least 50 images a second over 10 s | Same, moving by itself. By finger: late images only, for information |
| Ad | The reward arrives | Google's public test ad, no account |

300 pictures is extra information, with no pass mark. A run is void when the app was left; battery saver, charging and heat show a warning. The test purchase is **not** in this app yet: it needs the Play account.

## Build
Node 24, Java 21 and the Android SDK (platform 37).
```
npm ci && npm test && npx vite build && npx cap sync android
cd android && ./gradlew assembleRelease
```
The app is signed with the building machine's debug key: uninstall an older build before installing one built elsewhere.

`?quick` after the address runs the whole test in about 6 seconds in a browser, to check the screens; those numbers don't count.
