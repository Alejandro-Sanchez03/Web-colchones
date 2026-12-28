// Convierte dist/ en una copia con rutas relativas (vista/), para abrirla desde cualquier carpeta o alojamiento.
import fs from 'node:fs'; import path from 'node:path';
const D = 'dist', V = 'vista'; fs.rmSync(V, { recursive: true, force: true }); fs.cpSync(D, V, { recursive: true });
const recorrer = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? recorrer(path.join(d, f.name)) : [path.join(d, f.name)]));
for (const f of recorrer(V)) {
  if (!/\.(html|css|js)$/.test(f)) continue;
  const pre = path.relative(path.dirname(f), V).replaceAll('\\', '/') || '.';
  const rel = (r) => { const [a, h] = r.split('#'); return `${pre}${a}${a.endsWith('/') ? 'index.html' : ''}${h != null ? '#' + h : ''}`; };
  let t = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.html')) {
    t = t.replace(/\b(href|src|poster|data-src)="(\/(?!\/)[^"]*)"/g, (_, a, r) => `${a}="${rel(r)}"`)
      .replace(/srcset="([^"]+)"/g, (_, s) => `srcset="${s.replace(/(^|,\s*)(\/[^\s,]+)/g, (_, c, r) => c + rel(r))}"`)
      .replace(/"ruta":"(\/[^"]*)"/g, (_, r) => `"ruta":"${rel(r)}"`).replace(/const calc = "(\/[^"]*)"/g, (_, r) => `const calc = "${rel(r)}"`);
    if (f === path.join(V, 'index.html')) t = t.replace('</title>', '</title><meta name="claude:search" content="Web para elegir colchón y canapé abatible. Incluye una calculadora que dibuja la habitación a escala, fichas con precios y fecha, filtros, comparador y doce guías.">');
  } else t = t.replace(/url\((["']?)(\/[^)"']+)\1\)/g, (_, q, r) => `url(${q}${rel(r)}${q})`);
  fs.writeFileSync(f, t);
}
console.log(recorrer(V).length, 'archivos en', V);
