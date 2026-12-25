# 13. Google and Quebec rules, checked on the official pages

Read 2026-12-25. Verdicts: **confirmed**, **wrong**, **changed** (newer or materially incomplete), **not found** (the page read does not say it). Quotes are copied from the page. Lines marked [G] are my inference. Not legal advice.

## What changes the plan

1. **Your phone number and home address will very likely be public, not only the address.** A personal account that monetizes shows its full address. Ad-sponsored apps and in-app purchases are listed as signs of being a "trader", and a trader with a personal account shows phone and address: in the EEA and UK where required now, **everywhere from 2027-03-01**. A free game with rewarded ads is not exempt in any wording found. [G]
2. **New deadline: trader status declaration by 2027-02-01** (new accounts: at sign-up).
3. **AI-made store pictures and videos have a declaration.** Declared assets are labelled "AI" on the store. No earlier file mentions it.
4. **Canada keeps the old fee until 2027-09-30**, and its 15% tier is one you enroll in. US, UK, EEA: 10% + 5% billing since 2026-06-30 on the first US$1M.
5. **The 5-second close rule is not a conflict.** It sits in the Families rules (children, or unknown age in a mixed-audience app). A 13+ game is outside it, but Google says 13-15 may count as children in some places, and store art that looks young can get the listing rejected.
6. **New vitals from 2027-02-15: memory and bitmap memory** can lower store visibility. Measure memory in the engine spike (WebView).
7. **AdMob random rewards** are allowed if the chance and the possible rewards are disclosed; rewards must stay in the game and be non-transferable (matters for guild gifting [G]).
8. **A pre-registration reward must be a one-time in-app product** delivered through Play Billing.
9. **Age signals data may be used only for legal compliance**, never for ads or analytics. Mandatory age data: Brazil and California from January 2027 (Texas already).
10. **Guild chat does not put a game under the Child Safety Standards policy** (Social, Dating, anonymous or random chat only). The general user-content rules still apply.

