/* Susurros - tipo Rovemira. Comportamiento de todas las páginas (sin librerías):
   - SER.plata: precios en pesos sin decimales ($99.900).
   - Cuenta regresiva y marquesinas en bucle continuo (barra de promo y librerías).
   - Olas, videos de clientes, imágenes animadas, carruseles y «Mostrar más reseñas».
   - Carrito lateral (SER.cart) con la Cart AJAX API de Shopify: /cart/add.js, /cart/change.js y /cart.js.
   Se carga con defer: cuando corre, el HTML ya está armado. */
(function () {
  'use strict';

  var SER = (window.SER = window.SER || {});
  var R = document.documentElement;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function q(s, r) {
    return (r || document).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  }

  /* ---------- Precios: pesos argentinos sin decimales y con punto de miles ---------- */
  SER.plata = function (cents) {
    var n = Math.round((+cents || 0) / 100);
    return (n < 0 ? '-' : '') + '$' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  /* ---------- Cuenta regresiva contra una fecha fija; al llegar a cero la barra se oculta ---------- */
  function cuenta(c) {
    if (c.rovCuenta) return;
    c.rovCuenta = 1;
    var fin = Date.parse(c.getAttribute('data-rov-cuenta'));
    var reloj;
    R.classList.remove('rov-fin');
    function dos(n) {
      return (n < 10 ? '0' : '') + n;
    }
    function tic() {
      if (!document.contains(c)) return clearInterval(reloj);
      var r = Math.floor((fin - Date.now()) / 1000);
      if (!(r > 0)) {
        R.classList.add('rov-fin');
        clearInterval(reloj);
        return;
      }
      var u = { d: Math.floor(r / 86400), h: Math.floor(r / 3600) % 24, m: Math.floor(r / 60) % 60, s: r % 60 };
      for (var k in u) {
        var b = q('[data-u="' + k + '"]', c);
        if (b) b.textContent = dos(u[k]);
      }
    }
    reloj = setInterval(tic, 1000);
    tic();
  }

  /* ---------- Marquesina en bucle continuo ----------
     Repite el grupo de la cinta las veces que haga falta para cubrir al menos dos veces el ancho visible (y ese ancho más
     un grupo) y la corre exactamente el ancho de un grupo, así el empalme no se nota. vel: píxeles por segundo, el mismo
     ritmo en cualquier pantalla. Recalcula si cambia el ancho de la ventana o el del grupo (cuando llega la tipografía).
     Solo transform; con «menos movimiento» queda quieta y sin copias. */
  SER.bucle = function (cinta, vel) {
    var g = cinta.firstElementChild;
    var an;
    var clave = '';
    if (!g || quieto || cinta.rovBucle || !cinta.animate) return;
    cinta.rovBucle = 1;
    vel = +vel || 40;
    function medir() {
      var gw = g.getBoundingClientRect().width;
      var vw = cinta.parentNode.clientWidth;
      if (!gw || !vw) return;
      var n = Math.max(2, Math.ceil((2 * vw) / gw), Math.ceil(vw / gw) + 1);
      var k = n + ' ' + gw;
      if (k === clave) return;
      clave = k;
      while (cinta.children.length < n) {
        var c = g.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        cinta.appendChild(c);
      }
      while (cinta.children.length > n) cinta.removeChild(cinta.lastElementChild);
      if (an) an.cancel();
      an = cinta.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + -gw + 'px)' }], {
        duration: (gw / vel) * 1000,
        iterations: Infinity
      });
    }
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(medir);
      ro.observe(g);
      ro.observe(cinta.parentNode);
    } else {
      medir();
      window.addEventListener('resize', medir);
    }
  };

  /* ---------- Olas: se animan solo mientras están en pantalla (animar un SVG fuera de pantalla carga al procesador) ---------- */
  var obsOlas =
    !quieto && 'IntersectionObserver' in window
      ? new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            e.target.classList.toggle('rov-ola-on', e.isIntersecting);
          });
        })
      : null;

  /* ---------- Imágenes con versión animada (data-anim): la animación se pide al acercarse a la pantalla ---------- */
  function anima(i) {
    if (!quieto && i.hasAttribute('data-anim')) {
      // Si la animación no carga, vuelve la imagen de espera (ver imgRota)
      i.setAttribute('data-rov-espera', i.currentSrc || i.src);
      i.removeAttribute('srcset');
      i.src = i.getAttribute('data-anim');
      i.removeAttribute('data-anim');
    }
  }
  function pide(i) {
    var s = i.getAttribute('data-src');
    if (!s) return anima(i);
    i.removeAttribute('data-src');
    i.addEventListener(
      'load',
      function () {
        anima(i);
      },
      { once: true }
    );
    i.src = s;
  }
  var obsAnim =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          function (es, o) {
            es.forEach(function (e) {
              if (!e.isIntersecting) return;
              o.unobserve(e.target);
              if (e.target.hasAttribute('data-rov-vid-g')) return tira(e.target);
              anima(e.target);
            });
          },
          { rootMargin: '300px 0px' }
        )
      : null;
  /* En el carrusel no se pide nada al entrar: al acercarse a la sección, solo los videos que se ven dentro de la tira
     (dos en celular, tres en computadora), primero la imagen de espera y después la animación; los otros, al deslizar */
  function tira(t) {
    var it = new IntersectionObserver(
      function (xs) {
        xs.forEach(function (x) {
          if (x.isIntersecting) {
            it.unobserve(x.target);
            pide(x.target);
          }
        });
      },
      { root: t, threshold: 0.3 }
    );
    qa('img[data-src]', t).forEach(function (i) {
      it.observe(i);
    });
  }

  /* ---------- Carrusel de videos: avanza de a uno con las flechas y tiene un punto por posición ---------- */
  function videos(sec) {
    var t = q('[data-rov-vid-g]', sec);
    var cp = q('[data-rov-vid-p]', sec);
    if (!t || !cp || t.rovVideos) return;
    t.rovVideos = 1;
    var w = t.parentNode;
    var fl = qa('.rov-vfl', w);
    var pts = cp.children;
    var pend = 0;
    function paso() {
      var a = t.children[0];
      var b = t.children[1];
      return b ? b.offsetLeft - a.offsetLeft : t.clientWidth;
    }
    function ir(k) {
      t.scrollTo({ left: k * paso(), behavior: quieto ? 'auto' : 'smooth' });
    }
    function marcar() {
      var k = Math.min(pts.length - 1, Math.round(t.scrollLeft / Math.max(1, paso())));
      [].forEach.call(pts, function (p, i) {
        if (i === k) p.setAttribute('aria-current', 'true');
        else p.removeAttribute('aria-current');
      });
      if (fl[0]) fl[0].disabled = k <= 0;
      if (fl[1]) fl[1].disabled = k >= pts.length - 1;
    }
    function puntos() {
      var n = Math.max(1, t.children.length - Math.max(1, Math.round(t.clientWidth / Math.max(1, paso()))) + 1);
      var h = '';
      if (pts.length !== n) {
        for (var i = 0; i < n; i++) h += '<button type="button" aria-label="Ir al video ' + (i + 1) + '"></button>';
        cp.innerHTML = h;
      }
      marcar();
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('.rov-vfl');
      if (b) ir(Math.round(t.scrollLeft / Math.max(1, paso())) + +b.getAttribute('data-d'));
    });
    cp.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) ir([].indexOf.call(pts, b));
    });
    t.addEventListener(
      'scroll',
      function () {
        if (!pend)
          pend = requestAnimationFrame(function () {
            pend = 0;
            marcar();
          });
      },
      { passive: true }
    );
    window.addEventListener('resize', function () {
      if (!pend)
        pend = requestAnimationFrame(function () {
          pend = 0;
          puntos();
        });
    });
    requestAnimationFrame(puntos);
    if (obsAnim) obsAnim.observe(t);
    else qa('img[data-src]', t).forEach(pide);
  }

  /* ---------- Carrusel simple con flechas y puntos de página (testimonios) ---------- */
  function carrusel(c) {
    var t = q('[data-rov-tira]', c);
    var dots = q('[data-rov-dots]', c);
    if (!t || !dots || c.rovCarrusel) return;
    c.rovCarrusel = 1;
    function pags() {
      return Math.max(1, Math.round(t.scrollWidth / Math.max(1, t.clientWidth)));
    }
    function puntos() {
      var k = pags();
      var a = Math.min(k - 1, Math.round(t.scrollLeft / Math.max(1, t.clientWidth)));
      if (dots.children.length !== k) dots.innerHTML = new Array(k + 1).join('<i></i>');
      [].forEach.call(dots.children, function (d, i) {
        d.classList.toggle('on', i === a);
      });
    }
    c.addEventListener('click', function (e) {
      var b = e.target.closest('.rov-fl');
      if (b) t.scrollBy({ left: +b.getAttribute('data-d') * t.clientWidth, behavior: quieto ? 'auto' : 'smooth' });
    });
    t.addEventListener(
      'scroll',
      function () {
        requestAnimationFrame(puntos);
      },
      { passive: true }
    );
    window.addEventListener('resize', puntos);
    requestAnimationFrame(puntos);
  }

  /* ---------- Arma todo lo que haya dentro de un nodo (la página entera o una sección que el editor volvió a cargar) ---------- */
  function armar(r) {
    qa('[data-rov-cuenta]', r).forEach(cuenta);
    qa('[data-rov-bucle]', r).forEach(function (c) {
      SER.bucle(c, c.getAttribute('data-rov-bucle'));
    });
    if (obsOlas)
      qa('.rov-ola', r).forEach(function (o) {
        obsOlas.observe(o);
      });
    qa('[data-rov-videos]', r).forEach(videos);
    qa('[data-rov-carrusel]', r).forEach(carrusel);
    if (obsAnim)
      qa('img[data-anim]:not([data-src])', r).forEach(function (i) {
        obsAnim.observe(i);
      });
  }
  armar(document);
  document.addEventListener('shopify:section:load', function (e) {
    armar(e.target);
  });

  /* «Mostrar más reseñas» */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rov-rs-ver]');
    if (!b) return;
    var sec = b.closest('[data-rov-resenas]');
    var ocultas = qa('[data-rov-rs-mas]', sec);
    ocultas.forEach(function (a) {
      a.hidden = false;
      a.removeAttribute('data-rov-rs-mas');
    });
    b.remove();
    if (ocultas[0]) {
      ocultas[0].setAttribute('tabindex', '-1');
      ocultas[0].focus({ preventScroll: true });
    }
  });

  /* ================= Carrito =================
     El contenido del carrito lo arma Shopify (snippets/cart-contenido.liquid). Después de cada cambio se le pide a
     Shopify la sección ya armada (Section Rendering API, en la misma respuesta de /cart/add.js y /cart/change.js) y se
     reemplaza el bloque entero: acá no se calcula ningún precio. */
  var cart = (SER.cart = {});
  var rutas = SER.routes || { cart: '/cart', cartAdd: '/cart/add', cartChange: '/cart/change' };

  function cajon() {
    return document.getElementById('ser-cart-drawer');
  }
  function contenedores() {
    return qa('[data-ser-cart-section]');
  }
  function ids() {
    return contenedores().map(function (c) {
      return c.getAttribute('data-ser-cart-section');
    });
  }
  function ocupado(on) {
    qa('[data-rc]').forEach(function (c) {
      c.classList.toggle('rc-ocupado', on);
      c.setAttribute('aria-busy', on ? 'true' : 'false');
    });
  }
  function contar(n) {
    if (n == null) {
      var rc = q('[data-rc]');
      if (!rc) return;
      n = +rc.getAttribute('data-rc-count') || 0;
    }
    qa('[data-ser-cart-count]').forEach(function (b) {
      b.textContent = n;
      b.hidden = !n;
    });
  }
  /* Qué control tenía el foco, para devolvérselo después de reemplazar el contenido */
  function marcaFoco(el) {
    var item = el.closest('[data-rc-item]');
    var attrs = ['data-rc-qty', 'data-rc-remove', 'data-rc-qty-input', 'data-rc-warranty', 'data-rc-upsell-btn', 'data-rc-upsell-cant', 'data-rc-close'];
    for (var i = 0; i < attrs.length; i++) {
      if (el.hasAttribute(attrs[i])) {
        var v = el.getAttribute(attrs[i]);
        return { key: item ? item.getAttribute('data-key') : '', sel: '[' + attrs[i] + (v ? '="' + v + '"' : '') + ']' };
      }
    }
    return null;
  }
  function devolverFoco(c, m) {
    var el = null;
    if (m) {
      var base = c;
      if (m.key) base = qa('[data-rc-item]', c).filter(function (i) { return i.getAttribute('data-key') === m.key; })[0];
      el = base ? q(m.sel, base) : null;
    }
    el = el || q('[data-rc-close]', c) || q('.rc-title', c);
    if (el) {
      if (!el.hasAttribute('tabindex') && el.classList.contains('rc-title')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }
  }
  function pintar(secciones) {
    if (!secciones) return;
    contenedores().forEach(function (c) {
      var html = secciones[c.getAttribute('data-ser-cart-section')];
      if (!html) return;
      var nuevo = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-ser-cart-section]');
      if (!nuevo) return;
      var act = document.activeElement;
      var dentro = act && c.contains(act);
      var marca = dentro ? marcaFoco(act) : null;
      var cuerpo = q('.rc-body', c);
      var alto = cuerpo ? cuerpo.scrollTop : 0;
      c.innerHTML = nuevo.innerHTML;
      cuerpo = q('.rc-body', c);
      if (cuerpo) cuerpo.scrollTop = alto;
      if (dentro) devolverFoco(c, marca);
    });
    contar();
  }
  function aviso(texto) {
    qa('[data-rc] .rc-body').forEach(function (b) {
      var p = document.createElement('p');
      p.className = 'rc-aviso';
      p.setAttribute('role', 'alert');
      p.textContent = texto;
      b.insertBefore(p, b.firstChild);
    });
  }
  function pedir(url, opciones) {
    return fetch(url, opciones).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) {
          var e = new Error(j.description || j.message || 'No se pudo actualizar el carrito.');
          e.datos = j;
          throw e;
        }
        return j;
      });
    });
  }

  /* Estado real del carrito (/cart.js) y, con él, las secciones del carrito otra vez armadas */
  cart.refresh = function () {
    return pedir(rutas.cart + '.js', { headers: { Accept: 'application/json' } }).then(function (c) {
      contar(c.item_count);
      if (!ids().length) return c;
      return fetch(window.location.pathname + '?sections=' + encodeURIComponent(ids().join(',')))
        .then(function (r) {
          return r.json();
        })
        .then(function (s) {
          pintar(s);
          return c;
        });
    });
  };

  /* Agrega el formulario de la ficha (variante + properties[…]) y abre el carrito */
  cart.add = function (formData) {
    formData.append('sections', ids().join(','));
    formData.append('sections_url', window.location.pathname);
    return pedir(rutas.cartAdd + '.js', {
      method: 'POST',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: formData
    }).then(function (j) {
      pintar(j.sections);
      cart.open();
      return j;
    });
  };

  function cambio(url, cuerpo) {
    cuerpo.sections = ids();
    cuerpo.sections_url = window.location.pathname;
    ocupado(true);
    return pedir(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(cuerpo)
    })
      .then(function (j) {
        pintar(j.sections);
        ocupado(false);
        return j;
      })
      .catch(function (e) {
        // Si Shopify rechazó el cambio (por ejemplo, sin stock), se vuelve al estado real y se avisa
        return cart
          .refresh()
          .catch(function () {})
          .then(function () {
            ocupado(false);
            aviso(e.message);
          });
      });
  }
  /* Cambia la cantidad de una línea (0 = quitarla). key: la clave de la línea */
  cart.change = function (key, quantity) {
    return cambio(rutas.cartChange + '.js', { id: key, quantity: quantity });
  };
  /* Agrega variantes sueltas (garantía, «Te van a encantar») */
  cart.addItems = function (items) {
    return cambio(rutas.cartAdd + '.js', { items: items });
  };

  cart.open = function () {
    var d = cajon();
    if (!d || !d.showModal) {
      window.location.href = rutas.cart;
      return;
    }
    if (d.open) return;
    d.removeAttribute('data-closing');
    d.showModal();
  };
  /* Cierra con la transición de salida: data-closing la dispara y, cuando termina, se cierra el <dialog> */
  cart.close = function () {
    var d = cajon();
    if (!d || !d.open || d.hasAttribute('data-closing')) return;
    d.setAttribute('data-closing', '');
    var anims = d.getAnimations ? d.getAnimations() : [];
    var espera = anims.length
      ? Promise.race([
          Promise.all(
            anims.map(function (a) {
              return a.finished.catch(function () {});
            })
          ),
          new Promise(function (ok) {
            setTimeout(ok, 600);
          })
        ])
      : Promise.resolve();
    espera.then(function () {
      if (!d.hasAttribute('data-closing')) return;
      d.removeAttribute('data-closing');
      d.close();
    });
  };

  var d0 = cajon();
  if (d0) {
    // Escape (y el toque fuera, donde el navegador lo maneja con closedby) pasan por el mismo cierre
    d0.addEventListener('cancel', function (e) {
      e.preventDefault();
      cart.close();
    });
    // Navegadores sin closedby: un toque fuera del cajón (sobre el fondo) lo cierra
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      d0.addEventListener('click', function (e) {
        if (e.target !== d0) return;
        var r = d0.getBoundingClientRect();
        var adentro = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
        if (!adentro) cart.close();
      });
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    // Ícono del encabezado: abre el carrito lateral (en la página del carrito no hay cajón y el enlace sigue su curso)
    var abre = e.target.closest('[data-ser-cart-open]');
    if (abre && cajon() && cajon().showModal) {
      e.preventDefault();
      cart.open();
      return;
    }
    var t = e.target.closest('[data-rc-close],[data-rc-qty],[data-rc-remove],[data-rc-warranty],[data-rc-upsell-btn]');
    if (!t || !t.closest('[data-rc]')) return;
    if (t.hasAttribute('data-rc-close')) return cart.close();
    var item = t.closest('[data-rc-item]');
    var key = item && item.getAttribute('data-key');
    if (t.hasAttribute('data-rc-remove')) return cart.change(key, 0);
    if (t.hasAttribute('data-rc-qty')) {
      var inp = q('[data-rc-qty-input]', item);
      return cart.change(key, Math.max(0, (parseInt(inp.value, 10) || 0) + +t.getAttribute('data-rc-qty')));
    }
    if (t.hasAttribute('data-rc-warranty')) {
      var k = t.getAttribute('data-key');
      return k ? cart.change(k, 0) : cart.addItems([{ id: +t.getAttribute('data-variant'), quantity: 1 }]);
    }
    var up = t.closest('[data-rc-upsell]');
    if (up) {
      var uk = up.getAttribute('data-key');
      var cant = q('[data-rc-upsell-cant]', up);
      return uk ? cart.change(uk, 0) : cart.addItems([{ id: +up.getAttribute('data-variant'), quantity: +(cant && cant.value) || 1 }]);
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('[data-rc]')) return;
    if (t.hasAttribute('data-rc-qty-input')) {
      var item = t.closest('[data-rc-item]');
      return cart.change(item.getAttribute('data-key'), Math.max(0, parseInt(t.value, 10) || 0));
    }
    if (t.hasAttribute('data-rc-upsell-cant')) {
      var up = t.closest('[data-rc-upsell]');
      var n = +t.value || 1;
      var uk = up.getAttribute('data-key');
      if (uk) return cart.change(uk, n);
      var p = +up.getAttribute('data-precio');
      var a = +up.getAttribute('data-antes');
      var caja = q('[data-rc-upsell-precio]', up);
      if (caja) caja.innerHTML = '<b>' + SER.plata(p * n) + '</b>' + (a > p ? ' <s>' + SER.plata(a * n) + '</s>' : '');
    }
  });
  /* ---------- Imágenes que no cargan (varias están alojadas fuera de la tienda) ----------
     - Dibujo del diseño en el carrito: queda la foto del producto.
     - Animación (WebP): vuelve la imagen de espera.
     - Logo: queda el nombre de la tienda en texto.
     - El resto: se oculta la imagen rota y queda el fondo de su recuadro. */
  function imgRota(i) {
    var s;
    if (i.hasAttribute('data-rc-respaldo')) {
      s = i.getAttribute('data-rc-respaldo');
      i.removeAttribute('data-rc-respaldo');
      i.classList.remove('rc-item__logo');
      i.src = s;
      return;
    }
    if (i.hasAttribute('data-rov-espera')) {
      s = i.getAttribute('data-rov-espera');
      i.removeAttribute('data-rov-espera');
      i.src = s;
      return;
    }
    if (i.hasAttribute('data-ser-respaldo-texto')) {
      var t = document.createElement('span');
      t.className = i.getAttribute('data-ser-respaldo-clase') || '';
      t.textContent = i.getAttribute('data-ser-respaldo-texto');
      i.replaceWith(t);
      return;
    }
    i.classList.add('rov-img-rota');
  }
  document.addEventListener(
    'error',
    function (e) {
      if (e.target && e.target.tagName === 'IMG') imgRota(e.target);
    },
    true
  );
  // Las que fallaron antes de que corriera este script
  qa('img').forEach(function (i) {
    if (i.complete && !i.naturalWidth && i.getAttribute('src')) imgRota(i);
  });
  // Al volver con «atrás» el navegador puede mostrar la página guardada con un carrito viejo
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) cart.refresh().catch(function () {});
  });
})();

