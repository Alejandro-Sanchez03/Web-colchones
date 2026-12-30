// Ayudas del blog. Se usan al construir la web.
export const CATEGORIAS = [
  { nombre: 'Medidas', id: 'medidas' },
  { nombre: 'Colchones', id: 'colchones' },
  { nombre: 'Canapés', id: 'canapes' },
  { nombre: 'Dormir mejor', id: 'dormir-mejor' },
];

// 200 palabras por minuto, redondeado hacia arriba.
export function minutosLectura(texto) {
  const palabras = texto.replace(/[|#*_>-]+/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(palabras / 200));
}

// Tres artículos: primero los de la misma categoría.
export function relacionados(actual, todos) {
  const otros = todos.filter((e) => e.id !== actual.id).sort((a, b) => a.data.orden - b.data.orden);
  const mismo = (e) => e.data.categoria === actual.data.categoria;
  return [...otros.filter(mismo), ...otros.filter((e) => !mismo(e))].slice(0, 3);
}

export const fechaLarga = (fecha) => fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
