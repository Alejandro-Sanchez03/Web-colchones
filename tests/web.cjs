// Pruebas del sitio ya construido (dist/) en un navegador real. Ejecutar con: npm run build && npm run test:web
// Usa Playwright y Chromium. No necesita internet: sirve dist/ en local.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const DIST = path.join(RAIZ, 'dist');
const CAPTURAS = process.env.CAPTURAS_DIR || path.join(RAIZ, 'tests', 'resultados');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const resultados = [];
const registrar = (nombre, ok, detalle = '') => {
  resultados.push({ nombre, ok, detalle });
  if (!ok) console.log(`FALLO: ${nombre}${detalle ? ` -> ${detalle}` : ''}`);
};

function archivoDe(ruta) {
  const p = decodeURIComponent(ruta.split('?')[0].split('#')[0]);
  for (const candidato of [path.join(DIST, p), path.join(DIST, p, 'index.html')]) {
    try {
      if (fs.statSync(candidato).isFile()) return candidato;
    } catch {
      /* no existe */
    }
  }
  return null;
}

function iniciarServidor() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const archivo = archivoDe(req.url || '/');
      if (archivo) {
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
        fs.createReadStream(archivo).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(path.join(DIST, '404.html')).pipe(res);
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

function listarPaginas(dir, base = '') {
  const salida = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const ruta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) salida.push(...listarPaginas(ruta, `${base}/${entrada.name}`));
    else if (entrada.name === 'index.html') salida.push(base === '' ? '/' : `${base}/`);
  }
  return salida;
}

// 1. Carga, metadatos, desbordamiento y errores en móvil y escritorio.
async function pruebaPaginas(browser, base, paginas) {
  registrar('se generan al menos 30 páginas', paginas.length >= 30, `${paginas.length} páginas`);
  for (const vista of [
    { nombre: 'móvil', viewport: { width: 390, height: 844 } },
    { nombre: 'escritorio', viewport: { width: 1366, height: 900 } },
  ]) {
    const ctx = await browser.newContext({ viewport: vista.viewport });
    for (const ruta of paginas) {
      const page = await ctx.newPage();
      const errores = [];
      page.on('pageerror', (e) => errores.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errores.push(m.text());
      });
      const resp = await page.goto(base + ruta, { waitUntil: 'load' });
      const etiqueta = `${ruta} (${vista.nombre})`;
      registrar(`${etiqueta} responde 200`, resp && resp.status() === 200, `estado ${resp && resp.status()}`);
      const meta = await page.evaluate(() => ({
        titulo: document.title,
        descripcion: document.querySelector('meta[name="description"]')?.content || '',
        robots: document.querySelector('meta[name="robots"]')?.content || '',
        h1: document.querySelectorAll('h1').length,
        desbordeHorizontal: document.documentElement.scrollWidth - window.innerWidth,
      }));
      registrar(`${etiqueta} tiene título y descripción`, meta.titulo.length > 3 && meta.descripcion.length > 30, meta.titulo);
      registrar(`${etiqueta} indica noindex mientras la web está oculta`, /noindex/.test(meta.robots), meta.robots);
      registrar(`${etiqueta} sin desbordamiento horizontal`, meta.desbordeHorizontal <= 1, `${meta.desbordeHorizontal}px`);
      registrar(`${etiqueta} tiene un único h1`, meta.h1 === 1, `h1: ${meta.h1}`);
      registrar(`${etiqueta} sin errores de consola`, errores.length === 0, errores.slice(0, 3).join(' | '));
      await page.close();
    }
    await ctx.close();
  }
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  registrar('robots.txt bloquea los buscadores mientras la web está oculta', /Disallow: \//.test(robots), robots.trim());
  const noExiste = await fetch(`${base}/esta-pagina-no-existe/`);
  const cuerpo404 = await noExiste.text();
  registrar('página 404 responde con estado 404 y texto propio', noExiste.status === 404 && cuerpo404.includes('Esta página no existe'), `estado ${noExiste.status}`);
}

