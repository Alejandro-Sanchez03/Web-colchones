import { web, titular } from '../config.mjs';
import { hayAfiliados } from '../data/afiliados.mjs';
import { u } from './util.mjs';
const estado = hayAfiliados
  ? '<blockquote><p>Algunos enlaces de esta web son de afiliado: si compras a través de ellos, podemos recibir una comisión y a ti te cuesta lo mismo.</p></blockquote>'
  : '<blockquote><p>Ahora mismo no hay ningún enlace de afiliado activo. Todos llevan a la página normal de cada marca y no cobramos nada por ellos. Cuando eso cambie, lo diremos aquí y junto a cada botón.</p></blockquote>';
export function preparar(html) {
  const v = { web, titular };
  return html
    .replace(/<p>\{\{estadoAfiliados\}\}<\/p>/g, estado)
    .replace(/\{\{(\w+)\.(\w+)\}\}/g, (_, a, b) => v[a][b])
    .replace(/href="\/(?!\/)/g, `href="${u('/')}`)
    .replace(/<a href="https?:/g, '<a rel="noopener" href="https:')
    .replace(/<table>/g, '<div class="scroll" tabindex="0" role="region" aria-label="Tabla"><table>').replace(/<\/table>/g, '</table></div>');
}