## 1. Account, testing, public identity

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| US$25 one-time fee (08, 10) | "There is a US$25 one-time registration fee." | [link](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | 12-25 | confirmed |
| Minimum age 18 (new) | "You must be at least 18 years of age to sign up for a Play Console account." | [link](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | 12-25 | confirmed |
| New personal accounts also verify a real Android device (new) | "personal account owners must verify access to an Android device using the Play Console mobile app before publishing apps" | [link](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | 12-25 | changed: missing from earlier files |
| Personal accounts can monetize (10) | "With a personal account, you can earn money on Google Play" | [link](https://support.google.com/googleplay/android-developer/answer/13634885?hl=en) | 12-25 | confirmed |
| Organization needs D-U-N-S, up to 30 days (10) | "This process can take up to 30 days." | [link](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) | 12-25 | confirmed |
| Organization shows address, D-U-N-S, email, phone (10) | "Google displays your legal name, D-U-N-S number, legal address, developer email address, and developer phone number on Google Play." | [link](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) | 12-25 | confirmed |
| Personal to organization only, not back (10) | "You can't change the account type from an organization to an individual account." | [link](https://support.google.com/googleplay/android-developer/answer/16260648?hl=en) | 12-25 | confirmed |
| 12 testers, 14 days in a row (07, 09, 10) | "minimum of 12 testers who have been opted in continuously for at least 14 days" | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | confirmed |
| Applies to personal accounts created after 2023-11-13 (10) | "personal developer accounts created after November 13, 2023" | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | confirmed |
| Production access review about 7 days (07, 10) | "Review usually takes seven days or less, but can occasionally take longer." | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | confirmed |
| Reduced from 20 to 12 testers in December 2024 (10) | (nothing on the page read) | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | not found |
| Always shown: legal name, country, developer email (10) | "Google displays your legal name, your country (based on your legal address), and your developer email address on Google Play." | [link](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) | 12-25 | confirmed |
| Monetized personal account shows full address (09 as community post, 10) | "If you monetize on Google Play, Google displays your full address." | [link](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) | 12-25 | confirmed (official) |
| Do ads count? (10 guessed yes) | "Profit-seeking motive: you receive or intend to receive remuneration for your apps (for example, paid apps, in-app purchases, ad-sponsored apps) on a regular or commercial basis." | [link](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) | 12-25 | confirmed for trader status; "monetize" itself is not defined on the address page |
| What a personal trader shows (new) | "If you use a personal developer account, you must provide a contact phone number to be displayed on Google Play. Be aware that your address will also be publicly displayed." | [link](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) | 12-25 | changed: phone too |
| When (new) | "Starting March 1, 2027, users everywhere will see" | [link](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) | 12-25 | changed |
| Declaration deadline (new) | "This declaration must be completed by February 1, 2027, regardless of where apps are targeted or distributed." | [link](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) | 12-25 | changed |
| Paid apps or in-app purchases sold in Japan (new) | "you need to display certain information to consumers as required by the Tokuteishotorihiki-ho" | [link](https://support.google.com/googleplay/android-developer/answer/6223646?hl=en) | 12-25 | changed: name, phone, address also required there |

Declaring "non-trader" falsely is prohibited and can remove the account. Whether a rented mailing address is accepted: not found.

## 2. Service fee

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| US, UK, EEA new fees from 2026-06-30 (08, 09) | "June 30, 2026 … EEA, UK, US" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | confirmed |
| Australia, Japan (new) | "September 30, 2026" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | changed: add to plan |
| Korea, Turkey, South Africa (new) | "December 31, 2026" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | changed |
| Canada and everywhere else (08, 09) | "September 30, 2027 … Rest of World" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | changed: date now known |
| Until then: 15% on first US$1M, 30% above (08, 09) | "15% for the first $1M (USD) revenue earned by the developer each year" | [link](https://support.google.com/googleplay/android-developer/answer/112622?hl=en) | 12-25 | confirmed, for developers "enrolled in the 15% service fee tier" |
| Subscriptions 15% under old structure (08) | "15% for automatically renewing subscription products purchased by subscribers" | [link](https://support.google.com/googleplay/android-developer/answer/112622?hl=en) | 12-25 | confirmed |
| Separate 5% billing fee (08, 09) | "the billing fee is currently set at 5%. Billing fee details for other regions are forthcoming." | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | confirmed for launched markets; rest of world not announced |
| First US$1M at 10% in launched markets (08, 09) | "First $1M annual earnings … 10% + billing fee, if applicable" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | confirmed |
| New program rates "existing 20%, new 15%" (08) | "developers are eligible for a 15% rate on new installs or a 20% rate on existing installs for other transactions" | [link](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en) | 12-25 | confirmed as program rates only (Apps Experience or Games Level Up); standard above US$1M is 20% new, 25% existing |

The rate follows the **buyer's** region and install date. 09's 0.15 fee assumption holds for the first US$1M (15% flat, or 10% + 5%).

## 3. Ads, AdMob, consent

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| Unexpected full-screen ads banned (09) | "Full screen interstitial ads of all formats (video, GIF, static, etc.) that show unexpectedly, typically when the user has chosen to do something else, are not allowed." | [link](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en) | 12-25 | confirmed |
| Interstitial close limit (context) | "Full screen interstitial ads of all formats that are not closeable after 15 seconds are not allowed." | [link](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en) | 12-25 | confirmed: 15 s, not 5 |
| Opt-in rewarded ads exempt (09) | "This policy does not apply to rewarded ads which are explicitly opted-in by users" | [link](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en) | 12-25 | confirmed |
| "Even rewarded ads closeable after 5 s" (09) | "If the sole target audience for your app is children, the following are prohibited. If the target audiences of your app is children and older audiences, the following are prohibited when serving ads to children or users of unknown age" | [link](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | 12-25 | confirmed only for that audience; no conflict |
| Same rule in the policy effective 2026-12-09 | "Advertising that interferes with normal app use or game play, including rewarded or opt-in ads, must be closeable after 5 seconds." | [link](https://support.google.com/googleplay/android-developer/answer/18977446?hl=en) | 12-25 | confirmed: it is a requirement on child-certified ad SDKs |
| Rewarded only after opt-in; rewarded interstitial differs (09) | "Rewarded Ads, except those implemented via the rewarded interstitial format, must only be served after a user affirmatively and unambiguously opts in" | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | confirmed; that format needs an intro screen with a "no" |
| Exact reward stated first and delivered (09) | "Publishers must deliver the promised reward(s) to the user upon completion of the required action(s)." | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | confirmed |
| No cash rewards (09) | "Direct monetary items may not be offered as rewards under any circumstance." | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | confirmed |
| Random reward needs disclosed chances (09) | "The chance of random rewards is disclosed to the user prior to Rewarded Ads being presented (such as by indicating "watch this ad now for a chance to receive a random reward")" | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | changed: disclose that it is a chance and list all rewards; numeric odds not asked |
| Reward limits (new) | "The reward is non-transferable" | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | changed: add to design |
| No pleading text (new) | "Publishers must not include any text or icons, other than to describe the reward(s) offered, to mislead or incentivize users towards a particular choice" | [link](https://support.google.com/admob/answer/7313578?hl=en) | 12-25 | changed: no "support us" wording |
| Payment threshold US$100 (08) | "U.S. Dollar (USD) … $100" | [link](https://support.google.com/admob/answer/2772208?hl=en) | 12-25 | confirmed; CAD accounts C$100; payment method choice at $10 |
| Paid about the 21st, balance by the 20th (08) | (nothing on the page read) | [link](https://support.google.com/admob/answer/2772208?hl=en) | 12-25 | not found on this page |
| Test devices (subject) | "Setting up a test device lets you safely test production ads and verify your implementation code without violating AdMob’s invalid traffic policy." | [link](https://support.google.com/admob/answer/9691433?hl=en) | 12-25 | confirmed; up to 250; or use demo ad units |
| Certified consent tool for EEA, UK (09) | "As of 16 January 2024, a certified CMP integrated with the TCF is required when serving personalized ads to users in the EEA and UK." | [link](https://support.google.com/admob/answer/13554116?hl=en) | 12-25 | confirmed |
| Switzerland (09) | "As of 31 July 2024, a certified CMP integrated with the TCF is required when serving personalized ads to users in Switzerland." | [link](https://support.google.com/admob/answer/13554116?hl=en) | 12-25 | confirmed |
| Google UMP can be used (09) | "Google offers app publishers the User Messaging Platform (UMP) SDK" | [link](https://support.google.com/admob/answer/13554116?hl=en) | 12-25 | confirmed |
| Ask at each start (new) | "You should request an update of user consent information at every app launch" | [link](https://developers.google.com/admob/android/privacy) | 12-25 | changed: build requirement |

## 4. Payments and random items

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| Digital goods through Play Billing, including ad-free (09) | "app functionality or content (such as an ad-free version of an app or new features not available in the free version)" | [link](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | 12-25 | confirmed |
| Random paid items show odds before purchase (09) | "must clearly disclose the odds of receiving those items in advance of, and in close and timely proximity to, that purchase" | [link](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | 12-25 | confirmed |
| Virtual currency stays in its game (new) | "In-app virtual currencies must only be used within the app or game title for which they were purchased." | [link](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | 12-25 | confirmed |
| Unacknowledged purchase refunded after 3 days (07, 09) | "If you don't acknowledge a purchase within three days, the user automatically receives a refund" | [link](https://developer.android.com/google/play/billing/lifecycle/one-time) | 12-25 | confirmed |

## 5. Target audience and Families

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| Declare age honestly; young-looking art counts (09) | "if you choose to include imagery and terminology in your app that could be considered targeting children, this may impact Google Play's assessment of your declared target audience" | [link](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | 12-25 | confirmed |
| Listing art can trigger rejection (new detail) | "If your app is not primarily designed for children under 13 but your listing contains marketing elements that suggest otherwise (such as youthful animation or young characters in the graphic assets), Google Play may reject your app." | [link](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) | 12-25 | confirmed |
| "Choose 13+" as safe (09, 12) | "Note that this age group may be considered to include children in some locales." | [link](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) | 12-25 | changed: said of 13-15 and 16-17 |
| Mixed audience: neutral age screen, restricted ads; child-only needs certified SDKs (09) | "make sure that ads shown to children come exclusively from Google Play self-certified ads SDK versions" | [link](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | 12-25 | changed: certified SDKs apply to mixed audiences too |
| What a neutral age screen is (12) | "a system that asks users to freely enter their month, day, and year of birth" | [link](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en) | 12-25 | confirmed; Google requires it only if children are in the target |
| Social features with children need safety reminder and adult controls (12) | "must provide an in-app reminder to be safe online" | [link](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) | 12-25 | confirmed |
| Age Signals API helps gate chat (12) | "You may only use the data accessed via the Age Signals API for the sole purpose of complying with applicable legal and regulatory obligations" | [link](https://support.google.com/googleplay/android-developer/answer/18977446?hl=en) | 12-25 | confirmed with a strict use limit |
| Age signals in Texas, Brazil (09) | "[Starting January 2027] The Play Age Signals API returns age information for users, on a mandatory basis, in Brazil" | [link](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections) | 12-25 | confirmed; California also from January 2027 |
| Age ratings for in-app items (09) | "Some state laws may require you to assign an age rating to the in-app products available in your app." | [link](https://support.google.com/googleplay/android-developer/answer/16569691?hl=en) | 12-25 | confirmed |

## 6. User content, child safety, deletion, data safety

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| Terms accepted before posting (09, 12) | "Requires users accept the app's terms of use and/or user policy before users can create or upload UGC" | [link](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en) | 12-25 | confirmed |
| In-app report and block, ongoing moderation (09, 12) | "This includes providing an in-app system for reporting and blocking objectionable UGC and users, and taking action against UGC or users where appropriate." | [link](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en) | 12-25 | confirmed |
| Is a game with chat in Child Safety Standards scope? (12: apparently not) | "Anonymous and Random chat apps, and apps in the Social and Dating categories are currently in scope for this policy." | [link](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en) | 12-25 | confirmed: not in scope unless declared Social or built on anonymous/random chat [G] |
| Deletion in app and by web link (09, 12) | "provide a web link resource where users can request app account deletion and associated data deletion" | [link](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) | 12-25 | confirmed |
| Offline-only accounts (new) | "accounts that are created and operated offline are not app accounts and do not fall within policy scope" | [link](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) | 12-25 | confirmed |
| Data safety form for every app, SDKs included (09) | "This includes data collected and handled through any third-party libraries or SDKs used in their apps." | [link](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) | 12-25 | confirmed |
| Also on test tracks (new) | "including apps on closed, open, or production testing tracks" | [link](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) | 12-25 | changed: needed before the closed test; internal-only exempt |
| Privacy policy (09) | "You must link to a privacy policy on your store listing and within your app, even if your app doesn't access personal or sensitive user data" | [link](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en) | 12-25 | confirmed: also inside the app |
| "Contains ads" label (new) | "Apps that contain ads show a "Contains ads" label on their store listing." | [link](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en) | 12-25 | confirmed |

## 7. AI-generated content

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| AI content policy covers apps that generate content (subject) | "AI-generated content is content that is created by generative AI models based on user prompts." | [link](https://support.google.com/googleplay/android-developer/answer/18977446?hl=en) | 12-25 | confirmed: a game with no generator is outside it [G] |
| Declaration for AI-made store assets (in no earlier file) | "You must provide a self-declaration for any submitted assets. This includes: … Visual assets: Images and videos used in your Store listings" | [link](https://support.google.com/googleplay/android-developer/answer/17262077?hl=en) | 12-25 | changed: new step |
| Effect of declaring | "Declared assets will be AI-labeled on the Google Play Store and other surfaces where used." | [link](https://support.google.com/googleplay/android-developer/answer/17262077?hl=en) | 12-25 | confirmed |

The page says labelling is required "under certain circumstances" by regulation; it does not list them. Art inside the game: no declaration found.

## 8. Technical requirements and releases

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| API 36 for new apps and updates since 2026-08-31 (07) | "New apps and app updates must target Android 16 (API level 36) or higher" | [link](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) | 12-25 | confirmed |
| 16 KB from 2027-02-01 (07) | "Starting February 1, 2027, if your app updates don't support 16 KB memory page sizes, you won't be able to release these updates." | [link](https://developer.android.com/guide/practices/page-sizes) | 12-25 | confirmed (apps targeting Android 15+, 64-bit) |
| Billing 8 until 2027-08-31, 9 until 2028-08-31 (07) | "August 31, 2027 … August 31, 2028" | [link](https://developer.android.com/google/play/billing/deprecation-faq) | 12-25 | confirmed; extensions to November 1 |
| Staged rollout for updates only (07; 10 from memory) | "Staged rollouts can only be used for app updates, not when publishing an app for the first time." | [link](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en) | 12-25 | confirmed |
| Halting keeps installed copies (07, 10) | "Users who already received the app version in your staged rollout version will remain on that version." | [link](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en) | 12-25 | confirmed |
| A 100% release can be halted, not the first (07) | "You cannot halt your first release on a track." | [link](https://support.google.com/googleplay/android-developer/answer/16285429?hl=en) | 12-25 | confirmed |
| Managed publishing (subject) | "You can’t use it when publishing an app for the first time." | [link](https://support.google.com/googleplay/android-developer/answer/9859654?hl=en) | 12-25 | confirmed: updates only |
| Pre-registration up to 90 days per country (10) | "Pre-registration campaigns are designed to run for up to 90 days per country." | [link](https://support.google.com/googleplay/android-developer/answer/9859047?hl=en) | 12-25 | confirmed |
| One reward, not editable (10) | "After you create a pre-registration reward, it can’t be edited or deleted." | [link](https://support.google.com/googleplay/android-developer/answer/9859047?hl=en) | 12-25 | confirmed |
| Reward form (new) | "You can only offer active one-time products" | [link](https://support.google.com/googleplay/android-developer/answer/9859047?hl=en) | 12-25 | changed: needs an in-app product |
| Internal up to 100 testers (07) | "An internal test can have up to 100 testers per app." | [link](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 12-25 | confirmed |
| Closed list limits (new) | "You can create up to 200 lists per developer account and up to 50 lists per track. Each list can contain up to 2,000 testers." | [link](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 12-25 | confirmed |
| Open test limit (new) | "Limited number: Specify a limit (must be at least 1,000)." | [link](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en) | 12-25 | confirmed; unlimited by default |
| Open test only after production access (10) | "Open testing becomes available after you gain production access." | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | confirmed (new personal accounts) |
| Internal builds arrive in minutes (07) | "Builds are normally available to testers within seconds of being added in Play Console." | [link](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) | 12-25 | confirmed |
| Review time (07, 10) | "This may result in review times of up to seven days or longer in exceptional cases." | [link](https://support.google.com/googleplay/android-developer/answer/9859751?hl=en) | 12-25 | confirmed |
| Crash 1.09%, ANR 0.47%, 8% per phone model (10) | "User-perceived crash rate … 1.09% 8% … User-perceived ANR rate … 0.47% 8%" | [link](https://developer.android.com/topic/performance/vitals) | 12-25 | confirmed |
| Memory vitals (in no earlier file) | "may see store visibility impact starting February 15, 2027" | [link](https://developer.android.com/topic/performance/vitals) | 12-25 | changed |

Game memory limits (memory + swap, foreground, daily P90): 4 GB phone 2.25 GB, 6 GB 2.75 GB, 8 GB 3.50 GB; bitmap memory 200 MB background or cached [same page].

## 9. In-app review

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| No question before or with the card (10, 12) | "Your app shouldn't ask the user any questions before or while presenting the rating button or card" | [link](https://developer.android.com/guide/playcore/in-app-review) | 12-25 | confirmed |
| Unpublished quota; may show nothing (10, 12) | "The specific value of the quota is an implementation detail" | [link](https://developer.android.com/guide/playcore/in-app-review) | 12-25 | confirmed |
| Not behind a button (10, 12) | "you should not have a call-to-action option (such as a button) to trigger the API" | [link](https://developer.android.com/guide/playcore/in-app-review) | 12-25 | confirmed |
| Card unmodified (12) | "Surface the card as-is, without tampering or modifying the existing design" | [link](https://developer.android.com/guide/playcore/in-app-review) | 12-25 | confirmed |
| Never reward a rating (10; 12 unchecked) | "fraudulent or incentivized reviews and ratings" | [link](https://support.google.com/googleplay/android-developer/answer/18977446?hl=en) | 12-25 | confirmed: forbidden |

## 10. Remote updates

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| No self-update outside Play (07) | "may not modify, replace, or update itself using any method other than Google Play's update mechanism" | [link](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 12-25 | confirmed |
| No downloaded executable code (07) | "may not download executable code (such as dex, JAR, .so files) from a source other than Google Play" | [link](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 12-25 | confirmed |
| Interpreted JavaScript in a webview excepted (07) | "This restriction does not apply to code that runs in a virtual machine or an interpreter where either provides indirect access to Android APIs (such as JavaScript in a webview or browser)." | [link](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 12-25 | confirmed |
| But it must not break policy (07) | "loaded at run time (for example, not packaged with the app) must not allow potential violations of Google Play policies" | [link](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | 12-25 | confirmed |

Data-only remote files (07's rule) are well inside this [G].

## 11. Quebec advertising to children

| Claim (file) | Quote | Link | Read (2026) | Verdict |
|---|---|---|---|---|
| Commercial advertising to under-13s banned (09) | "The Consumer Protection Act prohibits commercial advertising that targets children under the age of thirteen." | [link](https://www.opc.gouv.qc.ca/en/consumer/topic/illegal-practice/advertising-children) | 12-25 | confirmed (page updated 30 July 2026) |
| Guide gives the criteria (09) | "this guide presents the criteria that the Office uses to determine whether an ad is aimed at children" | [link](https://www.opc.gouv.qc.ca/en/consumer/topic/illegal-practice/advertising-children) | 12-25 | confirmed |
| Cartoons, animals, imaginary creatures are signals; none decisive (09) | (nothing on the page read) | [link](https://www.opc.gouv.qc.ca/en/consumer/topic/illegal-practice/advertising-children) | 12-25 | not found: guide not opened (its host was refused) |

## Unsure or not found

- **Refused hosts, not worked around:** `android-developers.googleblog.com` (fee announcements; the Help page was used) and `cdn.opc.gouv.qc.ca` (the Quebec guide PDF and so sections 248-249 criteria). `www.opc.gouv.qc.ca` answered to curl but not to WebFetch.
- No page defines "monetize" for the address display, or says whether a P.O. box or rented address is accepted.
- Billing fee for Canada after 2027-09-30: not announced.
- AdMob payment day and cut-off: the threshold page does not say.
- 10's "20 to 12 testers, December 2024": not on the page.
- Not checked here: Apple figures (08), non-Google prices and laws (GDPR, COPPA, Law 25, DSA, UK), store description limits of 4,000 characters.