// 2. Enlaces internos, recursos locales, textos de alt y frases prohibidas.
async function pruebaEnlacesYRecursos(browser, base, paginas) {
  const ctx = await browser.newContext();
  const rotos = [];
  const faltan = [];
  const sinAlt = [];
  const prohibidas = [];
  const iframes = [];
  for (const ruta of paginas) {
    const page = await ctx.newPage();
    await page.goto(base + ruta, { waitUntil: 'load' });
    const enlaces = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of enlaces) {
      if (!h || h.startsWith('#') || h.startsWith('mailto:') || h.startsWith('http')) continue;
      const sinAncla = h.split('#')[0].split('?')[0];
      if (sinAncla && !archivoDe(sinAncla)) rotos.push(`${ruta} -> ${h}`);
    }
    const recursos = await page.$$eval(
      'img[src], video source[src], video[poster], link[rel="stylesheet"][href], link[rel="icon"][href], script[src]',
      (els) => els.map((e) => e.getAttribute('src') || e.getAttribute('poster') || e.getAttribute('href')),
    );
    for (const r of recursos) if (r && !r.startsWith('http') && !archivoDe(r)) faltan.push(`${ruta} -> ${r}`);
    const imgSinAlt = await page.$$eval('img:not([alt])', (els) => els.length);
    if (imgSinAlt) sinAlt.push(`${ruta}: ${imgSinAlt}`);
    const texto = await page.evaluate(() => document.body.innerText);
    if (/\b(lo hemos probado|hemos probado (el|la|los|las|este|esta|estos|estas)|Planeando)\b/i.test(texto)) prohibidas.push(ruta);
    iframes.push(await page.$$eval('iframe', (els) => els.length));
    await page.close();
  }
  await ctx.close();
  registrar('sin enlaces internos rotos', rotos.length === 0, rotos.slice(0, 5).join('; '));
  registrar('todos los recursos locales existen', faltan.length === 0, faltan.slice(0, 5).join('; '));
  registrar('todas las imágenes tienen texto alternativo', sinAlt.length === 0, sinAlt.join('; '));
  registrar('no aparecen frases de prueba inventadas ni el nombre del proyecto', prohibidas.length === 0, prohibidas.join(', '));
  registrar('no hay iframes de terceros (ni vídeos de YouTube)', iframes.every((n) => n === 0));
}

// 3. Calculadora: catorce casos en el navegador.
const CAMPOS = {
  habitacionLargo: '#habitacionLargo',
  habitacionAncho: '#habitacionAncho',
  camaAncho: '#camaAncho',
  camaLargo: '#camaLargo',
  peso1: '#peso1',
  peso2: '#peso2',
  anchoPaso: '#anchoPaso',
};
const RADIOS = ['personas', 'calor', 'guardar', 'acceso'];
const SELECTS = { postura1: '#postura1', postura2: '#postura2', presupuesto: '#presupuesto' };

