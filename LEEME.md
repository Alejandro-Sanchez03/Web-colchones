# Descanso Completo: web de colchones y canapés (vista previa)

Nombre provisional. Esta carpeta contiene la web completa: calculadora, catálogo, comparador, blog y textos legales.

**No está publicada.** Está configurada para que los buscadores no la indexen (ver `src/datos/sitio.json`, campo `ocultarDeGoogle`).

## 1. Abrirla en tu ordenador

Necesitas Node.js 22 o superior (descárgalo de nodejs.org si no lo tienes).

```
npm install
npm run dev
```

Abre http://127.0.0.1:4321 en el navegador.

Para ver la versión que se publicaría:

```
npm run build
npm run preview
```

El zip no incluye la carpeta `node_modules`: `npm install` la crea.

## 2. Qué hay dentro

| Carpeta o archivo | Para qué sirve |
|---|---|
| `src/datos/sitio.json` | Nombre, correo, titular, dirección pública y el interruptor para ocultar la web a Google |
| `src/datos/productos.json` | Un bloque por modelo, colchones y canapés |
| `src/datos/afiliados.json` | Enlaces de afiliado (vacíos por ahora) |
| `src/content/blog/` | Los 12 artículos, cada uno con sus fuentes |
| `src/content/legal/` | Aviso legal, privacidad, cookies y aviso de afiliados |
| `src/lib/` | Reglas de la calculadora y dibujo del plano |
| `src/pages/` | Cada página de la web |
| `src/styles/global.css` | Colores, tipografía y diseño |
| `tests/` | Pruebas automáticas |
| `FUENTES.md` | Fuentes, fechas y lo que falta por comprobar |

## 3. Cambios habituales

- **Nombre.** Cambia `"nombre"` en `src/datos/sitio.json`. La imagen para compartir (`public/og/default.png`) tiene el nombre escrito dentro: hay que regenerarla o sustituirla.
- **Un producto.** Edita `src/datos/productos.json`.
  - `tipo`: `viscoelastica`, `muelles`, `hibrido`, `latex` (colchones) o `abatible`, `arcon`, `somier` (canapés). Usa `null` si no lo sabes.
  - `apertura`: `lateral`, `frontal` o `null`.
  - Cuando compruebes la ficha oficial, actualiza `fechaConsulta` y `estado`.
- **Un artículo.** Copia un `.md` de `src/content/blog`, cambia la cabecera (`titulo`, `descripcion`, `fecha`, `orden`) y pon al menos dos fuentes con su dirección completa (`https://...`).
- **Datos legales.** Busca `[COMPLETAR]` en `src/content` y `src/pages` (aviso legal, privacidad, contacto, sobre la web).

## 4. Antes de publicar

1. Confirma los datos de cada producto en la web oficial de la marca (lista en `FUENTES.md`).
2. Completa todos los `[COMPLETAR]` y pide revisión legal de los textos. Son plantillas, no asesoramiento.
3. Compra el dominio y elige dónde alojar la web. Cualquier alojamiento de archivos estáticos sirve.
4. Pon la dirección definitiva en `"urlPublica"` de `sitio.json`.
5. Cambia `"ocultarDeGoogle"` a `false`. Así se generan el mapa del sitio (sitemap) y el `robots.txt` para buscadores.
6. Ejecuta `npm run build` y sube la carpeta `dist/`.
7. Da de alta la web en Google Search Console.

**Ojo con el repositorio de GitHub.** `Alejandro-Sanchez03/Web-colchones` figura como público. Si no quieres que cualquiera vea el código antes de publicar, hazlo privado en su configuración. Los cambios de esta sesión están guardados en local y no se han subido.

## 5. Afiliados (cuando te aprueben)

Pega en `src/datos/afiliados.json`, en `plantillaEnlace`, la plantilla que te dé la red de afiliación, dejando `{URL}` donde va la dirección oficial del producto.

Cuando un programa esté activo, sus botones llevan `rel="sponsored"` y el aviso de afiliado. Mientras esté vacío, la web no menciona ninguna comisión.

## 6. Pruebas

```
npm test           # 17 pruebas de la calculadora (lógica)
npm run build
npm run test:web   # recorre todas las páginas en móvil y escritorio, y prueba la calculadora en el navegador
```

Las capturas de la última ejecución quedan en `tests/resultados/`. No se publican.

## GitHub Pages

Cada cambio en la rama `main` se publica solo con `.github/workflows/pages.yml`. Sigue oculta a buscadores mientras `ocultarDeGoogle` sea `true`, pero cualquiera con el enlace puede verla. La primera vez hay que elegir **Settings → Pages → Source: GitHub Actions**.
