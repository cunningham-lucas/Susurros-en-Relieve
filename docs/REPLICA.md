# Susurros - tipo MiSello (Shopify): qué replica cada parte

Tema borrador de Shopify (OS 2.0, sin dependencias) que replica el borrador «Plantilla tipo MiSello» que la tienda tenía
en Tiendanube (basado en sellodelibros.es, adaptado a Argentina y a la marca, con las preguntas frecuentes de la ficha al
formato de My Book Embosser). Rama `shopify-tema-misello`. Parte del tema «tipo Rovemira» (carrito, layout, snippets).

**Importante:** el tema se probó con un emulador local (liquidjs + Chrome sin cabeza) a 390 y 1440 px, no en Shopify.
Ver `docs/PENDIENTES.md`.

## Fuentes usadas
- `borrador/autor-04-12m/despues/ms-servida.html`: ficha final con tres ediciones (bloques code_w7sa, code_sdlfi,
  code_c2, code_autor, code_ed, code_navidad, cabecera).
- `borrador/misello-05-12n/antes/home-servida.html` y `src/auxiliares/aux-misello-home-sdla.html` (rondas n y n2 del
  hero: es lo más nuevo y manda).
- `verificacion/precios-01-12/html-antes/misello/*.html` (categorías, fichas por tipo, páginas) y
  `clon/envios.html`, `clon/cambios.html` (textos de páginas, que son de la tienda y no del tema).
- `src/sellos/{datos,motor}.js`, `src/mono/mono.js`, `src/auxiliares/aux-{ediciones,autor,colores,precios-exo,misello-c2}.html`.
- Capturas de `verificacion/` (plantilla-30-11, dic-01, autor-04-12m, misello-05-12n) para comparar a ojo.
- `resenas-judgeme-prueba.csv` (17 reseñas reales exportadas de la tienda) para el muro de reseñas.

## Página por página

| Página | Plantilla / secciones | De dónde sale |
|---|---|---|
| Todas: barras | `sections/barras.liquid` | Cuenta regresiva navideña roja (code_navidad, fin 25/12 00:00 -03) y barra verde «¡Hasta 40 %…!». Al llegar a cero la cuenta se oculta sola. |
| Todas: encabezado | `sections/header.liquid` | Logo de marca (159 × 96; 139 × 84 en celular), menú Tienda / Nosotros / Ayuda / Seguí tu pedido, búsqueda y carrito; en celular menú lateral, logo al centro y carrito. Sin «Mi cuenta». Fijo arriba. |
| Todas: pie | `sections/footer.liquid` | Marca, Tienda, Ayuda, Legales, suscripción, medios de pago, Defensa del consumidor, Botón de arrepentimiento (→ /pages/contacto), copyright con CUIT. |
| Inicio | `templates/index.json`: `sdl-hero`, `sdl-productos`, `imagen-con-texto`, `franja`, `sdl-como`, `imagen-con-texto`, `sdl-comparativa`, `faq`, `resenas`, `franja` | Landing tipo sellodelibros.es. `assets/home.css` es la hoja del bloque code_sdl SIN cambios: el marcado lleva los mismos identificadores y clases (`#ns-section-product-list_sdl1`, `.sdl-…`). |
| Categorías | `templates/collection.json`: `main-collection`, `resenas`, `franja` | `embosadores`: franja verde oscura con video, tildes, «VER SELLOS» y borde rasgado + grilla gris con la vista previa de un sello por colección y nombre corto. `clips`: misma franja con sus textos + grilla de fotos. Otras: título y grilla. |
| Búsqueda | `main-search` | Campo, cantidad, grilla de tarjetas y sugerencias. |
| Ficha | `templates/product.json`: `main-product` + `ficha-clips`, `pasos`, `ficha-historia`, `franja`, `imagen-con-texto` ×2, `faq` ×2, `resenas`, `franja` | Ver abajo. |
| Carrito | `sections/cart-drawer.liquid`, `snippets/cart-contenido.liquid` | La pieza tipo Rovemira (code_rccart), sin cambios de aspecto. |
| Páginas | `main-page` | Título y contenido del admin; `contacto` suma el formulario nativo; `seguimiento`, un formulario de consulta. |
| 404 | `main-404` | «404», título y «Seguir comprando». |

## Ficha: una sola plantilla para todos los productos
`sections/main-product.liquid` decide por `product.type` (pasado a minúsculas y guiones):

| Tipo | Qué muestra |
|---|---|
| `Embosador` | Personalizador con diseños reales + tres ediciones (tarjetas tipo Rovemira con carteles y «Envío gratis a toda Argentina») |
| `Embosador iniciales` / `Embosador inicial unica` | Personalizador de monogramas (2 o 1 letras) + tres ediciones |
| `Embosador con tu diseno` | «Elegí tu pack» (variantes), color, aviso para mandar el logo y recomendaciones |
| `Clip` | Personalizador + Clip / Pack regalo (tarjetas con el aspecto anterior, cartel «El regalo más completo») |
| `Stickers` | Color (variantes) y sus secciones propias |
| `Gift card` | Valor (variantes), «Cómo funciona» y sus preguntas |

- **Catálogo de diseños**: `snippets/catalogo-disenos.liquid` (handle → prefijo ORI, GAT, PER, MIT, ZOD, FE, SVA, OTO o
  MONO). La ficha ofrece todos los diseños de `assets/sellos.js` con ese prefijo, en ese orden (los mismos y en el mismo
  orden que las variantes de Tiendanube: comprobado contra personalizado, gatos y clip).
