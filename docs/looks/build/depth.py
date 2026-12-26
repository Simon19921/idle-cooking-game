# Builds docs/looks/look2-depth.html from look2.html: deeper paper (thickness, cast shadows, light),
# more idle motion. Usage: python3 -I depth.py <look2.html> <out.html>
import re, sys, xml.etree.ElementTree as ET
src, out = sys.argv[1], sys.argv[2]
s = open(src).read()

def fdepth(fid, t, cast, blur, op, up=False):
    sgn = -1 if up else 1
    offs = ''.join(f'<feOffset in="dark" dx="{0 if up else round(t*k/3*0.5,2)}" dy="{sgn*round(t*k/3,2)}" result="e{k}"/>' for k in (1,2,3))
    return (f'<filter id="{fid}" x="-35%" y="-35%" width="170%" height="180%" color-interpolation-filters="sRGB">'
      '<feColorMatrix in="SourceGraphic" type="matrix" values="0.52 0 0 0 0 0 0.46 0 0 0 0 0 0.42 0 0 0 0 0 1 0" result="dark"/>'
      + offs +
      f'<feGaussianBlur in="SourceAlpha" stdDeviation="{blur}" result="b"/>'
      f'<feOffset in="b" dx="{0 if up else cast*0.6}" dy="{sgn*cast}" result="bo"/>'
      f'<feFlood flood-color="#1c0c05" flood-opacity="{op}"/><feComposite in2="bo" operator="in" result="cast"/>'
      '<feGaussianBlur in="SourceAlpha" stdDeviation="0.8" result="ba"/>'
      '<feOffset in="ba" dx="1.3" dy="1.7" result="o1"/><feComposite in="ba" in2="o1" operator="out" result="r1"/>'
      '<feComposite in="r1" in2="SourceAlpha" operator="in" result="r1c"/>'
      '<feFlood flood-color="#fffbea" flood-opacity=".42"/><feComposite in2="r1c" operator="in" result="hl"/>'
      '<feOffset in="ba" dx="-1.3" dy="-1.7" result="o2"/><feComposite in="ba" in2="o2" operator="out" result="r2"/>'
      '<feComposite in="r2" in2="SourceAlpha" operator="in" result="r2c"/>'
      '<feFlood flood-color="#1c0c05" flood-opacity=".3"/><feComposite in2="r2c" operator="in" result="sd"/>'
      '<feMerge><feMergeNode in="cast"/><feMergeNode in="e3"/><feMergeNode in="e2"/><feMergeNode in="e1"/><feMergeNode in="SourceGraphic"/><feMergeNode in="hl"/><feMergeNode in="sd"/></feMerge></filter>')

newdefs = (fdepth('sh1', 3, 4.5, 2.2, 0.36) + fdepth('sh2', 5, 8, 3.4, 0.42) + fdepth('sh3', 3, 6, 5, 0.42, up=True)
  + re.search(r'<filter id="noise".*?</filter>', s).group(0)
  + '<radialGradient id="spot" cx="50%" cy="8%" r="75%"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/>'
    '<stop offset=".45" stop-color="#fff2c8" stop-opacity=".12"/><stop offset="1" stop-color="#3a1a05" stop-opacity=".38"/></radialGradient>'
  + '<linearGradient id="floorfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a05" stop-opacity="0"/>'
    '<stop offset="1" stop-color="#3a1a05" stop-opacity=".45"/></linearGradient>'
  + '<linearGradient id="eave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0c05" stop-opacity=".55"/>'
    '<stop offset="1" stop-color="#1c0c05" stop-opacity="0"/></linearGradient>')
s = re.sub(r'<defs>.*?</defs>', '<defs>' + newdefs + '</defs>', s, count=1, flags=re.S)

css = '''
.bk{animation:bk 7s ease-in-out infinite}@keyframes bk{50%{transform:translateX(-1.6px)}}
.fr{animation:fr 7s ease-in-out infinite}@keyframes fr{50%{transform:translateX(1px)}}
.chop{animation:chop 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes chop{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.4deg) translateY(1px)}}
.stir{animation:stir 2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes stir{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}
.serve{animation:serve 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes serve{0%,100%{transform:translateY(0) rotate(0)}40%{transform:translateY(-3px) rotate(1.5deg)}}
.simmer{animation:simmer .45s steps(2) infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes simmer{50%{transform:rotate(1.6deg) translateY(-.6px)}}
.shuffle{animation:shuffle 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.d2{animation-delay:-1.1s}.d3{animation-delay:-2.2s}
@keyframes shuffle{0%,100%{transform:rotate(0)}30%{transform:rotate(-2.5deg) translateY(-2px)}60%{transform:rotate(1.5deg)}}
.lift{animation:lift 2.4s ease-in-out infinite}@keyframes lift{50%{transform:translateY(-3px)}}
.spin{animation:spin 3.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes spin{0%,70%,100%{transform:scaleX(1)}80%{transform:scaleX(.15)}90%{transform:scaleX(-1)}}
.wave{animation:wave 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 50%}@keyframes wave{0%,100%{transform:skewY(0)}50%{transform:skewY(-4deg) scaleX(.97)}}
.slide{animation:slide 3.6s cubic-bezier(.5,0,.4,1) infinite}@keyframes slide{0%{transform:translateX(0);opacity:0}10%{opacity:1}75%{transform:translateX(58px);opacity:1}90%,100%{transform:translateX(58px);opacity:0}}
.flutter{animation:flutter 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0%}@keyframes flutter{50%{transform:rotate(1.4deg)}}
'''
s = s.replace('@media (prefers-reduced-motion', css + '@media (prefers-reduced-motion', 1)
s = s.replace('<title>Second Helping: Look 2: Paper cut-out kitchen</title>', '<title>Second Helping: Look 2, deeper</title>')
s = s.replace('<h1>Look 2: Paper cut-out kitchen</h1>', '<h1>Look 2, deeper: a paper theatre with depth and more life</h1>')

