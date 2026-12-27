# Setup list for the owner

What must exist for Claude to do almost everything alone, from section 15 of [the architecture](../docs/ARCHITECTURE.md#15-running-it-with-claude-only-and-what-a-local-pc-changes). Each part is asked for when it is needed: **nothing here has to be done in advance.** Never send a password or a key in a chat; it goes only on the page linked.

## Already there
- [x] The policy file, the queue, the ledger and the report
- [x] The handover note, and the rule that restarts work after a usage limit
- [x] The reviews of pull requests

## Now
- [ ] Say yes to the starting levels and budgets in [the policy](policy.yaml), or say what to change

## Before the first Android build (WO-10)
- [ ] Create a personal [Google Play developer account](https://play.google.com/console/signup). It costs $25 once (K-ACC-01) and checks your identity. Read first what it shows in public (K-ACC-08, K-ACC-09)
- [ ] Make the signing key. Claude prepares the steps; you keep the key and its password somewhere safe, outside the project
- [ ] Put the key and its password in [the project's secrets on GitHub](https://github.com/Simon19921/idle-cooking-game/settings/secrets/actions)
- [ ] Create the Play service account, which lets a script upload test builds, and put its key in the same place
- [ ] Upload the very first build by hand: Google asks for it

## When its order comes
- [ ] Two [Firebase](https://console.firebase.google.com/) projects, one for tests and one for the real game (WO-11)
- [ ] A [Cloudflare](https://dash.cloudflare.com/sign-up) account (WO-12)
- [ ] [AdMob](https://admob.google.com/home/) and [RevenueCat](https://app.revenuecat.com/signup) accounts, with tax and payment details (WO-15)
- [ ] 20 to 25 testers (WO-17)
- [ ] Legal and tax advice, before anything is sold

## Useful later
- [ ] A weekly report by itself: a scheduled Claude task on your account. Worth it once testers play and there are numbers to follow (WO-11). It uses your Claude plan each time, so Claude asks before creating it

## Always yours
Deciding, paying, accepting terms, testing on a real phone, approving each release to the store, posting in public, and finding testers.

The addresses of Google Play, Firebase, Cloudflare, AdMob and RevenueCat could not be opened from Claude's session on 2026-12-27: they are the usual ones, not checked.
