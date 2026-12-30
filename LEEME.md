# Descanso Completo: web de colchones y canapés

Nombre provisional. Esta carpeta contiene la web completa: calculadora, catálogo, comparador, blog y textos legales.

**Está publicada en GitHub Pages, oculta a los buscadores** (ver `src/datos/sitio.json`, campo `ocultarDeGoogle`).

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


## 2. Qué hay dentro

| Carpeta o archivo | Para qué sirve |
|---|---|
| `src/datos/sitio.json` | Nombre, correo, titular, dirección pública y el interruptor para ocultar la web a Google |
| `src/datos/productos.json` | Un bloque por modelo, colchones y canapés |
| `src/datos/afiliados.json` | Enlaces de afiliado (vacíos por ahora) |
| `src/content/blog/` | Los 18 artículos, cada uno con sus fuentes |
| `src/content/legal/` | Aviso legal, privacidad, cookies y aviso de afiliados |
| `src/lib/` | Reglas de la calculadora y dibujo del plano |
| `src/pages/` | Cada página de la web |
| `src/styles/` | Diseño: `marco.css` (colores, letra, menú), `global.css` (botones, cabeceras) y uno por zona |
| `src/datos/fotos.json` y `public/fotos/` | Fotos de ambiente, con autor y licencia |
| `tests/` | Pruebas automáticas |
| `FUENTES.md` | Fuentes, fechas y lo que falta por comprobar |

## 3. Cambios habituales

- **Nombre.** Cambia `"nombre"` en `src/datos/sitio.json`. La imagen para compartir (`public/og/default.png`) tiene el nombre escrito dentro: hay que regenerarla o sustituirla.
- **Un producto.** Edita `src/datos/productos.json`.
  - `tipo`: `viscoelastica`, `muelles`, `hibrido`, `latex` (colchones) o `abatible`, `arcon`, `somier` (canapés). Usa `null` si no lo sabes.
  - `apertura`: `lateral`, `frontal` o `null`.
  - Cuando compruebes la ficha oficial, actualiza `fechaConsulta` y `estado`.
- **Un artículo.** Mira el apartado siguiente.
- **Datos legales.** Busca `[COMPLETAR]` en `src/content` y `src/pages` (correo en aviso legal, privacidad y contacto; ley aplicable en el aviso legal). El correo también va en `src/datos/sitio.json`.

## Añadir un artículo al blog

1. Copia un archivo de `src/content/blog/`. El nombre del archivo será su dirección: `mi-tema.md` sale en `/blog/mi-tema/`. Usa minúsculas, sin tildes ni espacios.
2. Cambia la cabecera, que es lo que va entre las dos líneas `---`:

```
titulo: "Título del artículo"
descripcion: "Una o dos frases. Salen en la lista del blog."
fecha: 2026-12-30
orden: 19
categoria: "Medidas"
foto: "vacia"
enlace:
  frase: "Ya tienes las medidas. Mira qué cama cabe."
  texto: "Abrir la calculadora"
  url: "/calculadora/"
fuentes:
  - texto: "Nombre de la fuente"
    url: "https://..."
  - texto: "Otra fuente"
    url: "https://..."
```

   - `orden`: su sitio en la lista. El más bajo de cada tema sale en grande.
   - `categoria`: `Colchones`, `Canapés`, `Medidas` o `Dormir mejor`.
   - `foto`: el nombre de una foto de `src/datos/fotos.json`.
   - `enlace`: el botón del final. Puede ir a la calculadora, a una ficha o a una comparativa.
   - `actualizado` (opcional): la fecha de la última revisión.
   - `destacado: true` (opcional): lo pone en grande en la portada del blog. Solo uno.
3. Escribe el texto debajo. Cada `## Título` aparece solo en el índice.
4. El tiempo de lectura y los artículos relacionados se calculan solos.
5. Si falta algo en la cabecera, `npm run build` avisa y no publica.

## 4. Antes de abrirla a Google

1. Confirma los datos de cada producto en la web oficial de la marca (lista en `FUENTES.md`).
2. Completa todos los `[COMPLETAR]` y pide revisión legal de los textos. Son plantillas, no asesoramiento.
3. Compra el dominio y elige dónde alojar la web. Cualquier alojamiento de archivos estáticos sirve.
4. Pon la dirección definitiva en `"urlPublica"` de `sitio.json`.
5. Cambia `"ocultarDeGoogle"` a `false`. Así se generan el mapa del sitio (sitemap) y el `robots.txt` para buscadores.
6. Sube los cambios a `main`, o ejecuta `npm run build` y lleva la carpeta `dist/` a otro alojamiento.
7. Da de alta la web en Google Search Console.

**Ojo con el repositorio de GitHub.** `Alejandro-Sanchez03/Web-colchones` es público: cualquiera puede ver el código. Con una cuenta gratuita de GitHub, hacerlo privado apaga la web de GitHub Pages.

## 5. Afiliados (cuando te aprueben)

Pega en `src/datos/afiliados.json`, en `plantillaEnlace`, la plantilla que te dé la red de afiliación, dejando `{URL}` donde va la dirección oficial del producto.

Cuando un programa esté activo, sus botones llevan `rel="sponsored"` y el aviso de afiliado. Mientras esté vacío, la web no menciona ninguna comisión.

## 6. Pruebas

```
npm test           # 34 pruebas de la calculadora (lógica)
npm run build
npm run test:web   # recorre todas las páginas en móvil y escritorio, y prueba la calculadora en el navegador
```

Las capturas de la última ejecución quedan en `tests/resultados/`. No se publican.

## GitHub Pages

Cada cambio en la rama `main` se publica solo con `.github/workflows/pages.yml`. Sigue oculta a buscadores mientras `ocultarDeGoogle` sea `true`, pero cualquiera con el enlace puede verla. La primera vez hay que elegir **Settings → Pages → Source: GitHub Actions**.