def wrap(parent, child, cls):
    i = list(parent).index(child)
    g = ET.Element('g', {'class': cls})
    parent.remove(child); g.append(child); parent.insert(i, g)
    return g

def by_tr(root, prefix):
    for p in root.iter():
        for c in list(p):
            if c.get('transform', '').startswith(prefix):
                return p, c
    return None, None

def process_phone(svgtxt, idx):
    root = ET.fromstring(svgtxt)
    stage = next(c for c in root if c.get('transform') == 'translate(0,80)') if idx == 0 else None
    if idx == 0:
        kids = list(stage)
        cut = next(i for i, c in enumerate(kids) if c.get('filter') == 'url(#sh2)')
        back = ET.Element('g', {'class': 'bk'})
        for c in kids[:cut]:
            stage.remove(c); back.append(c)
        stage.insert(0, back)
        # light and shade over the back wall, behind curtains and cooks
        ov = ET.Element('g', {'pointer-events': 'none'})
        ET.SubElement(ov, 'rect', {'x': '8', 'y': '0', 'width': '344', 'height': '290', 'fill': 'url(#spot)'})
        ET.SubElement(ov, 'rect', {'x': '8', 'y': '0', 'width': '344', 'height': '26', 'fill': 'url(#eave)'})
        ET.SubElement(ov, 'rect', {'x': '8', 'y': '170', 'width': '344', 'height': '120', 'fill': 'url(#floorfade)'})
        stage.insert(1, ov)
        for pre, cls in (('translate(76,226)', 'chop fr'), ('translate(176,226)', 'stir fr'), ('translate(278,226)', 'serve fr'),
                         ('translate(207,211)', 'simmer')):
            p, c = by_tr(stage, pre)
            if c is not None: wrap(p, c, cls)
        # a plate travelling from Cook to Serve along the pass
        plate = ET.fromstring('<g class="slide"><g filter="url(#sh1)"><ellipse cx="232" cy="218" rx="12" ry="3.2" fill="#f4ead3"/>'
            '<path d="M223 217q9-14 18 0z" fill="#c9d0cf"/><circle cx="232" cy="203.5" r="2" fill="#8a4f2f"/></g></g>')
        stage.append(plate)
        for pre, cls in (('translate(228,390)', 'shuffle'), ('translate(276,392)', 'shuffle d2'), ('translate(324,390)', 'shuffle d3'),
                         ('translate(137,451)', 'lift'), ('translate(24,30)', 'spin')):
            p, c = by_tr(root, pre)
            if c is not None: wrap(p, c, cls)
    for p in root.iter():
        for c in list(p):
            if c.get('class') == 'sway':
                c.set('class', 'wave')
    return ET.tostring(root, encoding='unicode', short_empty_elements=True)

parts = re.split(r'(<svg class="ph".*?</svg>)', s, flags=re.S)
n = 0
for i, part in enumerate(parts):
    if part.startswith('<svg class="ph"'):
        parts[i] = process_phone(part, n); n += 1
s = ''.join(parts)
s = s.replace('xmlns:ns0', 'xmlns:x').replace('ns0:', '')
caps = [
 'Kitchen. Every piece now has a paper edge, its own shadow on the layer behind, and light from the top left. The wall drifts slowly behind the cooks. The cooks chop, stir and lift, the pot rattles, a plate travels to Serve and the diners shift on their feet.',
 'Pantry. The sheet stands off the kitchen with a thick edge and a shadow cast upward, so it reads as lifted over the scene, which keeps moving behind it.',
 'Banquet war. The stands, domes and bubbles are raised card. The flag and pennants flutter. In the game these shadows would be drawn into the art in advance, so cheap phones stay smooth.']
old = re.findall(r'<figcaption>(.*?)</figcaption>', s, flags=re.S)
for o, c in zip(old, caps): s = s.replace(f'<figcaption>{o}</figcaption>', f'<figcaption>{c}</figcaption>', 1)
open(out, 'w').write(s)
print('phones', n)
