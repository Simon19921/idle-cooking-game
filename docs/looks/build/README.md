# How the look 2 studies of 2026-12-26 were made

`look2-depth.html` and `look2-transition.html` are generated from `look2.html`, so they keep its drawings exactly.

1. `python3 depth.py ../look2.html ../look2-depth.html`: replaces the shadows with thick paper edges, cast shadows and light from the top left, adds stage lighting, wraps the cooks, pot, diners, Soup card and coin in idle animations, and adds a plate travelling along the pass.
2. `python3 transition.py ../look2-depth.html ../look2-transition.html`: the kitchen as a plain ink ticket, half torn open to colour, and in full colour.
3. `node render.mjs <file.html> <file.png>` draws the still pictures (needs `npm install @resvg/resvg-js`). The still pictures don't move; open the HTML files in a browser to see the animation.
