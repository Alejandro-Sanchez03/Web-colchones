# Fuentes, fechas y estado de los datos

Última revisión del contenido: 29 de diciembre de 2026.

## Estado en pocas palabras

- Tres colchones y un canapé tienen datos tomados de la web oficial de su marca, consultada el 29/12/2026: Pikolin Galeón Seaqual, Emma Original, Emma Original Elite+ y el canapé abatible Emma V2. Mostramos su tipo, firmeza, altura (cuando la ficha la indica) y sus medidas oficiales.
- Los seis modelos de Flex siguen pendientes de comprobar. Su web oficial devolvió un error 403 al consultarla desde nuestro entorno. No se ha intentado saltarlo. Sus datos salen de listados de tiendas.
- No mostramos precios. Las fichas oficiales los dan según la medida y las promociones, y no pudimos fijar con seguridad un precio por modelo. Lo que no sabemos aparece como «Consultar en la tienda».
- Las reglas de la calculadora y los artículos del blog se apoyan en guías leídas como resúmenes de búsqueda. Sleep Foundation, OCU, Rtings y Hola no se pudieron abrir. Antes de publicar hay que abrir cada fuente y comprobar la cifra o la frase citada.

## Qué se hizo el 29/12/2026

- Se pidió cambiar la red de la sesión al entorno personal «colchones», que permite los dominios de las marcas. Se aprobó y la sesión lo usó desde entonces.
- Se consultaron la portada y la categoría de colchones de Pikolin, y la ficha de Galeón. Se consultaron las páginas de colchones y camas de Emma, su mapa de sitio público y las fichas de Original, Elite+ y el canapé V2.
- Revisamos los robots.txt de ambas marcas. Pikolin bloquea rutas con parámetros y archivos ocultos; Emma permite el acceso. Las páginas que abrimos no están bloqueadas por ellas.
- Flex: solo hicimos dos peticiones a su portada, que respondió 403. No abrimos sus fichas.
- Retiramos del catálogo tres modelos que no podemos mostrar como oficiales:
  - Pikolin Sigeo: no aparece en la categoría de colchones de Pikolin.
  - Emma Hybrid Premium: no aparece en el mapa de sitio de Emma. Solo se menciona en una comparativa.
  - Pikolin Sensium Adapt-Tech: es un colchón articulado, pensado para bases articuladas. La calculadora no pregunta qué base tiene el usuario, así que no lo recomendaría. Lo sustituimos por Galeón, que no es articulado.
- Sustituimos el canapé «Relax Musa 32», que no aparece en la web oficial de Emma, por el canapé oficial Emma V2.
- Emma Original se clasificaba como muelles. Su ficha dice que combina muelles ensacados con espumas, así que ahora es híbrido.

## Productos (estado a 29/12/2026)

| Producto | Marca | Tipo | Firmeza · altura | Fuente | Estado |
|---|---|---|---|---|---|
| Pikolin Galeón Seaqual | Pikolin | Híbrido (muelles ensacados y viscoelástica) | Media · 28 cm | Ficha oficial de Pikolin | Verificado 29/12/2026 |
| Emma Original | Emma | Híbrido (muelles ensacados y espumas) | Media-blanda · 25 cm | Ficha oficial de Emma | Verificado 29/12/2026 |
| Emma Original Elite+ | Emma | Híbrido (gel, espumas y muelles ensacados) | Media · 27 cm | Ficha oficial de Emma | Verificado 29/12/2026 |
| Canapé abatible Emma V2 | Emma | Abatible (SmartLift) | — | Ficha oficial de Emma | Verificado; apertura sin confirmar |
| Flex Nube | Flex | Espuma viscoelástica (según listados) | — | flex.es (403) | Pendiente |
| Flex Multielástic Visco | Flex | Espuma viscoelástica (según listados) | — | flex.es (403) | Pendiente |
| Canapé abatible Flex Madera 25 | Flex | Abatible (según listados) | — | flex.es (403) | Pendiente |
| Canapé abatible Flex Madera 19 | Flex | Abatible (según listados) | — | flex.es (403) | Pendiente |
| Canapé abatible Flex con apertura lateral | Flex | Abatible (según listados) | Lateral (según el nombre del listado) | flex.es (403) | Pendiente |
| Canapé abatible Flex tejido 3D | Flex | Abatible (según listados) | — | flex.es (403) | Pendiente |

