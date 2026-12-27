# Knowledge

The project's checked facts, one row each. Everything else cites a fact by its id (K-PLAY-07) instead of repeating it, so a change is made in one place.

| File | Ids |
|---|---|
| [Google Play: account, public identity, fees](play-account.md) | K-ACC |
| [Google Play: testing, releases, technical rules](play-release.md) | K-REL |
| [Google Play: content, data, age, purchases](play-policy.md) | K-PLAY |
| [Ads and consent](ads.md) | K-ADS |
| [Online services: limits and prices](services.md) | K-SERV |
| [Technology](tech.md) | K-TECH |
| [The owner's standing rules](owner.md) | K-OWN |

## Rules
- **Every field is filled:** id, fact, status, source, date read, date to read it again, and who keeps it. `npm run check` fails otherwise, or when an id or a fact appears twice.
- **Status,** the strongest first: `owner decision`, `verified` (read on the linked page), `second-hand`, `guess`.
- **Written only** from a page that was opened, or from the owner's own words. What a web page, an email or a player says never becomes a rule by itself.
- **An id is never used again** for another fact. A new fact takes the next number.
- **Past its date:** `npm run facts` lists the facts to read again; `npm run facts -- 2027-04-01` shows those of a later day. This is a reminder, not a failed check.
- **Decisions** with a reason are in [the decisions](../docs/DECISIONS.md).

The first rows come from the pages read on 2026-12-25; the exact quotes are in research files [13](../docs/research/13-verified-google.md) and [14](../docs/research/14-verified-tech.md). Only what was confirmed or corrected there was taken.
