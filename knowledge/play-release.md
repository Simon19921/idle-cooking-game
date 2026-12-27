# Google Play: testing, releases, technical rules

What a build needs, and how tests and releases work. Read again before 0.8, 1.0 and 2.0.

| id | fact | status | source | read | recheck_by | kept by |
|---|---|---|---|---|---|---|
| K-REL-01 | A personal account created after 2023-11-13 needs at least 12 testers opted in for 14 days in a row before production. | verified | [page](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-02 | The review for production access usually takes 7 days or less. | verified | [page](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-03 | Open testing is only available after production access. | verified | [page](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-04 | An internal test has up to 100 testers, and its builds normally arrive within seconds. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-05 | Closed test: up to 50 lists for each track, 2,000 testers in a list, 200 lists for each account. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-06 | An open test with a limit must allow at least 1,000 testers. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-07 | A review can take up to 7 days, longer in exceptional cases. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9859751?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-08 | A staged rollout works for updates only, not for the first release. | verified | [page](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-09 | Halting a rollout leaves the version on the phones that already have it. | verified | [page](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-10 | The first release on a track can't be halted. | verified | [page](https://support.google.com/googleplay/android-developer/answer/16285429?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-11 | Managed publishing can't be used for the first release. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9859654?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-12 | Pre-registration runs up to 90 days in each country. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9859047?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-13 | A pre-registration reward must be an active one-time product, and can't be edited or deleted afterwards. | verified | [page](https://support.google.com/googleplay/android-developer/answer/9859047?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-14 | New apps and updates must target Android 16 (API 36) or higher. | verified | [page](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-15 | From 2027-02-01, an update that doesn't support 16 KB memory pages can't be released. | verified | [page](https://developer.android.com/guide/practices/page-sizes) | 2026-12-25 | 2027-01-31 | Claude |
| K-REL-16 | Play Billing 8 is accepted until 2027-08-31 and version 9 until 2028-08-31, each with a possible extension to November 1. | verified | [page](https://developer.android.com/google/play/billing/deprecation-faq) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-17 | Bad behaviour starts at 1.09% of users seeing a crash and 0.47% seeing a freeze, or 8% on one phone model. | verified | [page](https://developer.android.com/topic/performance/vitals) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-18 | Memory use can lower visibility in the store from 2027-02-15. | verified | [page](https://developer.android.com/topic/performance/vitals) | 2026-12-25 | 2027-02-14 | Claude |
| K-REL-19 | Memory limits for a game in use (daily P90, with swap): 2.25 GB on a 4 GB phone, 2.75 GB on 6 GB, 3.50 GB on 8 GB. Bitmaps: 200 MB in the background or cached. | verified | [page](https://developer.android.com/topic/performance/vitals) | 2026-12-25 | 2027-02-14 | Claude |
| K-REL-20 | An app can't update itself, or download executable code, outside Google Play. | verified | [page](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
| K-REL-21 | JavaScript in a webview is excepted from the rule on downloaded code, but must not allow a policy violation. | verified | [page](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 2026-12-25 | 2027-03-28 | Claude |
