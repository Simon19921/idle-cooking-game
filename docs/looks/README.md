# Shared scene for every look

Six looks draw the **same three phone screens with the same content**, so they can be compared. Name of the game: **Leftover Lane**, chosen 2026-12-26. The drawings were made under the working title Second Helping.

Each look has its own way of moving through the menus: that is part of the look.

## Format
- One file per look: `lookN.html`, self-contained (no network, no external font, image or library; system fonts or shapes drawn in SVG/CSS). Everything original.
- Three phones side by side, 360 x 780 px each, on a plain neutral page, with a caption under each. No text outside the phones except the look's name and the captions.
- Light looping CSS animation where it shows the feel (steam, a bobbing pan, a coin). Honour `prefers-reduced-motion`.
- Rendered to `lookN.png` (page 1240 px wide, deviceScaleFactor 2).
- Text at least 12 px, buttons at least 48 px high, contrast at least 4.5:1. Never colour alone: freshness has a shape AND a colour. The bottom third holds what is tapped often.
- Art aimed at teens and adults: no baby faces, no child mascot, no cute-animal mascot. No emoji as art.

## Screen 1: Kitchen, during play
- Top: coins `12.4K`, stars `35`, spice `20`. One goal: "Serve 50 soups", 32/50.
- Scene: the line **Prep → Cook → Serve** with a cook at each, three diners waiting; **Cook** is the slow step and is visibly marked "Slowest". A "+48" pops from a served dish.
- Stations: Toast level 25, Soup level 12, Roast level 3; one locked, "Next: Pie".
- One upgrade row within thumb reach: "Soup, level 12 → 13, +6/s, 450 coins", with x1 / x10 / Max.
- "No waste" meter: 78%, income x1.6.
- A quiet optional offer: "Rush hour: x2 for 30 min" with a small "Watch ad" label. Never a popup.

## Screen 2: Pantry, reached through this look's own menu
- Three places: Pantry 14/20, Fridge 9/12, Freezer 3/6.
- Food crates with freshness: Tomatoes *fresh*, Bread *good*, Chicken *tired, use soon*, Carrot peels *scraps*, Peas *frozen*.
- A leftovers chain: Roast → Sandwich → Soup → Compost, second step done.
- One main button: "Cook the tired ones first".
- The navigation is visible: Kitchen, Pantry, Recipes, Brigade, Shop.

## Screen 3: Banquet war, between brigades (guilds)
- "Banquet war, day 3 of 5", ends in 2 days 4 h.
- Five brigades with a percentage bar: The Night Shift 71%, **Butter Together 68% (yours)**, Salt & Battery 54%, Les Marmitons 49%, Whisk Takers 31%, the last with a "Computer rival" tag.
- Today's three orders: "Something warm with leftovers" (done, 135 points), "No fridge needed" (open), "Feeds a crowd" (open).
- Preset phrases as chat: "Nice plate!", "I have the last order", "Need carrots".