const CASOS = [
  {
    nombre: 'Caso normal con los valores de partida',
    valores: {},
    esperar: { cabe: 'Sí, cabe', paso: '170 cm · Cómodo', firmeza: 'Media (5 de 10)', colchon: 'Recomendado: Híbrido (muelles y capas de confort). Alternativa: Muelles.', canape: 'Recomendado: Somier o base fija sin almacenaje', mensaje: 'no tenemos ninguna confirmada en 150×190 cm', conjuntos: 3 },
  },
  {
    nombre: 'Habitación diminuta (200 × 200 cm) con mucho almacenaje',
    valores: { habitacionLargo: 200, habitacionAncho: 200, guardar: 'mucho' },
    esperar: { paso: '50 cm · Estrecho: no recomendable', canape: 'No hay espacio suficiente', mensaje: 'No recomendamos un canapé con apertura' },
  },
  {
    nombre: 'La cama no cabe (habitación de 200 × 140 cm)',
    valores: { habitacionLargo: 200, habitacionAncho: 140 },
    esperar: { cabe: 'No cabe', plano: 'no cabe' },
  },
  {
    nombre: 'Presupuesto muy bajo (menos de 400 €)',
    valores: { presupuesto: 'menos400', guardar: 'mucho' },
    esperar: { aviso: 'No tenemos precios comprobados', conjuntos: 3, textoConjunto: 'Consultar en la tienda' },
  },
  {
    nombre: 'Dos personas con mucha diferencia de peso y postura',
    valores: { personas: 2, peso1: 55, postura1: 'lateral', peso2: 105, postura2: 'boca_arriba', guardar: 'ropa' },
    esperar: { colchon: 'Recomendado: Híbrido', canape: 'Recomendado: Arcón con cajones. Apertura lateral', mensaje: 'Tu base ideal es un arcón con cajones, pero no tenemos ninguna confirmada', conjuntos: 3 },
  },
  {
    nombre: 'Calor al dormir: el látex sale por delante de la espuma',
    valores: { calor: 'si' },
    esperar: { colchon: 'Recomendado: Látex.', mensaje: 'Tu tipo ideal es látex, pero no tenemos ninguno confirmado en 150×190 cm' },
  },
  {
    nombre: 'Medida sin canapé confirmado (160 × 200 cm)',
    valores: { camaAncho: 160, camaLargo: 200, guardar: 'mucho' },
    esperar: { mensaje: 'no tenemos ningún canapé confirmado en 160×200 cm', conjuntos: 0 },
  },
  {
    nombre: 'Medida sin ningún modelo confirmado (170 × 210 cm)',
    valores: { camaAncho: 170, camaLargo: 210, guardar: 'mucho' },
    esperar: { mensaje: 'no tenemos ningún colchón confirmado en 170×210 cm', conjuntos: 0 },
  },
  {
    nombre: 'Acceso estrecho con un hueco menor que la cama',
    valores: { acceso: 'estrecho', anchoPaso: 120, guardar: 'ropa' },
    esperar: { colchon: 'Recomendado: Espuma viscoelástica', aviso: 'pide el canapé en piezas o desmontable' },
  },
  {
    nombre: 'Peso alto y postura boca abajo (habitación de 260 × 240 cm)',
    valores: { habitacionLargo: 260, habitacionAncho: 240, peso1: 115, postura1: 'boca_abajo', guardar: 'ropa' },
    esperar: { paso: '110 cm · Cómodo', firmeza: 'Firme (7 de 10)', colchon: 'Recomendado: Híbrido' },
  },
  {
    nombre: 'La habitación mide lo mismo que la cama',
    valores: { habitacionLargo: 190, habitacionAncho: 150, guardar: 'mucho' },
    esperar: { paso: '0 cm · Sin paso libre', canape: 'No hay espacio suficiente' },
  },
  {
    nombre: 'Dato fuera de rango (largo de 50 cm)',
    valores: { habitacionLargo: 50 },
    esperar: { error: 'El largo de la habitación debe estar entre 100 y 1.500 cm.', sinResultado: true },
  },
  {
    nombre: 'Dos personas: aparecen los datos de la segunda',
    valores: { personas: 2 },
    esperar: { personaDos: true },
  },
  {
    nombre: 'Peso bajo y postura boca arriba (cama más estrecha)',
    valores: { camaAncho: 90, camaLargo: 190, peso1: 50, guardar: 'nada' },
    esperar: { cabe: 'Sí, cabe', firmeza: 'Media-blanda (4 de 10)', plano: 'paso libre' },
  },
];

