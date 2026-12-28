export const FIRMEZAS = { 1: 'Blanda', 2: 'Media-blanda', 3: 'Media', 4: 'Media-alta', 5: 'Alta', 6: 'Extra firme' };
export const TIPOS = {
  continuo: 'Muelles de hilo continuo',
  ensacado: 'Muelles ensacados',
  hibrido: 'Híbrido (muelles ensacados y espuma)',
  visco: 'Espuma con viscoelástica',
  espuma: 'Espuma',
};
export const TIPOS_CORTOS = { continuo: 'Hilo continuo', ensacado: 'Ensacados', hibrido: 'Híbrido', visco: 'Viscoelástico', espuma: 'Espuma' };
export const APERTURAS = { frontal: 'Frontal, por los pies', lateral: 'Lateral', electrica: 'Frontal con motor', consultar: 'Consultar en la tienda' };
export const NC = 'Consultar en la tienda';
export const firmeza = (n) => FIRMEZAS[n] || NC;
export const euros = (n) =>
  n == null ? NC : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, useGrouping: 'always' }).format(n);
export const medida = (m) => m.replace('x', ' × ');
export const fecha = (f) => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(f + 'T00:00:00Z'));
/** Litros aproximados del hueco. Es un cálculo propio: resta 6 cm de paredes por lado. */
export const litros = (m, util) => {
  if (!util) return null;
  const [a, l] = m.split('x').map(Number);
  return Math.round(((a - 6) * (l - 6) * util) / 1000 / 10) * 10;
};
