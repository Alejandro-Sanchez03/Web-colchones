// Lista del comparador: máximo 3 productos, guardada solo en este navegador.
export const MAX = 3;
export const leer = () => { try { const v = JSON.parse(localStorage.getItem('comparador') || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, MAX) : []; } catch { return window.__comp || []; } };
export const guardar = (v) => { window.__comp = v; try { localStorage.setItem('comparador', JSON.stringify(v)); } catch {} };
