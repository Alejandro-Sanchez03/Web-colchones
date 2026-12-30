// Ayudas para productos y enlaces de afiliado. Se usan al construir la web (no en el navegador).
export function enlaceProducto(producto, programas) {
  const programa = programas.find((p) => p.marca === producto.marca);
  const plantilla = (programa?.plantillaEnlace || '').trim();
  if (plantilla.includes('{URL}')) {
    return { href: plantilla.replace('{URL}', encodeURIComponent(producto.fuenteOficial)), afiliado: true };
  }
  return { href: producto.fuenteOficial, afiliado: false };
}

// Texto del botón de la tienda: si solo tenemos la portada de la marca, no prometemos un precio.
export const enlazaAPortada = (producto) => new URL(producto.fuenteOficial).pathname === '/';

export function textoTienda(producto) {
  return enlazaAPortada(producto) ? `Ir a la web de ${producto.marca}` : `Ver precio en ${producto.marca}`;
}

export function hayProgramasActivos(programas) {
  return programas.some((p) => (p.plantillaEnlace || '').includes('{URL}'));
}

export function fichaRuta(producto) {
  return `/${producto.categoria === 'colchon' ? 'colchones' : 'canapes'}/${producto.id}/`;
}

export function fechaEspanola(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function precioTexto(producto) {
  if (!producto.precio) return 'Consultar en la tienda';
  const importe = producto.precio.importe.toLocaleString('es-ES', { minimumFractionDigits: 2 });
  return `${importe} € (consultado el ${fechaEspanola(producto.precio.fecha)}; puede cambiar)`;
}

export const ETIQUETA_TIPO = {
  viscoelastica: 'Espuma viscoelástica',
  muelles: 'Muelles',
  hibrido: 'Híbrido',
  latex: 'Látex',
  abatible: 'Abatible',
  arcon: 'Arcón con cajones',
  somier: 'Somier',
};

export const ETIQUETA_APERTURA = {
  lateral: 'Apertura lateral',
  frontal: 'Apertura frontal (por los pies)',
  cajones: 'Cajones',
};

// Medidas oficiales en una línea: de la primera a la última; si no hay, lo decimos.
export function medidasTexto(producto) {
  if (!producto.medidas) return 'Consultar en la tienda';
  const partes = producto.medidas.replace(/ cm$/, '').split(', ');
  if (partes.length === 1) return `${partes[0]} cm`;
  return `de ${partes[0]} a ${partes[partes.length - 1]} cm`;
}
