# Pendientes del tema «Susurros - tipo TWP»

## 1. Qué crear en el admin de Shopify (el tema funciona con esto sin tocar nada más)

### Productos (handle exacto, tipo exacto, etiqueta)
| handle | título | product.type | etiqueta | opción y variantes |
|---|---|---|---|---|
| `sello-personalizado` | Embosador personalizado | `Embosador` | `embosador` | Edición: `Embosador clásico`, `Embosador de Autor`, `Pack regalo` |
| `embosador-gatos`, `embosador-perros`, `embosador-mitologia`, `embosador-zodiaco`, `embosador-fe`, `embosador-san-valentin`, `embosador-otono` | Embosador Gatos, … | `Embosador` | `embosador` | ídem |
| `embosador-de-iniciales` | Embosador de iniciales | `Embosador iniciales` | `embosador` | ídem |
| `embosador-de-inicial-unica` | Embosador de inicial única | `Embosador inicial unica` | `embosador` | ídem |
| `embosador-con-tu-diseno` | Embosador con tu diseño | `Embosador con tu diseno` | `embosador` | Cantidad: `1 embosador`, `2 embosadores`, `4 embosadores` |
| `clip-personalizado`, `clip-zodiaco`, `clip-romance`, `clip-otono`, `clip-mitologia` | Clip personalizado, … | `Clip` | `clip` | Edición: `Clip`, `Pack regalo` |
| `stickers-pack-de-100` | Stickers (pack de 100) | `Stickers` | — | Color: `Dorado`, `Plateado`, `Rojo` |
| `gift-card-embosador` | Gift card | `Gift card` | — | Valor: `1 embosador`, `2 embosadores`, `3 embosadores` |

- Los nombres de las variantes de edición tienen que ser **exactos** (los usan los bloques «Edición» de la ficha y el carrito). En los clips, la primera variante es `Clip`.
- La etiqueta `embosador` hace que el carrito muestre «+ Regalos incluidos» (stickers y estuche); la etiqueta `clip`, solo los stickers.
- Con el precio tachado (`compare_at_price`) cargado, la ficha calcula «Ahorrás», los renglones del Pack y el «-N %».
- Fotos: subirlas como medios del producto. Mientras no haya, el tema usa una sola foto de respaldo alojada en Tiendanube (ver punto 3).

### Colecciones
- `embosadores` (Embosadores): orden manual como en Tiendanube: Embosador personalizado, de iniciales, Mitología, Zodíaco, Fe, Gatos, Perros, Otoño, San Valentín, de inicial única, con tu diseño.
- `clips` (Clips): Clip personalizado, Mitología, Otoño, Zodíaco, Romance. (La ficha «con tu diseño» muestra los 5 primeros de esta colección.)

### Menús (opcionales: si no existen, el tema muestra estos mismos enlaces)
- `main-menu`: Tienda (hijos: Embosadores → /collections/embosadores, Clip personalizado → /collections/clips, Embosador de iniciales, Embosador de inicial única, Embosador con tu diseño, Gift card), Nosotros, Ayuda (hijos: Contacto, Envíos, Cambios y devoluciones, Preguntas frecuentes), Seguí tu pedido.
- `pie-tienda`, `pie-ayuda`, `pie-legales` (Términos y condiciones, Política de privacidad).

### Páginas (cuerpo en `docs/paginas/<handle>.html`; la primera línea trae el título)
| handle | título | plantilla |
|---|---|---|
| `nosotros` | Nosotros | page |
| `contacto` | Contacto | page (el formulario lo agrega el tema) |
| `envios` | Envíos | page |
| `cambios-y-devoluciones` | Cambios y devoluciones | page |
| `seguimiento` | Seguí tu pedido | page (texto y botones: ajustes de la sección; cuerpo vacío) |
| `preguntas-frecuentes` | Preguntas frecuentes | **page.preguntas-frecuentes** (cuerpo vacío) |
| `terminos-y-condiciones` | Términos y condiciones | page — **falta el texto** |
| `politica-de-privacidad` | Política de privacidad | page — **falta el texto** |

### Configuración del tema al conectarlo
- «Producto principal»: `sello-personalizado`. «Te van a encantar» del carrito: quedó `stickers-pack-de-100` (si no se quiere, vaciarlo). «Garantía de por vida»: vacío (no era parte de este tema).
- Botón de arrepentimiento: hoy apunta al mail (valor heredado del tema Rovemira); el brief pide que lleve a `/pages/contacto`: cambiar «Contacto y legales > arrepentimiento_url» cuando exista la página.
- Se quitó de `settings_data.json` el bloque de app de Judge.me que traía el tema Rovemira; si se quiere, se activa desde el editor.

## 2. No hecho o no verificado