Medidas oficiales: están en el campo `medidas` de `src/datos/productos.json` y salen de los nombres de variante de cada ficha oficial.

Enlaces oficiales usados:
- Pikolin Galeón Seaqual: https://www.pikolin.com/es/colchones/colchon-viscoelastico-de-muelles-ensacados-firmeza-media-y-tejido-seaqual-galeon-cm11801
- Emma Original: https://www.emma-colchon.es/colchones/colchon-emma-original/original/
- Emma Original Elite+: https://www.emma-colchon.es/colchones/colchon-emma-original-elite/
- Canapé abatible Emma V2: https://www.emma-colchon.es/camas/canape-abatible-emma-v2/
- Flex (pendiente): https://www.flex.es/

## Reglas de la calculadora

| Regla | Base | Qué es |
|---|---|---|
| Paso libre de 80 cm en zonas de paso | Guía de accesibilidad de Grupo Puma (PDF): fija 80 cm como ancho mínimo de una zona de paso | Fuente (resumen de búsqueda) |
| Niveles de paso: cómodo (80 cm o más), justo (60–79 cm), estrecho (menos de 60 cm) | Guías de decoración consultadas: entre 56 y 90 cm, con 60 cm como cifra más repetida. Hola: 60–80 cm junto a la cama en habitaciones pequeñas. Decowood: 60–90 cm | Los umbrales son criterio propio |
| Firmeza según el peso: hasta 59 kg, de blanda a media-blanda; de 59 a 104 kg, de media-blanda a media-firme; desde 104 kg, de media-firme a firme | Sleep Foundation: tabla por peso (menos de 130 lb, de 130 a 230 lb y más de 230 lb) | Fuente; el paso a kilos y la escala de 1 a 10 son propios |
| Postura: de lado, algo más blando; boca abajo, algo más firme | Sleep Foundation (resumen de búsqueda) | Fuente; el ajuste de un punto es propio |
| Diferencia de firmeza de 2 puntos o más entre dos personas: muelles | National Mattress y Mattress Stores Los Angeles (resultados de búsqueda) | Criterio propio inspirado en esas guías |
| Calor: la espuma viscoelástica retiene más calor; el látex y los híbridos suelen ser más transpirables | Amerisleep y Rtings (resúmenes de búsqueda) | Fuente (resumen) |
| Peso de 100 kg o más: suma al híbrido y al látex, resta a los muelles tradicionales | — | Criterio propio, sin contrastar |
| Acceso estrecho: colchón enrollable (espuma o látex); con un hueco menor que la cama, canapé en piezas o desmontable | Itemfits (escaleras y ascensor) y Colchón Exprés (colchones enrollados) | Criterio propio basado en esas guías |
| Canapé según lo que se guarda: base fija si no se guarda nada, arcón para ropa, abatible para mucho volumen | El Español: guía para comprar un canapé (orientación general) | Criterio propio |
| Apertura: el lado con más espacio, con al menos 60 cm | — | Criterio propio: confirmar en la ficha del fabricante |
| Presupuesto: solo avisa, no cambia la recomendación | — | Criterio propio |
| Escala de firmeza: cada marca usa sus propias etiquetas | — | Aviso propio, sin fuente |

## Fuentes de cada artículo del blog

- **Cómo medir tu habitación:** Cedreo («cuánto mide una habitación normal»); Hola («medidas mínimas de una habitación con muebles básicos»); Coohom («medidas de una cama de 90»).
- **Paso libre junto a la cama:** Coohom; Decowood (guía de medidas, PDF); Grupo Puma (guía de accesibilidad, PDF).
- **Firmeza del colchón:** Sleep Foundation (firmeza); OCU (firmeza de los colchones).
- **Tipos de colchón:** Sleep Foundation (tipos de colchón); Rtings (tipos de colchón).
- **Colchón para dos personas:** National Mattress (aislamiento del movimiento en pareja); Mattress Stores Los Angeles (muelles ensacados y pareja).
- **Calor al dormir:** Amerisleep (espuma frente a látex); Rtings (tipos de colchón).
- **Tipos de canapé:** El Español (guía para comprar un canapé); Colchón Exprés (somier y productos para todos).
- **Apertura del canapé:** Cedreo (errores al diseñar un dormitorio); El Español (guía para comprar un canapé).
- **Colchón enrollado:** Colchón Exprés (colchones al vacío y enrollados); Colchón Exprés (ventajas de comprar un colchón enrollado).
- **Escaleras y ascensor:** Itemfits (colchón por escaleras); Itemfits (colchón por ascensor).
- **Dormitorio pequeño:** Cedreo (errores al diseñar un dormitorio); Hola (ideas de almacenaje para dormitorios pequeños).
- **Espalda:** OCU (mejor colchón para el dolor de espalda); El Debate (qué colchón es mejor para nuestra espalda).

