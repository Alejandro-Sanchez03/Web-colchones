// Filtros de los listados de colchones y canapés. Todo ocurre en el navegador; no se guarda nada.
// Cada control tiene data-filtro="tipo|marca|apertura" y cada tarjeta tiene data-tipo, data-marca y data-apertura.
export function iniciarFiltros(raiz = document) {
  const tarjetas = [...raiz.querySelectorAll('[data-filtrable]')];
  const controles = [...raiz.querySelectorAll('[data-filtro]')];
  const recuento = raiz.querySelector('[data-recuento]');
  const limpiar = raiz.querySelector('[data-limpiar]');
  if (!tarjetas.length) return;

  const aplicar = () => {
    const activos = controles.map((c) => [c.dataset.filtro, c.value]).filter(([, valor]) => valor !== 'todos');
    let visibles = 0;
    tarjetas.forEach((t) => {
      const cumple = activos.every(([clave, valor]) => t.dataset[clave] === valor);
      t.hidden = !cumple;
      if (cumple) visibles += 1;
    });
    if (recuento) {
      const sufijo = tarjetas.length === 1 ? 'producto' : 'productos';
      recuento.textContent = `Mostrando ${visibles} de ${tarjetas.length} ${sufijo}`;
    }
    raiz.querySelector('[data-sin-resultados]')?.toggleAttribute('hidden', visibles > 0);
  };

  controles.forEach((c) => c.addEventListener('change', aplicar));
  limpiar?.addEventListener('click', () => {
    controles.forEach((c) => {
      c.value = 'todos';
    });
    aplicar();
  });
  aplicar();
}