- **Nada se probó en Shopify real.** Todo se vio en un emulador local (liquidjs): sirve para marcado, CSS y JavaScript, pero no garantiza que Shopify renderice igual cada filtro. Revisar al conectar: formularios (`contact`, `customer` del newsletter), `payment_type_svg_tag`, `all_products[...]` en el inicio, paginación, `linklists`, el editor de temas y el carrito con productos reales.
- **Imágenes y videos reales no se vieron**: el contenedor no llega a `dcdn-us.mitiendanube.com`, `sellos-susurros.pages.dev`, `videos-susurros.pages.dev` ni a Google Fonts. La vista previa del sello se probó con el motor real y con 7 logos y `iniciales.json` traídos de la PC (ORI-01/02/05, GAT-01, MIT-01, BIN-01/03); el resto de los 173 diseños no se abrió uno por uno.
- **Fuentes del motor desde Google** (Source Sans 3, PT Sans Narrow, Fira Sans, Libre Caslon, EB Garamond): sin red, se vieron con la letra de respaldo.
- **Comparación lado a lado con Tiendanube: no se pudo** (la tienda está bloqueada y el CSS de Ipanema no está). La fidelidad sale de las medidas del lienzo y de los bloques; puede haber diferencias de pocos píxeles en espacios que Ipanema ponía por su cuenta.
- **Safari / iPhone real**: sin probar (solo Chrome emulando celular). El video de `pages.dev` ya tenía la duda de Safari en Tiendanube.
- **Textos legales** (términos, privacidad): no estaban en las fuentes.
- **Fichas no relevadas en los HTML**: perros, zodíaco, fe, San Valentín, otoño, mitología (embosador), inicial única y los clips zodíaco/romance/otoño usan la misma plantilla que las relevadas (personalizado, gatos, iniciales, clip, clip mitología), con su catálogo.
- **Página de gift card de Shopify** (`templates/gift_card.liquid`) y contraseña: quedaron las del tema base con la letra nueva; sin revisar en detalle.
- **Accesibilidad**: foco, roles y textos alternativos puestos; sin auditoría formal.
- Avisos de `theme-check` que quedaron: complejidad de `sections/main-product.liquid`, `UnclosedHTMLElement` en el menú (`sections/header.liquid` arma listas anidadas desde una lista plana) y dos parámetros sin uso de `rov-img`.

## 3. Imágenes externas en uso (pueden caerse: conviene subirlas a Shopify y elegirlas en el editor)

Todas en `https://dcdn-us.mitiendanube.com/stores/008/442/578/`:
- Logo: `media/09ee52d1-susurros-logo-libro-radiante-v2/avif/760.avif` (Configuración del tema > Marca).
- Inicio: `media/62ef1938-seiscoloresnuevosparatuslibros` (hero), `10c00b5d-resena-1`, `06a32671-resena-2`, `e1f0b8e9-resena-3`, `45333f28-resena-4`, `9a7010ad-resena-5`, `94a895a4-resena-6` (reseñas), `396d46c5-inocosinformativos_enviogratis`, `b6fbeec3-iconosinformativos_muchas-superficies` (íconos), `dfd8ac98-09` (banda), `a9360fa6-06` (legado y regalo), `e420f80a-05` (cómo se usa), `dbdd0e1d-07`, `3f952504-encabezado_nosotros_transparente`, `be0b3b2e-encabezado_otros_transparente` (comparativa).
- Ficha: `media/633c21b0-incluido-gratis-480` (incluido gratis), `f916d46e-video-logo-espera` (espera del video) y las fotos de las secciones de abajo (`snippets/twp-ficha-datos.liquid`): `3026bfe2-1`, `7c90ac13-originales-preguntas-embosador`, `c8e5c4fd-originales-descripcion-clip`, `e3c0a717-originales-preguntas-clip`, `a937ab46-gatos-seccion-1`, `1a0f053a-gatos-seccion-2`, `bc079e4f-perros-seccion-1`, `9d17c4cf-perros-seccion-2`, `b720999f-clip-mitologia-3`, `c227765e-mitologia-seccion-2`, `477564ea-zodiaco-seccion-1`, `758989ed-zodiaco-seccion-2`, `994a5b03-fe-seccion-1`, `7d8d0061-fe-seccion-2`, `ffd12e2b-otono-seccion-1`, `cb7eb3e3-otono-seccion-2`, `0995e1ba-iniciales-seccion-1` (gif), `02a87939-iniciales-3`.
- Carrito y regalos (ajustes del tema): `media/4c20a711-regalo-25-stickers-dorados`, la del estuche (`gift_2_image_url`) y `products/gift-card-961e…-240-0.webp`.
- Foto de respaldo de cada producto (una por producto, `snippets/twp-foto-producto.liquid`): `products/<nombre>-1024-1024.webp`. Se deja de usar apenas el producto tiene fotos en Shopify.

En Cloudflare Pages (siguen siendo la fuente; no se copian): `https://sellos-susurros.pages.dev/` (logos, miniaturas, `iniciales.json`) y `https://videos-susurros.pages.dev/embosador-con-logo-v1.mp4`.
