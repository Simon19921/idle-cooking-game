// usage: node render.mjs input.html output.png
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
const [,, inp, out] = process.argv;
const html = fs.readFileSync(inp, 'utf8');
const defs = (html.match(/<defs>[\s\S]*?<\/defs>/g) || []).join('');
const title = (html.match(/<h1>([\s\S]*?)<\/h1>/) || [,''])[1];
const phones = [...html.matchAll(/<svg class="ph"[^>]*viewBox="0 0 360 780"[^>]*>([\s\S]*?)<\/svg><figcaption>([\s\S]*?)<\/figcaption>/g)];
const esc = t => t.replace(/&(?!amp;|lt;|gt;|quot;|#)/g,'&amp;');
function wrap(t, n=50){ const w=t.replace(/<[^>]+>/g,'').split(/\s+/); const lines=[]; let l=''; for(const x of w){ if((l+' '+x).trim().length>n){lines.push(l.trim()); l=x;} else l+=' '+x;} if(l.trim())lines.push(l.trim()); return lines; }
let maxLines = 0; phones.forEach(p=>maxLines=Math.max(maxLines, wrap(p[2]).length));
const H = 26+18+24+780+18+maxLines*20+30;
let body = `<rect width="1240" height="${H}" fill="#e4e6e1"/><text x="40" y="52" font-size="20" font-weight="700" font-family="DejaVu Serif" fill="#2b1c18">${esc(title)}</text>`;
phones.forEach((p,i)=>{ const x=40+i*400, y=74;
  body += `<rect x="${x-7}" y="${y-7}" width="374" height="794" rx="36" fill="#191817"/>`;
  body += `<clipPath id="cp${i}"><rect x="${x}" y="${y}" width="360" height="780" rx="30"/></clipPath>`;
  body += `<g clip-path="url(#cp${i})"><svg x="${x}" y="${y}" width="360" height="780" viewBox="0 0 360 780">${p[1]}</svg></g>`;
  wrap(p[2]).forEach((ln,j)=> body += `<text x="${x}" y="${y+780+32+j*20}" font-size="14" font-family="Liberation Sans" fill="#2b1c18">${esc(ln)}</text>`);
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="${H}" viewBox="0 0 1240 ${H}"><defs>${defs.replace(/<\/?defs>/g,'')}</defs>${body}</svg>`;
const r = new Resvg(svg, { fitTo:{mode:'zoom', value:2}, font:{ loadSystemFonts:true, defaultFontFamily:'Liberation Sans' } });
fs.writeFileSync(out, r.render().asPng());
console.log('ok', phones.length, 'phones', H);
