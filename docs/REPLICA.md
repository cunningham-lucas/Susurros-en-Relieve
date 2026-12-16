# Susurros - tipo TWP: réplica en Shopify de la «Plantilla tipo TWP» de Tiendanube

Rama `shopify-tema-twp`. Tema borrador (no se publica desde acá). Base: el tema Shopify «tipo Rovemira» (Skeleton propio, OS 2.0, sin dependencias), del que se conservan el carrito lateral, `theme.js`, los snippets `plata`, `rov-img`, `rov-icono`, `meta-tags` y los ajustes del carrito.

## Cómo estaba hecho en Tiendanube y cómo quedó acá

En Tiendanube el tema era Ipanema sin tocar, y todo lo propio vivía en bloques «Código» que **armaban la página con JavaScript** sobre el marcado nativo (o lo pisaban con CSS). En Shopify el mismo marcado sale del servidor (Liquid) y el JavaScript solo lo hace andar. Dos clases de CSS:

- **Clases propias (`.ex-*`, `.sdl-*`, `.ed-*`)**: se copiaron tal cual de los bloques, con `tools/twp/build.py` (fuera del tema), a `assets/twp-ficha.css` y `assets/twp-cat.css`. No se editan a mano: llevan la leyenda «GENERADO».
- **Reglas que pisaban marcado de Ipanema** (`#ns-section-…`, `.js-…`, `.product-…`): reescritas a mano con las mismas medidas sobre marcado propio, en `twp-base.css`, `twp-home.css`, `twp-ficha-base.css`, `twp-listados.css`, `twp-paginas.css` y `twp-faq.css`.

## Qué replica cada parte

| Página / pieza | Archivos del tema | Fuente |
|---|---|---|
| Cuenta regresiva roja | `sections/twp-navidad.liquid` | `code_navidad` (header.json publicado 6/12) |
| Barra verde «hasta 40 %» | `sections/twp-anuncio.liquid` | `navigation_bar` + `code_cab1` |
| Encabezado, menú con desplegables, panel de celular, búsqueda | `sections/header.liquid`, `snippets/twp-menu.liquid`, `assets/twp.js` | `code_cab1`, `code_logo_prueba`, `code_hn06` (desplegable), inventario-lienzo |
| Pie | `sections/footer.liquid` | footer.json publicado + inventario-lienzo |
| Inicio (hero, reseñas, 2 productos, beneficios, banda, legado, amado por, cómo se usa, regalo, comparativa, preguntas) | `sections/twp-*.liquid`, `templates/index.json`, `assets/twp-home.css` | `home.html` del 1/12 (textos e imágenes), bloque home y CSS personalizado (medidas) |
| Categorías Embosadores y Clips | `sections/main-collection.liquid`, `snippets/twp-card.liquid`, `snippets/twp-borde-roto.liquid`, `assets/twp-cat.css`, `assets/twp-listados.css` | `embosadores.html`, `clips.html`: bloques `code_cab` (cabecera verde), colección y `code_listados` |
| Todos los productos, lista de categorías, búsqueda | mismas + `sections/main-search.liquid`, `sections/main-list-collections.liquid` | `productos.html`, `busqueda.html`, inventario-lienzo |
| Ficha (todas) | `sections/main-product.liquid`, `snippets/twp-ficha-abajo.liquid`, `snippets/twp-ficha-datos.liquid`, `snippets/twp-disenos.liquid`, `snippets/twp-acordeon.liquid`, `assets/twp-ficha.js`, `assets/twp-ficha.css`, `assets/twp-ficha-base.css` | product.json publicado 6/12: `code_w7sa`, `code_9id3`, `code_stk`, `code_be`, `code_datos`, `code_autor`, `code_ed`; `src/auxiliares/aux-colores.html` |
| Vista previa del sello | `assets/sello-datos.js`, `sello-motor.js`, `sello-mono.js` (copias sin cambios de `src/sellos` y `src/mono`) | `docs/personalizador.md` |
| Carrito lateral y página del carrito | `sections/cart-drawer.liquid`, `sections/main-cart.liquid`, `snippets/cart-contenido.liquid`, `assets/carrito.css`, `assets/theme.js` | el del tema Rovemira (`code_rccart`) |
| Páginas institucionales, contacto, seguimiento | `sections/main-page.liquid`, `assets/twp-paginas.css` | `nosotros/envios/cambios/seguimiento/contacto.html`, `code_hn06`, inventario-lienzo |
| Preguntas frecuentes | `templates/page.preguntas-frecuentes.json` + `sections/twp-faq.liquid` | preguntas del inicio y de las fichas |
| 404 | `sections/main-404.liquid` | inventario-lienzo |

## La ficha

