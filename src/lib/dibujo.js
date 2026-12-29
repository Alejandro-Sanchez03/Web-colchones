// Dibujo a escala de la habitación y la cama. Solo usa números y textos fijos.
const COLOR_PASO = {
  comodo: '#bfe0c8',
  justo: '#f3dca6',
  estrecho: '#f1c2b5',
  sin_paso: '#e4ddd2',
};

const r = (v) => Math.round(v * 10) / 10;

export function dibujarPlano(medidas, res, { maxAncho = 340, maxAlto = 420 } = {}) {
  const { habitacionLargo: L, habitacionAncho: W, camaAncho: a, camaLargo: b } = medidas;
  const m = 44;
  const escala = Math.min((maxAncho - 2 * m) / W, (maxAlto - 2 * m) / L);
  const s = (cm) => r(cm * escala);
  const ancho = s(W) + 2 * m;
  const alto = s(L) + 2 * m;
  const titulo = `Plano de la habitación de ${W} por ${L} centímetros con una cama de ${a} por ${b} centímetros`;
  let desc;
  if (!res.cabe) {
    desc = `La cama no cabe en la habitación.`;
  } else {
    desc = `Paso libre junto a la cama: ${res.paso} cm. Espacio a los pies: ${res.pie} cm. Nivel: ${res.valorPaso.texto}.`;
  }

  const parts = [];
  parts.push(`<rect x="${m}" y="${m}" width="${s(W)}" height="${s(L)}" fill="#fffdf8" stroke="#2a2623" stroke-width="2"/>`);

  if (res.cabe) {
    const aLo = res.orientacion === 'a_lo_largo';
    const bedW = aLo ? a : b;
    const bedH = aLo ? b : a;
    // Zona de paso lateral
    const side = aLo
      ? { x: m + s(a), y: m, w: s(W - a), h: s(L) }
      : { x: m, y: m + s(a), w: s(W), h: s(L - a) };
    // Zona a los pies
    const foot = aLo
      ? { x: m, y: m + s(b), w: s(W), h: s(L - b) }
      : { x: m + s(b), y: m, w: s(W - b), h: s(a) };
    const colorSide = COLOR_PASO[res.valorPaso.nivel];
    if (res.paso > 0) parts.push(`<rect x="${side.x}" y="${side.y}" width="${side.w}" height="${side.h}" fill="${colorSide}"/>`);
    if (res.pie > 0) parts.push(`<rect x="${foot.x}" y="${foot.y}" width="${foot.w}" height="${foot.h}" fill="#ece5d9"/>`);
    // Cama y cabecero
    parts.push(`<rect x="${m}" y="${m}" width="${s(bedW)}" height="${s(bedH)}" fill="#ffffff" stroke="#1f4f4a" stroke-width="2"/>`);
    const hb = Math.max(4, s(Math.round(b * 0.06)));
    if (aLo) parts.push(`<rect x="${m}" y="${m}" width="${s(a)}" height="${hb}" fill="#1f4f4a"/>`);
    else parts.push(`<rect x="${m}" y="${m}" width="${hb}" height="${s(a)}" fill="#1f4f4a"/>`);
    // Etiquetas de paso y pies
    if (res.paso > 0) {
      const cx = side.x + side.w / 2;
      const cy = side.y + side.h / 2;
      const rot = aLo ? '' : '';
      parts.push(`<text x="${r(cx)}" y="${r(cy)}" text-anchor="middle" font-size="13" font-weight="700" fill="#2a2623">${res.paso} cm</text>`);
      parts.push(`<text x="${r(cx)}" y="${r(cy + 16)}" text-anchor="middle" font-size="11" fill="#2a2623">paso libre${rot}</text>`);
    }
    if (res.pie > 0) {
      parts.push(`<text x="${r(foot.x + foot.w / 2)}" y="${r(foot.y + foot.h / 2 + 4)}" text-anchor="middle" font-size="11" fill="#2a2623">pies ${res.pie} cm</text>`);
    }
  } else {
    parts.push(
      `<rect x="${m}" y="${m}" width="${s(a)}" height="${s(b)}" fill="none" stroke="#a33a2a" stroke-width="2" stroke-dasharray="6 4"/>`,
    );
    parts.push(`<text x="${r(m + s(W) / 2)}" y="${r(m + s(L) / 2)}" text-anchor="middle" font-size="14" font-weight="700" fill="#a33a2a">No cabe</text>`);
  }

  // Cotas: ancho arriba, largo a la izquierda
  parts.push(`<text x="${r(m + s(W) / 2)}" y="${m - 14}" text-anchor="middle" font-size="12" fill="#2a2623">${W} cm</text>`);
  parts.push(
    `<text x="${m - 14}" y="${r(m + s(L) / 2)}" text-anchor="middle" font-size="12" fill="#2a2623" transform="rotate(-90 ${m - 14} ${r(m + s(L) / 2)})">${L} cm</text>`,
  );
  // Escala de 1 metro
  const barra = s(100);
  parts.push(`<rect x="${m}" y="${r(alto - 16)}" width="${barra}" height="4" fill="#2a2623"/>`);
  parts.push(`<text x="${m + barra + 6}" y="${r(alto - 10)}" font-size="11" fill="#2a2623">1 m</text>`);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-labelledby="plano-titulo plano-desc">` +
    `<title id="plano-titulo">${titulo}</title><desc id="plano-desc">${desc}</desc>` +
    parts.join('') +
    `</svg>`
  );
}