## Pendiente de comprobar antes de publicar

1. Flex: abrir su web oficial cuando permita el acceso y comprobar sus seis modelos (tipo, medidas, altura y firmeza).
2. Canapé Emma V2: confirmar si se abre por un lado o por los pies. La ficha no lo indica.
3. Precios: no se muestran. Si se quieren mostrar, hay que comprobarlos por medida, con su fecha y con el aviso de que pueden cambiar.
4. Abrir las fuentes del blog y de la calculadora y comprobar lo citado.
5. Revisión legal y fiscal de los textos. Son plantillas, no asesoramiento.
6. Comprobar que «Descanso Completo» no esté registrado como marca. No se ha buscado en registros oficiales, y el nombre es provisional.

## Afiliación (estado)

- Flex, Emma y Pikolin: pendientes de alta en Awin. Sin cuenta ni enlaces activos.
- Amazon: más adelante.
- Comisiones: ninguna activa. La web lo dice así en el aviso de afiliados.

## Medios

- Vídeo de portada (`public/media/hero.mp4` y `hero.webm`) y su imagen de reserva (`hero-poster.jpg`): creados para esta web con un script propio. Sin música, sin personas y sin material de terceros.
- Imagen para compartir (`public/og/default.png`): diseño propio con el nombre provisional.
- Ilustraciones de colchones y canapés: dibujos propios. No representan modelos concretos ni se presentan como el producto.
- No hay fotos de marcas. No hay vídeos de YouTube ni iframes externos.

## Fotos de ambiente

Todas permiten uso comercial. Se descargaron de Wikimedia Commons el 30/12/2026, porque las páginas de Unsplash y Pexels bloquean las consultas automáticas. Las que tienen licencia CC0 salieron de Unsplash. Ninguna muestra un producto del catálogo. Los autores se citan también en la página «Créditos de las fotos» de la web.

| Archivo | Autor | Licencia | Enlace | Cambios |
|---|---|---|---|---|
| `noche` | Viktoria Hall-Waldhauser | CC0 | https://commons.wikimedia.org/wiki/File:Bedroom_window_(Unsplash).jpg | Recortada y comprimida. Virada a tonos azules para simular la noche. |
| `almohadas` | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Modern_bedroom_design_featuring_colorful_headboard_and_plush_pillows_in_a_contemporary_setting.jpg | Recortada y comprimida. |
| `cama-turquesa` | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Cozy_bedroom_with_a_large_bed_and_simple_decor_in_a_modern_home.jpg | Recortada y comprimida. |
| `dos-camas` | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Modern_double_bed_in_a_decorated_hotel_room.jpg | Recortada y comprimida. |
| `gato` | Linh Nguyen | CC0 | https://commons.wikimedia.org/wiki/File:Catnap_(Unsplash).jpg | Recortada y comprimida. |
| `brazo` | Elizabeth Lies | CC0 | https://commons.wikimedia.org/wiki/File:Stockholm,_Sweden_(Unsplash_PIQCA1ReSgU).jpg | Recortada y comprimida. |
| `cabecero` | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Modern_bedroom_design_with_wooden_mountain_headboard_in_cozy_space.jpg | Recortada y comprimida. |
| `cama-deshecha` | Bekah Russom | CC0 | https://commons.wikimedia.org/wiki/File:Bekah_Russom_2017-04-02_(Unsplash).jpg | Recortada y comprimida. |
| `manana` | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Cozy_bedroom_with_two_beds_window_and_wall_art_in_a_simple_setting.jpg | Recortada y comprimida. |
