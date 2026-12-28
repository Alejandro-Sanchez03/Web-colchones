// ─────────────────────────────────────────────────────────────
//  LAS REGLAS DE LA CALCULADORA
//  Todo pasa en el navegador de quien la usa. No se guarda ni se envía nada.
//  La comisión de cada tienda NO aparece aquí a propósito: no influye en el orden.
// ─────────────────────────────────────────────────────────────
import { FIRMEZAS } from './etiquetas.mjs';

export const REGLAS = {
  margenCanape: 5,      // cm que suele sobresalir la base respecto al colchón (estimación nuestra)
  cabecero: 8,          // cm de fondo de un cabecero sencillo (estimación nuestra)
  pasoComodo: 70,       // cm a cada lado
  pasoMinimo: 60,       // cm a cada lado (Idealista: de 60 a 70 como mínimo)
  piesMinimo: 50,       // cm a los pies (¡HOLA!: 50 como mínimo)
  piesAbrirFrontal: 60, // cm para ponerse delante y abrir por los pies (estimación nuestra)
  anchoMaxLateral: 105, // cm: la apertura lateral se fabrica hasta ese ancho (Colchón Exprés)
};
export const MEDIDAS = ['90x190', '90x200', '105x190', '105x200', '135x190', '135x200', '140x190', '140x200', '150x190', '150x200', '160x190', '160x200', '180x190', '180x200', '200x200'];
const partes = (m) => m.split('x').map(Number);

/** Comprueba una medida de cama en una habitación (cm). ancho = pared del cabecero; largo = pared contraria. */
export function encaje(medida, hab) {
  const [a, l] = partes(medida);
  const R = REGLAS, bw = a + R.margenCanape, bl = l + R.margenCanape + R.cabecero;
  const opciones = [];
  for (const girada of hab.fija ? [false] : [false, true]) {
    const W = girada ? hab.largo : hab.ancho, L = girada ? hab.ancho : hab.largo;
    const pies = L - bl, libre = W - bw;
    if (pies < 0 || libre < 0) continue;
    for (const pared of [false, true]) {
      const izq = pared ? 0 : libre / 2, der = pared ? libre : libre / 2;
      const lado = Math.max(izq, der);
      let nivel;
      if (pies < R.piesMinimo || lado < R.pasoMinimo) nivel = 1;
      else if (pared) nivel = 2;
      else nivel = izq >= R.pasoComodo && pies >= R.piesAbrirFrontal ? 4 : 3;
      opciones.push({ medida, girada, pared, W, L, bw, bl, izq, der, pies, nivel, holgura: Math.min(pies, lado) });
    }
  }
  if (!opciones.length) return { medida, nivel: 0, bw, bl };
  // a igualdad de nivel, se prefiere la orientación que ha escrito la persona y luego la más holgada
  opciones.sort((x, y) => y.nivel - x.nivel || x.girada - y.girada || y.holgura - x.holgura);
  return opciones[0];
}
export const NIVELES = {
  0: 'No cabe',
  1: 'Entra, pero sin paso suficiente',
  2: 'Cabe pegada a una pared',
  3: 'Cabe con el paso justo',
  4: 'Cabe con comodidad',
};

export function elegirMedida(d) {
  const todas = MEDIDAS.map((m) => encaje(m, d));
  if (d.medida && d.medida !== 'auto') return { elegida: encaje(d.medida, d), todas };
  const min = d.personas === 2 ? 135 : 90, max = d.personas === 2 ? 200 : 150;
  const utiles = todas.filter((e) => { const a = partes(e.medida)[0]; return a >= min && a <= max && e.nivel >= 2 && a !== 140; });
  if (!utiles.length) {
    const algo = todas.filter((e) => partes(e.medida)[0] >= min && e.nivel >= 1).sort((a, b) => partes(a.medida)[0] - partes(b.medida)[0]);
    return { elegida: algo[0] || todas.find((e) => partes(e.medida)[0] >= min), todas };
  }
  // primero el nivel de comodidad y, dentro de él, la que más se acerca a 150 para dos o a 105 para una
  const ideal = d.personas === 2 ? 150 : 105;
  const nota = (e) => { const [a, l] = partes(e.medida); return (d.personas === 2 && e.nivel === 2 ? -40 : e.nivel * 10) - Math.abs(a - ideal) / 3 + (l === 190 ? 1 : 0); };
  utiles.sort((a, b) => nota(b) - nota(a));
  return { elegida: utiles[0], todas };
}

const POSTURA = { lado: 2.7, arriba: 4, abajo: 4.5, varias: 3.6 };
export const POSTURAS = { lado: 'de lado', arriba: 'boca arriba', abajo: 'boca abajo', varias: 'cambiando de postura' };

export function firmezaDe(p) {
  let n = POSTURA[p.postura] ?? 3.6;
  const kg = p.peso;
  if (kg) n += kg < 60 ? -0.6 : kg <= 80 ? 0 : kg <= 100 ? 0.6 : 1.1;
  return Math.max(2, Math.min(6, n));
}

