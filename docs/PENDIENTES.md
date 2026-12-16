# Pendientes del tema «Susurros - tipo MiSello»

## No verificado
- **Nada se probó en Shopify.** Se probó con un emulador local (liquidjs) y Chrome sin cabeza a 390 y 1440 px: inicio,
  categorías, búsqueda, todas las fichas por tipo, páginas, 404, menú y carrito lateral (agregar, pack en tres filas).
  Liquid real puede diferir del emulador: revisar todo al conectar la rama.
- **Imágenes externas**: desde el entorno de pruebas no se llega a los CDN, así que no se vieron las fotos, las
  miniaturas de diseños, los logos dentro de la vista previa ni los videos. Los textos en arco de la vista previa sí.
- Formularios (contacto, seguimiento, suscripción), íconos de medios de pago, paginación y `shop.enabled_payment_types`.
- Safari/iPhone real; el video de pages.dev puede no reproducirse en Safari (límite ya conocido en Tiendanube).
- `theme check`: 0 errores, 20 avisos (ver REPLICA.md, punto 13).

## Para crear en el admin (handles exactos)
**Productos** (tipo y etiquetas como en el brief): `sello-personalizado`, `embosador-gatos`, `embosador-perros`,
`embosador-mitologia`, `embosador-zodiaco`, `embosador-fe`, `embosador-san-valentin`, `embosador-otono`,
`embosador-de-iniciales`, `embosador-de-inicial-unica`, `embosador-con-tu-diseno`, `clip-personalizado`, `clip-zodiaco`,
`clip-romance`, `clip-otono`, `clip-mitologia`, `stickers-pack-de-100`, `gift-card-embosador`.
- Títulos de variante exactos: `Embosador clásico`, `Embosador de Autor`, `Pack regalo`; en clips `Clip` y `Pack regalo`.
- Etiquetas: `embosador` (los 11 embosadores) y `clip` (los 5 clips): las usa el carrito para los regalos.
- Stickers: variantes `Dorado`, `Plateado`, `Rojo` (con su foto asignada, la galería va a esa foto).

**Colecciones**: `embosadores` (título sugerido «Sello de libros»; los 10 + con tu diseño) y `clips` (los 5).
El orden de las tarjetas de `embosadores` lo fija el tema (ajuste de la sección Categoría).

**Páginas** (plantilla por defecto `page`; cuerpo en `docs/paginas/<handle>.html`):

| handle | título |
|---|---|
| `nosotros` | Nosotros |
| `contacto` | Contacto |
| `envios` | Envíos |
| `cambios-y-devoluciones` | Cambios y devoluciones |
| `preguntas-frecuentes` | Preguntas frecuentes |
| `seguimiento` | Seguí tu pedido |
| `terminos-y-condiciones` | Términos y condiciones |
| `politica-de-privacidad` | Política de privacidad |

- **Términos y Privacidad: no hay texto en las fuentes** (no estaban entre los HTML guardados). Hay que traerlos de la
  tienda de Tiendanube o usar las políticas de Shopify: el pie enlaza a `shop.terms_of_service` y `shop.privacy_policy`
  si existen y, si no, a esas dos páginas.
- `contacto.html` y `seguimiento.html` son textos nuevos cortos (en Tiendanube la página no tenía cuerpo útil).

**Menús** (opcionales: sin ellos el tema muestra los mismos, fijos):
- `main-menu`: Tienda (Embosadores → /collections/embosadores, Clip personalizado → /collections/clips, Embosador con
  tu diseño, Gift card), Nosotros, Ayuda (Contacto, Envíos, Cambios y devoluciones), Seguí tu pedido.
- `footer`: tres entradas con hijos: Tienda (las 4), Ayuda (Contacto, Envíos, Cambios y devoluciones, Seguí tu pedido),
  Legales (Términos y condiciones, Política de privacidad).

**Configuración del tema**: no hace falta tocar nada para arrancar. Revisar: cuotas (3 embosadores, 2 clips),
transferencia en 0, `gift_1_no_en` vacío (oferta original), fin de la cuenta regresiva (25/12).

## Imágenes y videos externos que usa el tema (pueden caerse: conviene subirlos a Shopify)
- `dcdn-us.mitiendanube.com/stores/008/442/578/…`:
  - logo del encabezado (`media/09ee52d1-susurros-logo-libro-radiante-v2`);
  - hero del inicio (`media/4117a132-chat-65d19e560ea7`), «Crea recuerdos» (`media/2fff6927-chat-4090c3208d52`),
    «El regalo perfecto» (`media/dfd8ac98-09`), paso 4 (`media/3026bfe2-1`), «Una compra sin riesgo» (`media/c0f09757-04`);
  - fotos de las reseñas del inicio y de «Amado por…» (`media/…-resena-1` a `-6`), imagen de espera de los videos
    (`media/f916d46e-video-logo-espera`);
  - regalos: `media/4c20a711-regalo-25-stickers-dorados`, `media/633c21b0-incluido-gratis-480`, foto de la gift card;
  - **fotos de producto de respaldo** (`products/…`, lista en `snippets/fotos-respaldo.liquid`): se usan solo mientras
    el producto no tenga fotos en Shopify. Para las temáticas sin HTML guardado (perros, mitología, zodíaco, fe,
    San Valentín, otoño y los clips temáticos) solo la primera foto es la propia; las demás son las del producto base.
- `tnreviewsavatars.blob.core.windows.net`: fotos de las 17 reseñas del muro.
- `sellos-susurros.pages.dev`: miniaturas, logos e `iniciales.json` del personalizador (lo mismo que en Tiendanube).
- `videos-susurros.pages.dev/embosador-con-logo-v1.mp4` y el video cuadrado de sellodelibros.es en `cdn.shopify.com`.
- Google Fonts: solo las que pide el motor al dibujar (Libre Caslon Text, EB Garamond «Q», y las sans de unos pocos
  diseños). Poppins, Assistant, Crimson Pro y Lora van alojadas en el tema.

## Otros
- Reseñas: van las 17 exportadas; si hay más reales, se cargan como bloques (tope 50 por sección).
- La cifra «Amado por más de 25 000 clientes» y el cartel «ELEGIDO POR EL 95% DE LOS CLIENTES» se copiaron como
  estaban; son ajustes de texto si se quieren revisar.
- Panel de búsqueda con sugerencias en vivo y «Medios de envío» del pie: no replicados.
- Gift card: la ficha es simple; la entrega del código sigue siendo manual (como en Tiendanube).