- **Vista previa**: `assets/sellos.js` (datos + motor) y `assets/mono.js` son los de Tiendanube sin tocar. `assets/ficha.js`
  es nuevo: arma la grilla de miniaturas, dibuja el sello sobre la galería (botón «Ver fotos») y, en celular, en una barra
  fija arriba mientras se edita. Imágenes en `https://sellos-susurros.pages.dev/` (ajuste de la sección).
- **Qué viaja al pedido** (propiedades de la línea): `Diseño` (código de producción, p. ej. GAT-03),
  `_Nombre del diseño` (solo para mostrarlo en el carrito; el guion bajo lo oculta en el checkout), `Color`,
  `Frase superior`, `Nombre` (hasta 20, acepta minúsculas) o `Iniciales`. La edición es la variante.
- **Precio de arriba**: tachado, precio rojo y «Oferta» en una línea; debajo «3 cuotas sin interés de $X» (2 en clips).
  El descuento por transferencia está en 0 y no se menciona (Configuración del tema > Producto y precios).
- **Colores por edición**: bloques «Edición» de la sección (clásico: sin Plata mate ni Plata esmerilada; de Autor y Pack:
  sin Plata esmerilada ni Blanco crema; clips: los 6 de siempre, sin Plata mate). Tachados, no se pueden elegir.
- **Pack regalo**: los renglones salen de las variantes: de Autor + stickers (pack − de Autor; tachado = tachado del
  pack − tachado del de Autor) + gift card $0 con su valor tachado. Clip: clip + 50 stickers + 25 GRATIS.
- **Debajo del botón**: «Incluido GRATIS con cada embosador» (25 stickers + estuche, oferta original: también el clásico),
  medios de pago y «Amado por más de 25 000 clientes».
- **Secciones**: «Una historia personal en cada libro» (dos columnas con video y acordeones grises), beneficios,
  «Una compra sin riesgo», preguntas frecuentes (video + cajas grises, de a una), reseñas y confianza. En clips,
  «sello» pasa a «clip» (como hacía la ficha). Cada sección tiene «Solo en estos tipos» / «No mostrar en estos tipos».

## Cómo se configura
- **Precios**: en las variantes. Cuotas, transferencia, regalos y gift card: Configuración del tema.
- **Reseñas**: bloques de la sección «Reseñas» (nombre, estrellas, texto, foto) en inicio, categorías y ficha; y bloques
  del hero del inicio. Van las 17 exportadas de la tienda y las 6 del carrusel del inicio.
- **Fotos**: las de `product.media`; mientras un producto no tenga, `snippets/fotos-respaldo.liquid` (CDN de Tiendanube).
- **Menús**: `main-menu` y `footer` si existen; si no, los fijos de `snippets/ms-menu-datos.liquid`.
- **Sello de muestra de cada tarjeta de categoría**: `snippets/ms-tarjeta-col.liquid`.

## Qué quedó distinto de Tiendanube, y por qué
1. **Diseño, color, frase y nombre son propiedades, no variantes** (brief). Las propiedades se llaman `Diseño`, `Color`,
   `Frase superior`, `Nombre`/`Iniciales` (en Tiendanube: `Código`, `Frase`, `Texto`).
2. **Textos**: «14 días hábiles» → «14 días corridos»; «Garantía de reembolso de 30 días» de la comparativa → 90 (el
   resto del sitio ya decía 90); «entre nuestras 4 opciones» → 2 y «hasta 21 caracteres» → 20 (eran restos de la otra
   tienda). Los textos tipo MiSello siguen en «tú», como estaban; los nuevos van en voseo.
3. **Inicio, productos**: Embosador, Clip y Stickers con sus bajadas (lo que armaba el bloque); se eligen por handle.
4. **Reseñas**: AVALA no existe en Shopify. El muro es una sección propia con el mismo aspecto (columnas, foto, nombre
   con tilde, estrellas, texto, «Ver más reseñas»), sin «Escribir una reseña» ni filtros. La cantidad que se muestra es
   la de bloques cargados (17), no la que mostraba AVALA (44 en la ficha).
5. **Estrellas bajo el título**: sin número (no se inventa); se muestra «(N)» si el producto tiene `reviews.rating_count`.
6. **Medios de pago**: íconos nativos de Shopify en lugar de los logos de Tiendanube; sin «Medios de envío».
7. **Seguí tu pedido**: en Tiendanube consultaba un servicio propio atado a los pedidos de esa tienda. Acá es un
   formulario de contacto con número de pedido y email.
8. **Embosador con tu diseño**: el color viaja como propiedad `Color` (igual que en Tiendanube desde el 11/12).
9. **Categoría de clips**: tarjetas con la foto del producto y su nombre (como estaba); embosadores sin estrellas en la tarjeta.
10. **Videos**: los mismos archivos (videos-susurros.pages.dev y el de sellodelibros.es en el CDN de Shopify); se piden
    recién cerca de la pantalla, con botón de pausa. La imagen de espera incrustada de la ficha no se copió.
11. **Carrito con solo clips**: la fila «+ Regalos incluidos» muestra los 25 stickers (antes solo salía con embosador).
12. **Buscador**: página de resultados con sugerencias; no se replicó el panel desplegable de sugerencias en vivo.
13. **Avisos de theme check**: 0 errores. Quedan avisos (menú de respaldo con etiquetas abiertas en ramas de Liquid,
    imágenes externas, cantidad de ajustes de la ficha).
