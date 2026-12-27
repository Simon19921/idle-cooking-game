# Decisions

Newest first. The plan's five choices are in [section 13 of the plan](PLAN.md#13-your-decisions); the architecture's are in [its section 17](ARCHITECTURE.md#17-decisions).

## 2026-12-27 · The engine stays PixiJS + Capacitor (A-10 confirmed)
The phone test (WO-04) passed on the owner's Google Pixel 9a (Android 17, WebView 159, 60 Hz):

| Check | Needed | Measured |
|---|---|---|
| Start, middle of three | under 3 s | 0.41 s (0.62, 0.35, 0.41) |
| 60 pictures, page / Android | 50 a second | 60.0 / 59.9, no late image |
| List of 1,000 rows, page / Android | 50 a second | 60.0 / 58.7, no late image |
| 300 pictures (extra) | none | 60.0 / 59.7 |
| Google's test ad | reward arrives | yes |

**No cheap phone was tested: the owner's choice.** They asked to assume the speed is good enough there from these results. So a slow phone remains a risk, not a measured fact. It is looked at again when testers with other phones join (version 0.1), before most of the content is built.

**Not done yet:** the test purchase (needs the Play account).

**Seen on the screenshot, for the real app:** the picture stopped short of the bottom of the screen, and the status bar icons were white on a light background.