async function pruebaCalculadora(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  for (const caso of CASOS) {
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.goto(`${base}/calculadora/`, { waitUntil: 'load' });
    for (const [clave, valor] of Object.entries(caso.valores)) {
      if (CAMPOS[clave]) await page.fill(CAMPOS[clave], String(valor));
      else if (SELECTS[clave]) await page.selectOption(SELECTS[clave], String(valor));
      else if (RADIOS.includes(clave)) await page.locator(`input[name="${clave}"][value="${valor}"]`).check({ force: true });
    }
    const leer = async (sel) => ((await page.locator(sel).textContent()) || '').trim();
    const res = {
      cabe: await leer('#r-cabe'),
      paso: await leer('#r-paso'),
      firmeza: await leer('#r-firmeza'),
      planoTexto: (await leer('#plano-texto')).toLowerCase(),
      colchon: await leer('#t-colchon'),
      canape: await leer('#t-canape'),
      avisos: await leer('#avisos'),
      mensaje: await leer('#c-mensaje'),
      conjuntos: await page.locator('#c-lista h4').count(),
      listaConjuntos: await leer('#c-lista'),
      error: await leer('#errores'),
      personaDos: await page.locator('#persona-2').isVisible(),
    };
    const e = caso.esperar;
    const nom = caso.nombre;
    if (e.cabe) registrar(`${nom}: ¿cabe? → ${e.cabe}`, res.cabe.includes(e.cabe), res.cabe);
    if (e.paso) registrar(`${nom}: paso libre → ${e.paso}`, res.paso.includes(e.paso), res.paso);
    if (e.firmeza) registrar(`${nom}: firmeza → ${e.firmeza}`, res.firmeza.includes(e.firmeza), res.firmeza);
    if (e.colchon) registrar(`${nom}: colchón recomendado`, res.colchon.includes(e.colchon), res.colchon);
    if (e.canape) registrar(`${nom}: canapé recomendado`, res.canape.includes(e.canape) || res.mensaje.includes(e.canape), res.canape);
    if (e.aviso) registrar(`${nom}: aviso mostrado`, res.avisos.includes(e.aviso), res.avisos);
    if (e.mensaje) registrar(`${nom}: mensaje de conjuntos`, res.mensaje.includes(e.mensaje), res.mensaje);
    if (e.conjuntos !== undefined) registrar(`${nom}: número de conjuntos = ${e.conjuntos}`, res.conjuntos === e.conjuntos, `hay ${res.conjuntos}`);
    if (e.textoConjunto) registrar(`${nom}: precio sin inventar`, res.listaConjuntos.includes(e.textoConjunto));
    registrar(`${nom}: no recomienda Flex`, !/flex/i.test(res.listaConjuntos + res.mensaje));
    if (e.error) registrar(`${nom}: mensaje de error claro`, res.error.includes(e.error), res.error);
    if (e.sinResultado) registrar(`${nom}: no muestra resultado`, !(await page.locator('#resultado').isVisible()));
    if (e.plano) registrar(`${nom}: plano con texto alternativo`, res.planoTexto.includes(e.plano), res.planoTexto);
    if (e.personaDos) registrar(`${nom}: segunda persona visible`, res.personaDos === true);
    if (e.cabe === 'Sí, cabe') {
      const titulo = await page.locator('#plano svg title').count();
      registrar(`${nom}: el plano a escala tiene título accesible`, titulo === 1);
    }
    registrar(`${nom}: sin errores de script`, errores.length === 0, errores.join(' | '));
    await page.close();
  }

  // Compartir: el enlace va sin peso, postura, calor ni presupuesto, y se abre como resultado compartido.
  const page = await ctx.newPage();
  await page.goto(`${base}/calculadora/`, { waitUntil: 'load' });
  const enlace = await page.inputValue('#enlace');
  const codigo = enlace.split('?r=')[1] || '';
  const datos = JSON.parse(Buffer.from(codigo.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  const claves = Object.keys(datos).join(',');
  registrar('enlace para compartir sin peso, postura, calor ni presupuesto', !/peso|postura|calor|presupuesto/.test(claves), claves);
  await page.goto(enlace, { waitUntil: 'load' });
  registrar('el enlace compartido se abre como resultado compartido', await page.locator('#vista-compartida').isVisible());
  await page.close();

  // Móvil: el formulario y el resultado se leen sin desbordes.
  const movil = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const pm = await movil.newPage();
  await pm.goto(`${base}/calculadora/`, { waitUntil: 'load' });
  await pm.locator('#habitacionLargo').scrollIntoViewIfNeeded();
  const ancho = await pm.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  registrar('calculadora en 360 px sin desbordes', ancho <= 1, `${ancho}px`);
  await movil.close();
  await ctx.close();
}

// 4. Filtros de colchones y canapés.
async function pruebaFiltros(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/colchones/`, { waitUntil: 'load' });
  const visibles = () => page.locator('[data-filtrable]:not([hidden])').count();
  registrar('colchones: sin filtros aparecen 5', (await visibles()) === 5);
  await page.selectOption('#f-tipo', 'viscoelastica');
  registrar('colchones: tipo viscoelástica deja 2', (await visibles()) === 2, `${await visibles()}`);
  await page.selectOption('#f-tipo', 'hibrido');
  registrar('colchones: tipo híbrido deja 3', (await visibles()) === 3, `${await visibles()}`);
  await page.selectOption('#f-marca', 'Pikolin');
  registrar('colchones: híbrido y Pikolin deja 1', (await visibles()) === 1, `${await visibles()}`);
  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  registrar('colchones: quitar filtros vuelve a 5', (await visibles()) === 5);
  await page.selectOption('#f-tipo', 'sin');
  registrar('colchones: sin clasificar no deja ninguno y avisa', (await visibles()) === 0 && (await page.locator('[data-sin-resultados]').isVisible()));
  await page.getByRole('button', { name: 'Quitar filtros' }).click();

  await page.goto(`${base}/canapes/`, { waitUntil: 'load' });
  registrar('canapés: sin filtros aparecen 5', (await visibles()) === 5);
  await page.selectOption('#f-apertura', 'lateral');
  registrar('canapés: apertura lateral deja 1', (await visibles()) === 1, `${await visibles()}`);
  await page.selectOption('#f-apertura', 'sin');
  registrar('canapés: apertura sin confirmar deja 4', (await visibles()) === 4, `${await visibles()}`);
  await ctx.close();
}

// 5. Comparador: hasta tres productos y dirección con la selección.
async function pruebaComparador(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/comparador/?ids=emma-original,flex-nube`, { waitUntil: 'load' });
  registrar('comparador: abre con dos productos desde la dirección', (await page.locator('.comparador-tabla thead th').count()) === 3);
  await page.locator('#lista-checks input[value="flex-madera-25"]').check();
  const total = await page.locator('#lista-checks input').count();
  const bloqueados = await page.locator('#lista-checks input:not(:checked):disabled').count();
  registrar('comparador: con tres elegidos, el resto queda bloqueado', bloqueados === total - 3, `bloqueados: ${bloqueados} de ${total}`);
  registrar('comparador: la dirección recoge la selección', page.url().includes('ids='), page.url());
  registrar('comparador: muestra «Consultar en la tienda» en medidas', (await page.locator('.comparador-tabla').textContent()).includes('Consultar en la tienda'));
  await ctx.close();
}

// 6. Portada, menú, animación de canapés y movimiento reducido.
async function pruebaMedios(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.getByRole('button', { name: '180×200' }).click();
  const dato = await page.locator('.mide__dato').textContent();
  registrar('portada: el dibujo calcula el espacio libre', dato.includes('120 cm') && dato.includes('100 cm'), dato);
  registrar('portada: tres colchones con botón a la tienda', (await page.getByRole('link', { name: /^Ver precio en / }).count()) === 3);
  registrar('portada: sin textos sobre el estado interno', !/vista previa|en preparación|error 403/i.test(await page.locator('body').textContent()));
  await page.goto(`${base}/colchones/emma-original/`, { waitUntil: 'load' });
  registrar('menú: una ficha marca su apartado', (await page.locator('#menu a[aria-current]').textContent()) === 'Colchones');
  const movil = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await movil.goto(`${base}/`, { waitUntil: 'load' });
  registrar('menú móvil: empieza cerrado', !(await movil.locator('#menu').isVisible()));
  await movil.getByRole('button', { name: 'Menú' }).click();
  registrar('menú móvil: se abre con seis apartados', (await movil.locator('#menu a:visible').count()) === 6);
  await movil.keyboard.press('Escape');
  registrar('menú móvil: se cierra con Escape', !(await movil.locator('#menu').isVisible()));
  await movil.close();
  await page.goto(`${base}/canapes/flex-apertura-lateral/`, { waitUntil: 'load' });
  const figura = page.locator('figure[data-animar]');
  await figura.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200);
  registrar('canapé: la animación se reproduce al verla', await figura.evaluate((f) => f.classList.contains('animar')));
  await page.screenshot({ path: path.join(CAPTURAS, 'canape-animacion.png'), fullPage: false });
  await ctx.close();

  const reducido = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
  const pr = await reducido.newPage();
  await pr.goto(`${base}/canapes/flex-apertura-lateral/`, { waitUntil: 'load' });
  const figuraR = pr.locator('figure[data-animar]');
  registrar('movimiento reducido: no hay animación automática', !(await figuraR.evaluate((f) => f.classList.contains('animar'))));
  registrar('canapé: el botón «Ver de nuevo» se lee', (await pr.getByRole('button', { name: 'Ver de nuevo' }).evaluate((b) => getComputedStyle(b).color)) === 'rgb(28, 36, 100)');
  await pr.getByRole('button', { name: 'Ver de nuevo' }).click();
  registrar('movimiento reducido: el botón muestra la apertura sin movimiento', await figuraR.evaluate((f) => f.classList.contains('abierto')));
  await reducido.close();
}

