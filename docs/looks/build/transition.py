# Builds docs/looks/look2-transition.html: the kitchen of look 2 going from a plain ink ticket to full colour.
# Usage: python3 -I transition.py <look2-depth.html> <out.html>
import re, sys
src, out = sys.argv[1], sys.argv[2]
s = open(src).read()
head = s[:s.index('<body>')]
defs = re.search(r'<defs>(.*?)</defs>', s, flags=re.S).group(1)
kitchen = re.findall(r'<svg class="ph".*?</svg>', s, flags=re.S)[0]
inner = kitchen[kitchen.index('>') + 1:-6]
ink = ('<filter id="ink" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
  '<feColorMatrix in="SourceGraphic" type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="L"/>'
  '<feConvolveMatrix in="L" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" preserveAlpha="true" result="e1"/>'
  '<feConvolveMatrix in="L" order="3" kernelMatrix="1 1 1 1 -8 1 1 1 1" divisor="1" preserveAlpha="true" result="e2"/>'
  '<feComposite in="e1" in2="e2" operator="arithmetic" k2="3" k3="3" result="e"/>'
  '<feColorMatrix in="e" type="matrix" values="0 0 0 0 0.16 0 0 0 0 0.15 0 0 0 0 0.14 1.3 0 0 0 -0.3" result="lines"/>'
  '<feFlood flood-color="#f5f0e4" result="paper"/><feMerge><feMergeNode in="paper"/><feMergeNode in="lines"/></feMerge></filter>')
# torn edge, x positions around 0, from top to bottom of the phone
import random
random.seed(7)
pts = []
y = -10
while y < 800:
    pts.append((round(random.uniform(-7, 7), 1), y)); y += random.randint(10, 22)
edge = ' '.join(f'L{x} {yy}' for x, yy in pts)
tear = f'M-400 -10 {edge} L-400 800Z'
edge_line = 'M' + ' L'.join(f'{x} {yy}' for x, yy in pts)
extra = (ink + f'<clipPath id="half"><path class="reveal" transform="translate(210,0)" d="{tear}"/></clipPath>')
css = ('.reveal{animation:reveal 9s ease-in-out infinite}'
       '@keyframes reveal{0%,8%{transform:translateX(-20px)}55%,70%{transform:translateX(420px)}92%,100%{transform:translateX(-20px)}}'
       '.tearline{animation:reveal 9s ease-in-out infinite}')
head = head.replace('@media (prefers-reduced-motion', css + '@media (prefers-reduced-motion', 1)
head = re.sub(r'<title>.*?</title>', '<title>Second Helping: Look 2, from ticket to colour</title>', head)

def phone(body, label, cap):
    return (f'<figure><svg class="ph" viewBox="0 0 360 780" role="img" aria-label="{label}">{body}</svg>'
            f'<figcaption>{cap}</figcaption></figure>')
p1 = f'<g filter="url(#ink)">{inner}</g>'
p2 = (f'<g filter="url(#ink)">{inner}</g><g clip-path="url(#half)">{inner}</g>'
      f'<g class="tearline" transform="translate(210,0)"><path d="{edge_line}" fill="none" stroke="#fffaf0" stroke-width="3" '
      f'stroke-linejoin="round" filter="url(#sh1)"/></g>')
p3 = inner
caps = ['First minute. The same kitchen, printed in ink on plain ticket paper: no colour, no depth. Everything is already in its place, so nothing moves when colour arrives.',
        'Unlocking. Each new station tears the ticket and the coloured paper underneath rises, with its thickness and shadow. Here Prep and Cook are unlocked and Serve is still ink. The moving version sweeps across and back.',
        'Kitchen complete. All stations in colour and the theatre at full depth: this is the deeper look 2. Later chapters can repeat the trick with new rooms.']
html = (head + '<body><h1>Look 2: from a plain ticket to colour</h1>'
        f'<svg width="0" height="0" style="position:absolute"><defs>{defs}{extra}</defs></svg><div class="row">'
        + phone(p1, 'Kitchen in ink', caps[0]) + phone(p2, 'Kitchen half in colour', caps[1]) + phone(p3, 'Kitchen in colour', caps[2])
        + '</div></body></html>')
open(out, 'w').write(html)
print('ok')
