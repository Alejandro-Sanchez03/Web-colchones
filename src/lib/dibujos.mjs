// Ilustraciones propias. No representan el producto real, solo su tipo y sus proporciones.
const C = Math.cos(Math.PI / 6), Sn = 0.5;
const P = (x, y, z) => [(x - y) * C, (x + y) * Sn - z];
const pol = (pts, fill, extra = '') => `<polygon points="${pts.map((p) => P(...p).map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const caja = (x, y, z, a, l, h, [top, izq, der], extra = '') =>
  pol([[x, y + l, z], [x + a, y + l, z], [x + a, y + l, z + h], [x, y + l, z + h]], izq, extra) +
  pol([[x + a, y, z], [x + a, y + l, z], [x + a, y + l, z + h], [x + a, y, z + h]], der, extra) +
  pol([[x, y, z + h], [x + a, y, z + h], [x + a, y + l, z + h], [x, y + l, z + h]], top, extra);
const tonos = {
  tela: ['#fdfcf9', '#eceae3', '#dcd9d0'], visco: ['#c3d2bd', '#adc0a7', '#97ac91'], espuma: ['#f3e2bd', '#e8d3a5', '#d8c18f'],
  gel: ['#bcd8e8', '#a2c5d9', '#8bb2c8'], base: ['#e8e2d4', '#d9d1bf', '#c8bfab'],
};
const capas = {
  continuo: [['base', 0.08], ['hilo', 0.62], ['espuma', 0.16], ['tela', 0.14]],
  ensacado: [['base', 0.08], ['muelle', 0.62], ['espuma', 0.16], ['tela', 0.14]],
  hibrido: [['base', 0.08], ['muelle', 0.5], ['espuma', 0.12], ['visco', 0.18], ['tela', 0.12]],
  visco: [['espuma', 0.62], ['visco', 0.24], ['tela', 0.14]],
  espuma: [['espuma', 0.84], ['tela', 0.16]],
};
export function dibujoColchon({ tipo, altura, fresco }) {
  const H = (altura || 26) * 1.55, A = 118, L = 160; let z = 0, s = '';
  s += `<ellipse cx="${P(A / 2, L / 2, 0)[0]}" cy="${P(A / 2, L / 2, 0)[1] + 6}" rx="150" ry="74" fill="#16283c" opacity=".08"/>`;
  for (const [n, f] of capas[tipo]) {
    const h = H * f, nn = n === 'visco' && fresco ? 'gel' : n;
    if (n === 'muelle' || n === 'hilo') {
      s += caja(0, 0, z, A, L, h, ['#fff', '#9fb0bd', '#8799a8']);
      const eje = (fn, N) => { for (let i = 0; i < N; i++) { const t = (i + 0.5) / N; const [x, y] = fn(t); if (n === 'muelle') { const r = 4.4, p = P(x, y, z), q = P(x, y, z + h); s += `<rect x="${(p[0] - r).toFixed(1)}" y="${(q[1] + 1.5).toFixed(1)}" width="${r * 2}" height="${(p[1] - q[1] - 3).toFixed(1)}" rx="3.6" fill="#fff" stroke="#8799a8" stroke-width=".8"/>`; } else { const p = P(x, y, z + 2), k = 5, dh = (h - 4) / k; let d = `M${(p[0] - 4).toFixed(1)} ${p[1].toFixed(1)}`; for (let j = 0; j < k; j++) d += `q4 ${(-dh / 2 + 3).toFixed(1)} 8 ${(-dh / 2).toFixed(1)}q-4 ${(-dh / 2 - 3).toFixed(1)} -8 ${(-dh / 2).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="#f4f7f8" stroke-width="1.3"/>`; } } };
      eje((t) => [A * t, L], 10); eje((t) => [A, L * t], 14);
    } else s += caja(0, 0, z, A, L, h, tonos[nn], 'stroke="#fff" stroke-opacity=".55" stroke-width=".7"');
    z += h;
  }
  for (let i = 1; i < 6; i++) { const a = P((A * i) / 6, 4, H), b = P((A * i) / 6, L - 4, H); s += `<path d="M${a.map((n) => n.toFixed(1))}L${b.map((n) => n.toFixed(1))}" stroke="#d8d4c9" stroke-width="1.4"/>`; }
  return `<svg viewBox="-150 -66 268 216" aria-hidden="true" focusable="false">${s}</svg>`;
}
export function dibujoCanape({ tapa, util, patas, apertura, tapizado }) {
  const A = 122, L = 158, pata = patas ? 15 : 0, h = 12 + (util || 28) * 0.95, w = tapizado ? ['#efe9df', '#d5ccbd', '#c4baa9'] : ['#d9b98c', '#c39a69', '#ad8455'];
  let s = `<ellipse cx="${P(A / 2, L / 2, 0)[0]}" cy="${P(A / 2, L / 2, 0)[1] + 6}" rx="152" ry="76" fill="#16283c" opacity=".08"/>`;
  if (patas) for (const [x, y] of [[4, 4], [A - 12, 4], [4, L - 12], [A - 12, L - 12]]) s += caja(x, y, 0, 8, 8, pata, ['#54402c', '#54402c', '#3d2e1f']);
  const z = pata, H = z + h;
  // interior
  s += pol([[0, 0, H], [A, 0, H], [A, L, H], [0, L, H]], '#8a6a45');
  s += pol([[5, 5, z + 4], [A - 5, 5, z + 4], [A - 5, L - 5, z + 4], [5, L - 5, z + 4]], '#eadfce');
  s += pol([[5, 5, z + 4], [A - 5, 5, z + 4], [A - 5, 5, H], [5, 5, H]], '#c7a578') + pol([[5, 5, z + 4], [5, L - 5, z + 4], [5, L - 5, H], [5, 5, H]], '#d4b487');
  s += caja(16, 70, z + 4, 42, 34, h * 0.5, ['#a9bda2', '#93a88c', '#7f9478']) + caja(66, 92, z + 4, 42, 48, h * 0.55, ['#e39a6d', '#cf8353', '#ba7144']);
  s += pol([[0, L, z], [A, L, z], [A, L, H], [0, L, H]], w[1]) + pol([[A, 0, z], [A, L, z], [A, L, H], [A, 0, H]], w[2]);
  const an = (g) => (g * Math.PI) / 180, tapaAb = (x0, x1, g) => { const c = Math.cos(an(g)), q = Math.sin(an(g)); return pol([[x0, 0, H], [x1, 0, H], [x1, L * c, H + L * q], [x0, L * c, H + L * q]], '#f4f1ea', 'stroke="#c9c2b4" stroke-width="1.2"') + pol([[x1, 0, H], [x1, L * c, H + L * q], [x1, L * c - 7 * q, H + L * q + 7 * c], [x1, -7 * q, H + 7 * c]], '#d6cfc1') + pol([[x0, L * c, H + L * q], [x1, L * c, H + L * q], [x1, L * c - 7 * q, H + L * q + 7 * c], [x0, L * c - 7 * q, H + L * q + 7 * c]], '#e6e0d4'); };
  const piston = (x, g) => { const a = P(x, 34, z + 12), b = P(x, 62 * Math.cos(an(g)), H + 62 * Math.sin(an(g))); return `<path d="M${a.map((n) => n.toFixed(1))}L${b.map((n) => n.toFixed(1))}" stroke="#3b444c" stroke-width="3" stroke-linecap="round"/>`; };
  if (tapa === 'doble') s += tapaAb(0, A / 2 - 1.5, 66) + piston(4, 66) + piston(A / 2 - 6, 66) + tapaAb(A / 2 + 1.5, A, 0);
  else s += tapaAb(0, A, 64) + piston(4, 64) + piston(A - 4, 64);
  if (apertura === 'electrica') s += `<g transform="translate(84 92)"><rect x="-9" y="-16" width="18" height="34" rx="6" fill="#16283c"/><circle cx="0" cy="-7" r="4" fill="#ffc64d"/><path d="M-4 5h8M-4 10h8" stroke="#fff" stroke-width="1.6"/></g>`;
  return `<svg viewBox="-160 -158 286 312" aria-hidden="true" focusable="false">${s}</svg>`;
}

/** Plano a escala de la habitación. Se usa en la calculadora y en la portada. */
export function plano(e, k = { apertura: 'frontal', tapa: 'unica' }, opts = {}) {
  if (!e || !e.nivel) return '';
  const { W, L, bw, bl, izq, der, pies, pared } = e, m = 34, cm = (n) => Math.round(n) + ' cm', cab = 8, x = izq, base = bl - cab;
  const fs = Math.max(W, L) / 24, col = { ok: '#2c6e49', justo: '#8a5a00', mal: '#b3261e' };
  const t = (px, py, s, c = '#16283c', a = 'middle', extra = '') => `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" font-size="${fs.toFixed(1)}" fill="${c}" text-anchor="${a}" font-weight="600" ${extra}>${s}</text>`;
  const flecha = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${fs / 8}" marker-start="url(#pf)" marker-end="url(#pf)" color="${c}"/>`;
  let s = `<rect x="0" y="0" width="${W}" height="${L}" fill="#fff" stroke="#16283c" stroke-width="7"/>`;
  for (let i = 50; i < W; i += 50) s += `<path d="M${i} 0V${L}" stroke="#e4e9e0" stroke-width="1"/>`;
  for (let i = 50; i < L; i += 50) s += `<path d="M0 ${i}H${W}" stroke="#e4e9e0" stroke-width="1"/>`;
  const lado = Math.max(izq, der), xl = der >= izq ? x + bw : 0;
  if (k && k.apertura === 'lateral') s += `<rect x="${x + bw}" y="${cab}" width="${Math.min(60, der)}" height="${base}" fill="#ffc64d" opacity=".35"/>`;
  else if (k && pies > 0) s += `<rect x="${x}" y="${bl}" width="${bw}" height="${Math.min(60, pies)}" fill="#ffc64d" opacity=".35"/>`;
  s += `<rect x="${x}" y="0" width="${bw}" height="${cab}" fill="#7d5b38"/><rect x="${x}" y="${cab}" width="${bw}" height="${base}" rx="6" fill="#c39a69"/><rect x="${x + 3}" y="${cab + 2}" width="${bw - 6}" height="${base - 5}" rx="9" fill="#f7f4ec"/>`;
  const n = bw > 125 ? 2 : 1, pw = Math.min(70, (bw - 24) / n - 6);
  for (let i = 0; i < n; i++) s += `<rect x="${x + bw / 2 + (n === 1 ? -pw / 2 : i ? 6 : -pw - 6)}" y="${cab + 12}" width="${pw}" height="36" rx="12" fill="#fff" stroke="#c9d0c3" stroke-width="2"/>`;
  s += `<path d="M${x + 3} ${cab + 66}h${bw - 6}v${base - 78}a9 9 0 0 1 -9 9h${-(bw - 24)}a9 9 0 0 1 -9 -9z" fill="#a9bda2"/>`;
  if (k && k.tapa === 'doble') s += `<path d="M${x + bw / 2} ${cab + 66}V${bl - 6}" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/>`;
  for (const [mx, mw] of [[x - 44, izq], [x + bw + 4, k && k.apertura === 'lateral' ? 0 : der]]) if (mw >= 46) s += `<rect x="${mx}" y="3" width="40" height="36" rx="4" fill="#e0c9a6" stroke="#b9935f" stroke-width="1.5"/><circle cx="${mx + 20}" cy="21" r="10" fill="#ffc64d"/>`;
  s += t(x + bw / 2, cab + base * 0.62, `${opts.medida || e.medida.replace('x', ' × ')}`, '#16283c');
  const yl = cab + base * 0.8, cL = (v) => (v >= 70 ? col.ok : v >= 60 ? col.justo : col.mal);
  for (const [v, a, b] of [[izq, 6, x - 6], [der, x + bw + 6, W - 6]]) if (v >= 18) s += flecha(a, yl, b, yl, cL(v)) + (v >= fs * 3.4 ? t((a + b) / 2, yl - fs * 0.5, cm(v), cL(v)) : t((a + b) / 2, yl - fs * 0.5, Math.round(v), cL(v)));
  const cp = pies >= 60 ? col.ok : pies >= 50 ? col.justo : col.mal;
  if (pies >= 14) s += flecha(x + bw / 2, bl + 6, x + bw / 2, L - 6, cp) + t(x + bw / 2 + fs * 0.6, bl + pies / 2 + fs * 0.35, cm(pies), cp, 'start');
  s += t(W / 2, -fs * 0.7, `${(W / 100).toLocaleString('es-ES')} m`) + `<g transform="translate(${-fs * 0.7} ${L / 2}) rotate(-90)">${t(0, 0, `${(L / 100).toLocaleString('es-ES')} m`)}</g>`;
  const pad = fs * 2.2;
  const desc = `Plano a escala: habitación de ${W} por ${L} centímetros con una cama de ${e.medida.replace('x', ' por ')}. Queda un paso de ${cm(izq)} a la izquierda, ${cm(der)} a la derecha y ${cm(pies)} a los pies.`;
  return `<svg viewBox="${-pad} ${-pad} ${W + pad * 1.4} ${L + pad * 1.4}" role="img" aria-label="${desc}"><defs><marker id="pf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${s}</svg>`;
}