// 7. Blog: los dieciocho artículos y sus fuentes externas.
async function pruebaBlog(browser, base, paginas) {
  const articulos = paginas.filter((p) => p.startsWith('/blog/') && p !== '/blog/');
  registrar('blog: hay 18 artículos', articulos.length === 18, `${articulos.length}`);
  const ctx = await browser.newContext();
  for (const ruta of articulos) {
    const page = await ctx.newPage();
    await page.goto(base + ruta, { waitUntil: 'load' });
    const fuentes = await page.locator('section.fuentes a[href^="https://"]').count();
    registrar(`${ruta}: tiene al menos dos fuentes`, fuentes >= 2, `${fuentes}`);
    const indice = await page.locator('.indice a').count();
    registrar(`${ruta}: índice, foto, botón útil y tres relacionados`, indice >= 3 && (await page.locator('.articulo__foto img').count()) === 1 && (await page.locator('.util a').count()) === 1 && (await page.locator('.relacionados .nota').count()) === 3);
    await page.setViewportSize({ width: 360, height: 800 });
    registrar(`${ruta}: no se ensancha en un móvil pequeño`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.articulo__cuerpo').getBoundingClientRect().right <= innerWidth + 1));
    registrar(`${ruta}: el índice lleva a cada parte`, await page.evaluate(() => [...document.querySelectorAll('.indice a')].every((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))));
    await page.close();
  }
  const p = await ctx.newPage();
  await p.goto(`${base}/blog/`, { waitUntil: 'load' });
  registrar('blog: portada con destacado y los cuatro temas', (await p.locator('.destacado').count()) === 1 && (await p.locator('.tema').count()) === 4);
  registrar('blog: todos los artículos enlazados una vez', new Set(await p.locator('main article a[href^="/blog/"]').evaluateAll((as) => as.map((a) => a.pathname))).size === articulos.length);
  await ctx.close();
}

// 7b. Fichas y comparativa: botón a la tienda y textos limpios.
async function pruebaVenta(browser, base, paginas) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  for (const ruta of paginas.filter((r) => /^\/(colchones|canapes)\/./.test(r))) {
    await page.goto(base + ruta, { waitUntil: 'load' });
    const boton = page.locator('.cabezal--ficha .luz--grande');
    registrar(`${ruta}: botón a la tienda arriba`, (ruta.includes('/flex-') ? /^Ir a la web de Flex$/ : /^Ver precio en (Emma|Pikolin)$/).test((await boton.textContent()).trim()) && /^https:/.test(await boton.getAttribute('href')) && (await boton.boundingBox()).y < 844);
    registrar(`${ruta}: sin textos sobre el estado interno`, !/error 403|nuestro entorno|vista previa/i.test(await page.locator('body').textContent()));
  }
  await page.goto(`${base}/canapes/flex-madera-25/`, { waitUntil: 'load' });
  registrar('Flex: avisa de que el botón lleva a la portada', /lleva a la portada de Flex/.test(await page.locator('.nota-boton').textContent()) && !/Ver precio/.test(await page.locator('main').textContent()));
  await page.goto(`${base}/sobre-la-web/`, { waitUntil: 'load' });
  registrar('sobre la web: dice quién está detrás', /es un proyecto personal gestionado desde Alicante/.test(await page.locator('main').textContent()) && !/COMPLETAR/.test(await page.locator('main').textContent()));
  await page.goto(`${base}/canapes/emma-canape-v2/`, { waitUntil: 'load' });
  registrar('canapé: foto con aviso de que no es el modelo', (await page.locator('.ambiente img').count()) === 1 && /No es este modelo/.test(await page.locator('.ambiente').textContent()));
  await page.goto(`${base}/`, { waitUntil: 'load' });
  registrar('portada: la firmeza no parece un mando deslizante', (await page.locator('.firmeza__escala i.es').count()) === 3 && (await page.locator('.firmeza__linea').count()) === 0);
  for (const ruta of ['/colchones/', '/canapes/']) {
    await page.goto(base + ruta, { waitUntil: 'load' });
    const clases = await page.locator('[data-filtrable]').evaluateAll((els) => els.map((e) => e.className));
    registrar(`${ruta}: primero los que tienen datos de la marca`, clases[0] === 'pieza' && clases.lastIndexOf('pieza') < clases.indexOf('menor'), clases.join());
  }
  await page.goto(`${base}/comparador/emma-original-elite-pikolin-galeon/`, { waitUntil: 'load' });
  const texto = await page.locator('.duelo').textContent();
  registrar('comparativa: seis datos de los tres modelos', ['Firmeza', 'Altura', 'Medidas', 'Prueba', 'Garantía', 'Envío'].every((x) => texto.includes(x)) && texto.includes('No consta') && (await page.locator('.duelo thead a').count()) === 3);
  registrar('comparativa: fecha y tres botones', /30\/12\/2026/.test(await page.locator('main').textContent()) && (await page.locator('.botonera a').count()) === 3);
  await ctx.close();
}