export function firmezaGrupo(personas) {
  const f = personas.map(firmezaDe);
  const media = f.reduce((a, b) => a + b, 0) / f.length;
  const dif = Math.max(...f) - Math.min(...f);
  return { valor: media, etiqueta: FIRMEZAS[Math.round(media)], porPersona: f.map((x) => FIRMEZAS[Math.round(x)]), dif };
}

export function tipoColchon(d) {
  const motivos = [];
  let tipos;
  if (d.calor) { tipos = ['ensacado', 'hibrido', 'continuo']; motivos.push('Los núcleos de muelles se ventilan mejor que los de espuma, según la OCU.'); }
  if (d.personas === 2) {
    tipos = ['ensacado', 'hibrido'];
    motivos.push('Con muelles ensacados cada muelle trabaja por separado y se nota menos cuando la otra persona se mueve.');
  }
  if (!tipos) { tipos = ['ensacado', 'hibrido', 'visco', 'espuma', 'continuo']; motivos.push('Durmiendo una sola persona y sin pasar calor, puedes elegir entre muelles y espuma: manda la firmeza.'); }
  return { tipos, motivos };
}

export function tipoCanape(d, e) {
  const R = REGLAS, ancho = partes(e.medida)[0], motivos = [];
  let apertura = 'frontal', tapa = 'unica', aviso = null;
  if (e.pies < R.piesAbrirFrontal || (ancho <= R.anchoMaxLateral && e.pared)) {
    if (ancho <= R.anchoMaxLateral && Math.max(e.izq ?? 0, e.der ?? 0) >= R.pasoMinimo) {
      apertura = 'lateral';
      motivos.push('Junto a la pared o con pocos centímetros a los pies, es más cómodo abrir desde el lado libre.');
    } else if (e.pies < R.piesAbrirFrontal) {
      aviso = `A los pies quedan unos ${Math.round(Math.max(0, e.pies))} cm y la apertura lateral no suele fabricarse en camas de más de ${R.anchoMaxLateral} cm. Te costará abrir el canapé: plantéate una cama más pequeña o un somier.`;
    }
  }
  if (apertura === 'frontal' && !aviso) motivos.push('Tienes sitio a los pies para ponerte delante y levantar la tapa.');
  if (apertura === 'frontal' && ancho >= 150 && (d.acceso !== 'facil' || (d.personas === 2 && ancho >= 160))) {
    tapa = 'doble';
    motivos.push(d.acceso !== 'facil' ? 'Con dos tapas las piezas grandes son más estrechas y pasan mejor por la escalera o el ascensor.' : 'Con dos tapas cada persona abre su lado y levanta menos peso.');
  }
  const util = d.guardar.includes('maletas') || d.guardar.includes('cajas') ? 30 : d.guardar.length ? 25 : 0;
  if (util === 30) motivos.push('Para maletas o cajas busca unos 30 cm útiles o más. Mide las tuyas: es la altura interior la que cuenta, no la exterior.');
  else if (util === 25) motivos.push('Para ropa y mantas basta un hueco normal. Compara la altura útil, no la exterior.');
  return { apertura, tapa, util, motivos, aviso };
}