/* Menú del encabezado: los desplegables se cierran al hacer clic afuera o con Escape; en celular, cajón lateral */
(function () {
  'use strict';
  function qa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  document.addEventListener('click', function (e) {
    qa('.ser-nav details[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
    var t = e.target.closest && e.target.closest('[data-ser-menu-abrir],[data-ser-menu-cerrar]');
    var c = document.querySelector('[data-ser-cajon]');
    if (!c) return;
    var b = document.querySelector('[data-ser-menu-abrir]');
    if (t && t.hasAttribute('data-ser-menu-abrir')) {
      if (c.showModal) c.showModal(); else c.setAttribute('open', '');
      t.setAttribute('aria-expanded', 'true');
    } else if ((t && t.hasAttribute('data-ser-menu-cerrar')) || e.target === c) {
      if (c.close) c.close(); else c.removeAttribute('open');
      if (b) b.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    qa('.ser-nav details[open]').forEach(function (d) { d.open = false; var s = d.querySelector('summary'); if (s) s.focus(); });
  });
  if (!('name' in HTMLDetailsElement.prototype)) {
    document.addEventListener('toggle', function (e) {
      var d = e.target, n = d.getAttribute && d.getAttribute('name');
      if (d.tagName !== 'DETAILS' || !d.open || !n) return;
      qa('details[name="' + n + '"]').forEach(function (o) { if (o !== d) o.open = false; });
    }, true);
  }
})();