- **Qué ficha se arma**: por `product.type` (`Embosador`, `Embosador iniciales`, `Embosador inicial unica`, `Clip`, `Embosador con tu diseno`, `Gift card`, `Stickers`; otro tipo = ficha simple con selector de variante). **Qué catálogo**: por `product.handle`, en `snippets/twp-ficha-datos.liquid` (único lugar; ahí también están las fotos de las secciones de abajo). Los diseños de cada catálogo están en `snippets/twp-disenos.liquid` (generado desde `datos.js`: los nombres tienen que ser idénticos a los del motor).
- **Datos del pedido** (propiedades de la línea): `Diseño` (código de producción, p. ej. `ORI-02`), `Color`, `Frase superior`, `Nombre`; en monogramas, `Iniciales` en lugar de `Nombre`. En Tiendanube eran `Código`, `Frase`, `Texto` y variantes Diseño/Color: se usan los nombres del brief, iguales a los del tema Rovemira (el carrito los lee). **Avisar a producción del cambio de nombres.**
- **Ediciones**: una tarjeta por variante. Cartel, línea y colores tachados de cada una salen de los bloques «Edición» de `templates/product.json` (se emparejan por el nombre exacto de la variante y por «Se usa en»: embosadores o clips). Embosadores e iniciales llevan las tarjetas tipo Rovemira (`code_ed`): «ELEGIDO POR EL 95% DE LOS CLIENTES» en el de Autor, «EL MAYOR AHORRO» en el Pack y la fila «Envío gratis a toda Argentina». Los clips quedan con el recuadro anterior («El regalo más completo»), como en Tiendanube.
- **Recuadro del Pack**: embosador = de Autor (su precio y tachado) + 75 stickers (pack − de Autor; tachado = tachado del pack − tachado del de Autor) + gift card GRATIS (valor en Configuración del tema). Clip = clip + 50 stickers (pack − clip) + 25 GRATIS. Todo sale de las variantes.
- **Colores**: lista en los ajustes de la sección (7 con «Plata mate»). Tachados por edición: clásico = Plata mate y Plata esmerilada; de Autor y Pack = Blanco crema y Plata esmerilada; clips = Plata esmerilada (y no muestran Plata mate); con tu diseño = Plata esmerilada y Plata mate. Si el color elegido queda tachado al cambiar de edición, vuelve a «Negro clásico».
- **Regalos (oferta original)**: 25 stickers + estuche con todas las ediciones. El ajuste `gift_1_no_en` está vacío en este tema.
- **Cuotas**: línea debajo del botón («3 cuotas sin interés de $X»; 2 en clips; ajustes del tema). Con el descuento por transferencia en 0 no se menciona.

## Qué quedó distinto de Tiendanube y por qué

1. **Diseño, color y frase no son variantes**: son propiedades de la línea (pedido del brief).
2. **Nombres de las propiedades**: los del brief (ver arriba).
3. **Plazo**: «14 días corridos» en todos los textos (los HTML del 1/12 decían «hábiles»; decisión del 8/12 según el brief).
4. **Sin precio «con transferencia»** en tarjetas y fichas (ajuste en 0; al subirlo vuelve en la ficha).
5. **Precios vigentes** (los del brief), barra «hasta 40 %» y tres ediciones, en lugar de lo que muestran los HTML del 1/12.
6. **Seguí tu pedido**: Tiendanube tenía un buscador de pedidos propio; Shopify no. La página explica el mail de seguimiento y ofrece «Ver mis pedidos» (si la tienda tiene cuentas) y «Escribinos».
7. **Galería de la ficha**: un cuadro 1:1 con miniaturas (como el modo `ex-cf` de Tiendanube); en celular se desliza con el dedo. Las fotos animadas (WebP «así marca el relieve») ya no se reemplazan por nombre de foto: si se quieren, se suben como medio del producto.
8. **Tarjetas de producto del inicio**: sin estrellas ni cantidad de reseñas (no hay app de reseñas conectada; no se inventan cifras).
9. **Reseñas**: las del inicio son bloques del tema (las 6 del HTML, tal cual). El «widget de reseñas» del final del inicio y de las fichas (Avala) no está: era de una app de Tiendanube.
10. **Tipografías alojadas en el tema** (antes Google Fonts). El motor del sello sigue pidiendo a Google las fuentes de los pocos diseños sans y las de los monogramas, como en Tiendanube.
11. **Fuera**: Mi cuenta, cupón CLIP y su pop-up, landing de clips con descuento, calculadora de envío, medios de envío y logos de Tiendanube en el pie, aviso de cookies de Tiendanube.
12. **Carrito**: es el del tema Rovemira (pedido del brief). Se le sumó que los clips muestren «25 stickers dorados» en «+ Regalos incluidos» y la descripción del Pack regalo del clip.
13. **Menú de celular**: panel con subpaneles deslizantes como el lienzo; sin «Iniciar sesión». Suma un campo de búsqueda (en Tiendanube el celular no tenía búsqueda).
14. **Cifras heredadas** que conviene revisar antes de publicar: «50.000 +», «más de 200 diseños», «ELEGIDO POR EL 95% DE LOS CLIENTES» (el propio bloque de Tiendanube lo marcaba «sin respaldo en esta tienda»).

## Cómo se configura

- **Configuración del tema**: logo, verde de marca, producto principal (a dónde llevan los botones del inicio; si no se elige, `sello-personalizado`), cuotas (embosadores y clips), descuento por transferencia, dirección de los diseños, regalos y Pack regalo, textos del carrito, contacto.
- **Encabezado**: fin y texto de la cuenta regresiva (al llegar a cero desaparece sola), texto de la barra verde.
- **Inicio**: cada sección tiene sus textos e imágenes; reseñas, beneficios, pasos, filas de la tabla y preguntas son bloques. Las imágenes aceptan una subida a Shopify o una dirección externa de respaldo.
- **Ficha**: colores, frases, máximo de caracteres, textos del selector y bloques «Edición». Catálogos y textos por tipo de ficha: en los snippets (ver arriba).
- **Menús**: `main-menu`, `pie-tienda`, `pie-ayuda`, `pie-legales`. Si no existen, el tema usa los enlaces fijos de `snippets/twp-menu.liquid`.

## Cómo se probó

Sin tienda: un emulador local (liquidjs + Chrome sin cabeza; `tools/twp/mock.mjs`, fuera del tema) renderiza las plantillas con productos de muestra del brief y emula el carrito. Capturas en `docs/capturas/`. `theme-check`: 0 errores; quedan avisos (complejidad de `main-product`, etiquetas abiertas en ramas del menú, dos parámetros de `rov-img` sin uso).
