# Web de colchones y canapés

Nombre provisional: **Cabe tu cama**. La web está oculta a Google y sin publicar.

## Qué tocar y dónde

| Quiero… | Archivo |
|---|---|
| Cambiar el nombre, el correo o el dominio | `src/config.mjs` |
| Rellenar los datos legales | `src/config.mjs` (apartado `titular`) |
| Que Google la muestre | `src/config.mjs`, poner `visibleEnGoogle: true` |
| Poner los enlaces de afiliado | `src/data/afiliados.mjs` |
| Cambiar precios o productos | `src/data/colchones.json` y `src/data/canapes.json` |
| Cambiar un artículo | `src/content/blog/` |
| Cambiar los textos legales | `src/content/legal/` |
| Cambiar las reglas de la calculadora | `src/lib/calculo.mjs` |

Al cambiar un precio, cambia también su fecha en `consultado`. Si cambias todos, actualiza `preciosConsultados` en `src/config.mjs`.

## Antes de publicar

1. Completar los `[COMPLETAR]` y quitar la palabra «Borrador» de los textos legales tras revisarlos.
2. Poner el dominio en `url`.
3. Revisar los precios: Emma anunciaba una promoción hasta el 4 de enero de 2027.
4. Poner `visibleEnGoogle: true`.

## Abrirla en un ordenador

Hace falta [Node](https://nodejs.org) 22 o superior.

```
npm install
npm run dev
```

## Comprobar que todo funciona

```
npm test                    # reglas de la calculadora y datos
npm run build
node pruebas/web.mjs        # recorre todas las páginas (necesita Google Chrome)
```

`node scripts/vista-previa.mjs` crea en `vista/` una copia que se puede abrir desde cualquier carpeta de un alojamiento.

## Imágenes

Todas son escenas 3D propias hechas con Blender. Los archivos para rehacerlas están en `escenas/`.