// 8. Capturas para revisar el diseño a mano (no se publican).
async function capturas(browser, base) {
  const vistas = [
    { nombre: 'movil', viewport: { width: 390, height: 844 } },
    { nombre: 'escritorio', viewport: { width: 1366, height: 900 } },
  ];
  const rutas = [
    { ruta: '/', nombre: 'inicio' },
    { ruta: '/calculadora/', nombre: 'calculadora' },
    { ruta: '/colchones/emma-original/', nombre: 'colchon' },
    { ruta: '/comparador/?ids=emma-original,flex-nube', nombre: 'comparador' },
  ];
  for (const vista of vistas) {
    const ctx = await browser.newContext({ viewport: vista.viewport });
    for (const r of rutas) {
      const page = await ctx.newPage();
      await page.goto(base + r.ruta, { waitUntil: 'load' });
      await page.screenshot({ path: path.join(CAPTURAS, `${r.nombre}-${vista.nombre}.png`), fullPage: true });
      await page.close();
    }
    await ctx.close();
  }
}

(async () => {
  if (!fs.existsSync(DIST)) {
    console.log('No existe dist/. Primero ejecuta: npm run build');
    process.exit(1);
  }
  fs.mkdirSync(CAPTURAS, { recursive: true });
  const srv = await iniciarServidor();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const paginas = listarPaginas(DIST);
  try {
    await pruebaPaginas(browser, base, paginas);
    await pruebaEnlacesYRecursos(browser, base, paginas);
    await pruebaCalculadora(browser, base);
    await pruebaFiltros(browser, base);
    await pruebaComparador(browser, base);
    await pruebaMedios(browser, base);
    await pruebaBlog(browser, base, paginas);
    await pruebaVenta(browser, base, paginas);
    await capturas(browser, base);
  } catch (e) {
    registrar('las pruebas se ejecutan hasta el final', false, e.stack || String(e));
  } finally {
    await browser.close();
    srv.close();
  }
  const fallos = resultados.filter((r) => !r.ok);
  console.log(`\nComprobaciones: ${resultados.length}. Correctas: ${resultados.length - fallos.length}. Fallidas: ${fallos.length}.`);
  console.log(`Capturas en: ${CAPTURAS}`);
  process.exitCode = fallos.length ? 1 : 0;
})();
