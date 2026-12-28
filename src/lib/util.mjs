const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Dirección interna que respeta la carpeta donde se publique la web. */
export const u = (ruta = '/') => base + ruta;
