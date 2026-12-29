# Setup list for the owner

What must exist for Claude to do almost everything alone, from section 15 of [the architecture](../docs/ARCHITECTURE.md#15-running-it-with-claude-only-and-what-a-local-pc-changes). Each part is asked for when it is needed: **nothing here has to be done in advance.** Never send a password or a key in a chat; it goes only on the page linked.

## Already there
- [x] The policy file, the queue, the ledger and the report
- [x] The handover note, and the rule that restarts work after a usage limit
- [x] The reviews of pull requests
- [x] Your yes to the starting levels and budgets in [the policy](policy.yaml), on 2026-12-27

## Before the first Android build (WO-10)
1. [ ] Create a personal [Google Play developer account](https://play.google.com/console/signup). It costs $25 once, and Google checks your identity. Know first what everyone will see: your legal name, your country and the developer email; and once the game earns money, your full address and a phone number too.
2. [ ] Make the signing key. Claude prepares the steps then; you keep the key and its password somewhere safe, outside the project.
3. [ ] Put the key and its password in [the project's secrets on GitHub](https://github.com/Simon19921/idle-cooking-game/settings/secrets/actions).
4. [ ] Create the service account that lets a script upload test builds, with [Google's guide](https://developers.google.com/android-publisher/getting_started), and put its key on the same secrets page.
5. [ ] Upload the very first build by hand in [Play Console](https://play.google.com/console): Google asks for it.

## When its order comes
6. [ ] Two [Firebase](https://console.firebase.google.com/) projects, one for tests and one for the real game (WO-11).
7. [ ] A [Cloudflare](https://dash.cloudflare.com/sign-up) account (WO-29 for the testers' board in 0.1, then WO-12).
8. [ ] An [AdMob](https://admob.google.com/home/) and a [RevenueCat](https://app.revenuecat.com/signup) account, with tax and payment details (WO-15).
9. [ ] 20 to 25 testers (WO-17).
10. [ ] Legal and tax advice, before anything is sold.

## Useful later
11. [ ] A weekly report by itself: a scheduled Claude task on your account. Worth it once testers play and there are numbers to follow (WO-11). It uses your Claude plan each time, so Claude asks before creating it

## Always yours
Deciding, paying, accepting terms, testing on a real phone, approving each release to the store, posting in public, and finding testers.

The addresses of Google, Firebase, Cloudflare, AdMob and RevenueCat could not be opened from Claude's session on 2026-12-27: they are the usual ones, not checked.
