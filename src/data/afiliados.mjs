// ─────────────────────────────────────────────────────────────
//  ENLACES DE AFILIADO. Este es el único archivo que hay que tocar.
//
//  Mientras no haya nada, los botones llevan a la página normal de la tienda
//  y la web dice que no cobra comisión. En cuanto rellenes una tienda o un
//  producto, el enlace cambia, se marca como publicitario y aparece el aviso.
// ─────────────────────────────────────────────────────────────

// Opción 1 (la cómoda): por tienda. Awin te da dos números:
//   anunciante = el número del programa (Pikolin, Emma…)
//   afiliado   = tu número de cuenta
export const tiendas = {
  Pikolin: { anunciante: '', afiliado: '' },
  Emma: { anunciante: '', afiliado: '' },
};

// Opción 2: pegar el enlace completo de un producto concreto.
//   Ejemplo:  'pikolin-city': 'https://www.awin1.com/…'
export const enlaces = {};

export function enlaceDe(producto) {
  const propio = enlaces[producto.id];
  if (propio) return { href: propio, afiliado: true };
  const t = tiendas[producto.marca];
  if (t && t.anunciante && t.afiliado)
    return {
      href: `https://www.awin1.com/cread.php?awinmid=${encodeURIComponent(t.anunciante)}&awinaffid=${encodeURIComponent(t.afiliado)}&ued=${encodeURIComponent(producto.url)}`,
      afiliado: true,
    };
  return { href: producto.url, afiliado: false };
}

export const hayAfiliados =
  Object.keys(enlaces).length > 0 || Object.values(tiendas).some((t) => t.anunciante && t.afiliado);
