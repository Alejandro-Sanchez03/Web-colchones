// Adapta dist/ para servirse desde una carpeta (https://usuario.github.io/REPO/).
// Uso: node scripts/para-pages.mjs /REPO [https://usuario.github.io]
// Solo lo usa la publicación en GitHub Pages. Con dominio propio no hace falta.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = `/${(process.argv[2] || '').replace(/^\/|\/$/g, '')}`;
const origen = (process.argv[3] || '').replace(/\/$/, '').toLowerCase();
if (base === '/') throw new Error('Falta la carpeta, por ejemplo /Web-colchones');

const entradas = readdirSync('dist', { withFileTypes: true });
const nombres = entradas.map((e) => e.name.replace(/[.]/g, '\\$&')).join('|');
// Rutas de la web: tras comilla, lista srcset («480w, »), &quot;, paréntesis de CSS o el origen público.
const rutas = new RegExp(`(["'\`(]|&quot;|w, )/(?=(?:${nombres})(?:[/"'\`)?#&]|$))`, 'g');
const archivos = readdirSync('dist', { recursive: true }).filter((f) => /\.(html|css|js)$/.test(f));
for (const f of archivos) {
  const ruta = join('dist', f);
  let t = readFileSync(ruta, 'utf8').replace(rutas, `$1${base}/`);
  t = t.replace(/href="\/"/g, `href="${base}/"`);
  if (origen) t = t.replaceAll(`"${origen}/`, `"${origen}${base}/`);
  writeFileSync(ruta, t);
}
console.log(`${archivos.length} archivos adaptados a ${base}/`);