export function conjuntos(d, e, colchones, canapes) {
  const f = firmezaGrupo(d.gente), t = tipoColchon(d), k = tipoCanape(d, e), m = e.medida;
  const sinCanape = d.canape === false;
  const puntosColchon = (c) => {
    const por = []; let s = 50;
    const dist = Math.abs((c.firmeza ?? f.valor + 0.8) - f.valor);
    s -= dist * 13;
    if (c.firmeza && dist <= 0.75) por.push(`Su firmeza (${FIRMEZAS[c.firmeza].toLowerCase()}) se acerca a la orientación que te sale.`);
    else if (c.firmeza) por.push(`Es ${c.firmeza > f.valor ? 'algo más firme' : 'algo más mullido'} de lo que te sale como orientación. Pruébalo si puedes.`);
    else por.push('La marca no publica una firmeza clara: pregúntala.');
    if (t.tipos.includes(c.tipo)) { s += d.personas === 2 || d.calor ? 12 : 3; if (d.personas === 2 && (c.tipo === 'ensacado' || c.tipo === 'hibrido')) por.push('Lleva muelles ensacados, que transmiten menos el movimiento.'); else if (d.calor) por.push('Su núcleo de muelles se ventila mejor que uno de espuma.'); }
    if (d.calor && c.fresco) { s += 7; por.push('La marca destaca su funda fresca o su ventilación.'); }
    if (d.calor && (c.tipo === 'visco' || c.tipo === 'espuma')) s -= 8;
    if (d.acceso !== 'facil' && c.enrollado) { s += 10; por.push('Llega enrollado, así que sube mejor por sitios estrechos.'); }
    return { s, por };
  };
  const puntosCanape = (c) => {
    const por = []; let s = 0;
    if (c.tapa === k.tapa) { s += 6; if (c.tapa === 'doble') por.push('Tiene dos tapas independientes.'); }
    if (k.util && c.util) {
      if (c.util >= k.util) { s += 8; por.push(`Ofrece ${c.util} cm útiles de altura.`); } else { s -= 10; por.push(`Solo tiene ${c.util} cm útiles: justo para lo que quieres guardar.`); }
    } else if (c.util) por.push(`Ofrece ${c.util} cm útiles de altura.`);
    else por.push('La altura útil no consta: pregúntala antes de comprar.');
    if (c.apertura === 'electrica') s -= 4;
    if (c.montaje) por.push('Montaje incluido, según la marca.');
    return { s, por };
  };
  const cs = colchones.filter((c) => c.precios[m] != null).map((c) => ({ c, ...puntosColchon(c), precio: c.precios[m] }));
  const ks = sinCanape ? [{ c: null, s: 0, por: [], precio: 0 }] : canapes.filter((c) => c.precios[m] != null).map((c) => ({ c, ...puntosCanape(c), precio: c.precios[m] }));
  const pares = [];
  for (const a of cs) for (const b of ks) pares.push({ colchon: a.c, canape: b.c, precio: Math.round((a.precio + b.precio) * 100) / 100, puntos: a.s + b.s, motivos: [...a.por, ...b.por], precios: [a.precio, b.precio] });
  const minimo = pares.length ? Math.min(...pares.map((p) => p.precio)) : null;
  const dentro = pares.filter((p) => !d.presupuesto || p.precio <= d.presupuesto).sort((a, b) => b.puntos - a.puntos || a.precio - b.precio);
  const salida = [];
  if (dentro.length) {
    const mejor = { ...dentro[0], titulo: 'El que mejor encaja con tus respuestas' }; salida.push(mejor);
    const decentes = dentro.filter((p) => p.puntos >= mejor.puntos - 22 && p.colchon.id !== mejor.colchon.id);
    const barato = decentes.slice().sort((a, b) => a.precio - b.precio || b.puntos - a.puntos)[0];
    if (barato) salida.push({ ...barato, titulo: barato.precio < mejor.precio ? 'La alternativa más barata' : 'Otra opción parecida' });
    const nuevo = (p) => !salida.some((x) => x.colchon.id === p.colchon.id);
    const otro = dentro.find((p) => nuevo(p) && p.canape && p.canape.id !== mejor.canape.id && p.colchon.tipo !== mejor.colchon.tipo && p.puntos >= mejor.puntos - 20)
      || dentro.find((p) => nuevo(p) && (p.colchon.marca !== mejor.colchon.marca || p.colchon.tipo !== mejor.colchon.tipo) && p.puntos >= mejor.puntos - 26) 
      || dentro.find((p) => nuevo(p) && p.puntos >= mejor.puntos - 26);
    if (otro) salida.push({ ...otro, titulo: otro.colchon.tipo !== mejor.colchon.tipo ? 'Para probar otro tipo de colchón' : 'Otra opción para comparar' });
  }
  const soloColchon = !dentro.length && !sinCanape ? cs.filter((a) => a.precio <= d.presupuesto).sort((a, b) => b.s - a.s || a.precio - b.precio).slice(0, 3).map((a) => ({ colchon: a.c, precio: a.precio, motivos: a.por })) : [];
  return { firmeza: f, tipo: t, canape: k, propuestas: salida, minimo, soloColchon };
}

export function calcular(d, colchones, canapes) {
  const { elegida, todas } = elegirMedida(d);
  const cabe = elegida.nivel >= 2;
  const r = conjuntos(d, elegida, colchones, canapes);
  if (!cabe) r.propuestas = [], (r.soloColchon = []);
  const alternativas = todas.filter((e) => e.nivel >= 2 && e.medida !== elegida.medida).sort((a, b) => partes(b.medida)[0] - partes(a.medida)[0]);
  return { encaje: elegida, todas, cabe, alternativas, ...r };
}

/** Enlace para compartir: solo medidas de la habitación y de la cama. Nunca peso, postura ni presupuesto. */
export function aEnlace(d) { return `largo=${d.largo}&ancho=${d.ancho}&cama=${d.medida || 'auto'}&personas=${d.personas}`; }
export function deEnlace(texto) {
  const p = new URLSearchParams(texto.replace(/^[#?]/, '')), r = {};
  const n = (k) => { const v = Number(p.get(k)); return v >= 150 && v <= 1200 ? v : null; };
  if (n('largo')) r.largo = n('largo');
  if (n('ancho')) r.ancho = n('ancho');
  if (p.get('cama') === 'auto' || MEDIDAS.includes(p.get('cama'))) r.medida = p.get('cama');
  if (['1', '2'].includes(p.get('personas'))) r.personas = Number(p.get('personas'));
  return r;
}
