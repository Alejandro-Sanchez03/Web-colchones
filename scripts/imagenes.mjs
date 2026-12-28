// Prepara imágenes (varios tamaños, WebP) y las de compartir en redes.  Uso: node scripts/imagenes.mjs <carpeta con los PNG>
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const de = process.argv[2]; fs.mkdirSync('public/img', { recursive: true }); fs.mkdirSync('public/compartir', { recursive: true });
for (const f of fs.readdirSync(de).filter((x) => /^[a-z-]+\.png$/.test(x))) {
  const n = path.basename(f, '.png'), i = await (/^(capas-|comparacion)/.test(n) ? sharp(path.join(de, f)).linear(1.22, -26).modulate({ saturation: 1.35 }) : sharp(path.join(de, f))).toBuffer();
  for (const w of [480, 960, 1280]) await sharp(i).resize(w).webp({ quality: 80 }).toFile(`public/img/${n}-${w}.webp`);
  await sharp(i).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/compartir/${n}.jpg`);
}
await sharp('public/icono.svg', { density: 600 }).resize(180, 180).flatten({ background: '#16283c' }).png().toFile('public/icono-180.png');
