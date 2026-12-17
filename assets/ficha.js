/* Susurros - tipo Rovemira. Ficha del embosador (sections/main-product.liquid):
   color por edición, grilla de diseños, nombre con contador y validación, tarjetas de edición, regalos animados,
   compra sin salir de la página (abre el carrito lateral), galería, barra fija y botón de volver arriba.

   Al pedido viajan como datos de la línea (line item properties): Color, Diseño (el código), Nombre y Frase superior.

   VISTA PREVIA DEL SELLO: la dibuja este mismo archivo con assets/sellos.js (window.exSello), en [data-rov-sello]
   (encima de las fotos, primera miniatura y fija arriba en celular). Otro módulo puede enterarse de cada cambio con
     SER.onPersonalizacion(function (p) { ... })
   y recibe, al suscribirse y en cada cambio, p = { diseno, disenoNombre, frase, nombre, color, edicion, varianteId }. */
(function () {
  'use strict';

  var SER = (window.SER = window.SER || {});
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var oyentes = [];
  var ultimo = null;

  SER.onPersonalizacion = function (fn) {
    if (typeof fn !== 'function') return;
    oyentes.push(fn);
    if (ultimo) fn(ultimo);
  };

  function q(s, r) {
    return (r || document).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  }
  function plata(c) {
    return SER.plata ? SER.plata(c) : '$' + Math.round(c / 100);
  }

  /* Reinicia la animación de un regalo: mientras espera muestra la caja cerrada (rov-pend) y dos cuadros después arranca.
     Tope de 2 s: si no arrancó (pestaña en segundo plano, donde el navegador no dibuja cuadros), queda en el estado final. */
  function abrir(g) {
    var ok = 0;
    g.classList.remove('rov-anim');
    g.classList.add('rov-pend');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (ok) return;
        ok = 1;
        g.classList.remove('rov-pend');
        g.classList.add('rov-anim');
      });
    });
    setTimeout(function () {
      if (!ok) {
        ok = 1;
        g.classList.remove('rov-pend');
      }
    }, 2000);
  }

  function iniciar(root) {
    if (root.rovFicha) return;
    root.rovFicha = 1;
    var form = q('[data-ser-form]', root);
    var caja = q('[data-ser-ficha-data]', root);
    if (!form || !caja) return;
    var datos = JSON.parse(caja.textContent);
    var E = datos.errores || {};
    var V = {};
    (datos.variantes || []).forEach(function (v) {
      v.no = String(v.coloresNo || '')
        .split(',')
        .map(function (s) {
          return s.trim();
        })
        .filter(Boolean);
      V[v.id] = v;
    });

    var nombre = q('[data-rov-nombre]', root);
    var cont = q('[data-rov-cont]', root);
    var slot = q('[data-rov-slot]', root);
    var err = q('[data-rov-err]', root);
    var errForm = q('[data-rov-err-form]', root);
    var comprar = q('[data-rov-comprar]', root);
    var lnC = q('[data-rov-ln-c]', root);
    var lnD = q('[data-rov-ln-d]', root);
    var fijo = q('[data-rov-fijo]', root);
    var fjB = q('[data-rov-fj-b]', root);
    var arriba = q('[data-rov-arriba]', root);
    var reg = q('[data-rov-reg]', root);

    // Con JavaScript, la validación es la de abajo (mensajes propios); sin él, queda la del navegador (required)
    form.noValidate = true;

    function elegido(name) {
      return q('input[name="' + name + '"]:checked', form);
    }
    function variante() {
      var r = elegido('id');
      return r ? V[r.value] : null;
    }
    // Nombre sin espacios al principio, al final ni dobles
    function limpio() {
      return nombre ? nombre.value.trim().replace(/\s+/g, ' ') : '';
    }

    /* Colores por edición: los que no existen en la edición elegida quedan tachados y no se pueden elegir;
       si el elegido deja de existir, pasa al color por defecto */
    function colores(v) {
      var radios = qa('input[name="properties[Color]"]', form);
      if (!radios.length || !v) return;
      var def = null;
      var primero = null;
      radios.forEach(function (i) {
        var no = v.no.indexOf(i.value) >= 0;
        var l = i.closest('.rov-c');
        i.disabled = no;
        if (l) {
          l.classList.toggle('rov-c-no', no);
          l.title = no ? i.value + ': no disponible en ' + v.titulo : i.value;
        }
        if (!no) {
          if (!primero) primero = i;
          if (i.value === datos.colorDefecto) def = i;
        }
      });
      var c = elegido('properties[Color]');
      if (!c || c.disabled) {
        var n = def || primero;
        if (n) n.checked = true;
      }
    }

    /* Regalo exclusivo del Pack: con candado hasta elegir el Pack; cada vez que se abre, sale de su caja */
    function trabar(g, cerrar) {
      var era = g.classList.contains('lock');
      if (era === cerrar) return;
      g.classList.toggle('lock', cerrar);
      if (cerrar) g.classList.remove('rov-anim');
      else if (!quieto && !g.classList.contains('rov-cerrada')) abrir(g);
    }

    /* Regalos que no vienen con alguna edición (data-no-en): con candado mientras esa edición esté elegida */
    function candado(pack, titulo) {
      if (!reg) return;
      var gx = q('.rov-ex', reg);
      if (gx) trabar(gx, !pack);
      var t = (titulo || '').toLowerCase().trim();
      Array.prototype.forEach.call(reg.querySelectorAll('[data-no-en]'), function (g) {
        var lista = g.getAttribute('data-no-en').split(',').map(function (x) { return x.trim(); });
        trabar(g, lista.indexOf(t) > -1);
      });
    }

    function estado() {
      var v = variante();
      var d = elegido('properties[Diseño]');
      var c = elegido('properties[Color]');
      var f = elegido('properties[Frase superior]');
      return {
        diseno: d ? d.value : '',
        disenoNombre: d ? d.getAttribute('data-nombre') || d.value : '',
        frase: f ? f.value : '',
        nombre: limpio(),
        color: c ? c.value : '',
        edicion: v ? v.titulo : '',
        varianteId: v ? v.id : null
      };
    }

    function pintar() {
      var v = variante();
      colores(v);
      var e = estado();
      // Marca .sel en la opción elegida de cada grupo (respaldo del :has() del CSS)
      qa('.rov-d input, .rov-deal input', form).forEach(function (i) {
        var l = i.closest('label');
        if (l) l.classList.toggle('sel', i.checked);
      });
      if (lnC) lnC.textContent = e.color;
      if (lnD) lnD.textContent = e.disenoNombre;
      if (cont && nombre) cont.textContent = nombre.value.length + '/' + datos.max;
      if (v && fijo) {
        q('[data-rov-fj-p]', fijo).textContent = plata(v.precio);
        q('[data-rov-fj-c]', fijo).textContent = v.antes > v.precio ? plata(v.antes) : '';
      }
      candado(!!(v && v.pack), v ? v.titulo : '');
      if (comprar) comprar.disabled = !v || !v.disponible;
      ultimo = e;
      oyentes.forEach(function (fn) {
        try {
          fn(e);
        } catch (x) {
          /* un módulo de vista previa con error no frena la compra */
        }
      });
    }

    function validar() {
      if (!nombre) return true;
      var v = limpio();
      var msg = '';
      if (!v) msg = E.vacio;
      else if (v.length > datos.max) msg = E.largo;
      else if (!/^[A-ZÁÉÍÓÚÜÑ0-9 .,'&-]+$/i.test(v)) msg = E.caracteres;
      // El nombre viaja tal cual se escribió (con minúsculas y tildes), ya limpio
      if (!msg) nombre.value = v;
      if (err) err.textContent = msg || '';
      if (slot) slot.classList.toggle('bad', !!msg);
      nombre.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    form.addEventListener('change', function (e) {
      pintar();
      // La edición elegida queda en la dirección, para poder compartirla
      if (e.target.name === 'id' && window.history.replaceState) {
        var u = new URL(window.location.href);
        u.searchParams.set('variant', e.target.value);
        window.history.replaceState(null, '', u.toString());
      }
    });
    if (nombre)
      nombre.addEventListener('input', function () {
        if (err) err.textContent = '';
        if (slot) slot.classList.remove('bad');
        nombre.removeAttribute('aria-invalid');
        pintar();
      });

    /* Sin nombre válido no se agrega al carrito. Con el carrito lateral disponible, se agrega sin salir de la página */
    form.addEventListener('submit', function (ev) {
      if (!validar()) {
        ev.preventDefault();
        nombre.scrollIntoView({ block: 'center' });
        nombre.focus({ preventScroll: true });
        return;
      }
      if (!SER.cart || !window.fetch || !window.FormData) return; // envío normal: Shopify lleva a la página del carrito
      ev.preventDefault();
      if (comprar.classList.contains('rov-cargando')) return;
      comprar.classList.add('rov-cargando');
      comprar.setAttribute('aria-busy', 'true');
      if (errForm) errForm.textContent = '';
      SER.cart
        .add(new FormData(form))
        .catch(function (e) {
          if (errForm) errForm.textContent = (e && e.datos && e.message) || E.carrito || '';
        })
        .then(function () {
          comprar.classList.remove('rov-cargando');
          comprar.removeAttribute('aria-busy');
        });
    });

    /* Diseños: si una miniatura no carga (están alojadas fuera de la tienda), el botón muestra el nombre del diseño */
    var disenos = q('[data-rov-disenos]', root);
    if (disenos) {
      disenos.addEventListener(
        'error',
        function (e) {
          var l = e.target.tagName === 'IMG' && e.target.closest('.rov-d');
          if (l) l.classList.add('rov-d--sin');
        },
        true
      );
      qa('.rov-d img', disenos).forEach(function (i) {
        if (i.complete && !i.naturalWidth && i.getAttribute('src')) i.closest('.rov-d').classList.add('rov-d--sin');
      });
      // Catálogos en pestañas (solo si hay más de un bloque «Catálogo de diseños»)
      var tabs = qa('[role="tab"]', disenos);
      tabs.forEach(function (t, k) {
        t.addEventListener('click', function () {
          tabs.forEach(function (o) {
            var on = o === t;
            o.setAttribute('aria-selected', on);
            o.tabIndex = on ? 0 : -1;
            var p = document.getElementById(o.getAttribute('aria-controls'));
            if (p) p.hidden = !on;
          });
        });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!d) return;
          var n = tabs[(k + d + tabs.length) % tabs.length];
          n.focus();
          n.click();
        });
      });
    }

    /* Regalos: los que vienen abiertos «salen» de su caja cuando el bloque entra en pantalla (una sola vez) */
    if (reg) {
      if (!quieto && 'IntersectionObserver' in window) {
        var libres = qa('.rov-rg:not(.rov-ex):not(.rov-cerrada)', reg);
        libres.forEach(function (g) {
          g.classList.add('rov-pend');
        });
        var ioReg = new IntersectionObserver(
          function (es) {
            if (
              !es.some(function (x) {
                return x.isIntersecting;
              })
            )
              return;
            ioReg.disconnect();
            libres.forEach(abrir);
          },
          { threshold: 0.5 }
        );
        ioReg.observe(q('.rov-reg3', reg));
      }
      // Si una foto no carga, queda la caja cerrada en lugar de un recuadro vacío
      reg.addEventListener(
        'error',
        function (e) {
          if (e.target.tagName === 'IMG' && e.target.closest('.rov-fi')) e.target.closest('.rov-rg').classList.add('rov-cerrada');
        },
        true
      );
      qa('.rov-fi img', reg).forEach(function (i) {
        if (i.complete && !i.naturalWidth && i.getAttribute('src')) i.closest('.rov-rg').classList.add('rov-cerrada');
      });
      // Al terminar la secuencia se saca rov-anim: queda el estado final sin animaciones ni capas
      qa('.rov-fi', reg).forEach(function (f) {
        f.addEventListener('animationend', function (e) {
          if (e.animationName === 'rov-img1') f.closest('.rov-rg').classList.remove('rov-anim');
        });
      });
    }

    /* Barra fija de abajo (aparece al pasar el botón de compra) y botón para volver arriba */
    if (fijo && comprar && 'IntersectionObserver' in window) {
      if (fjB)
        fjB.addEventListener('click', function () {
          var t = document.getElementById('rov-ofertas');
          if (t) t.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
        });
      if (arriba)
        arriba.addEventListener('click', function () {
          window.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' });
        });
      new IntersectionObserver(function (es) {
        var x = es[0];
        var on = !x.isIntersecting && x.boundingClientRect.top < 0;
        fijo.classList.toggle('on', on);
        fijo.setAttribute('aria-hidden', !on);
        if (fjB) fjB.tabIndex = on ? 0 : -1;
        if (arriba) {
          arriba.tabIndex = on ? 0 : -1;
          arriba.classList.toggle('on', on);
        }
      }).observe(comprar);
    }

    /* Vista previa del sello (assets/sellos.js, window.exSello): encima de las fotos mientras se personaliza, como primera
       miniatura de la galería y, en celular, fija arriba. Se dibuja con el diseño, la frase y el nombre elegidos. */
    var S = window.exSello;
    var stage = q('[data-rov-stage]', root), fija = q('[data-rov-fija]', root), vivo = q('[data-rov-vivo]', root);
    var svgs = [];
    if (S && stage) {
      qa('[data-rov-sello]', root).forEach(function (h) {
        h.innerHTML = S.svg();
        svgs.push(h.firstChild);
      });
    } else {
      // Sin motor (no cargó el script): no se muestra la miniatura vacía
      if (vivo) vivo.remove();
      vivo = null;
      stage = null;
    }
    var tDib = 0;
    function dibujar(p) {
      if (!svgs.length || !p || !p.diseno) return;
      clearTimeout(tDib);
      tDib = setTimeout(function () {
        svgs.forEach(function (el) {
          S.pintar(el, p.diseno, { sup: p.frase, inf: p.nombre || datos.vacio || 'TU NOMBRE' });
        });
      }, 60);
    }
    function movil() {
      return window.innerWidth < 768;
    }
    function fijar(on) {
      if (fija) fija.classList.toggle('on', !!on && movil() && !!stage);
    }

    /* Galería: foto grande que se desliza, contador y miniaturas (la primera es el sello en vivo, índice -1).
       Flechas, teclado, arrastre con el mouse y tira de miniaturas desplazable: assets/galeria.js (window.SERgx). */
    var gal = q('[data-rov-galeria]', root);
    var vista = gal && q('[data-rov-gal-v]', gal);
    var marcarGal = function () {};
    var irGal = function () {};
    if (vista) {
      var minis = qa('.rov-gal-b:not([data-rov-vivo])', gal);
      var num = q('[data-rov-gal-i]', gal);
      var pend = 0;
      var enVivo = function () {
        return !!(stage && stage.classList.contains('on'));
      };
      var foto = function () {
        return Math.round(vista.scrollLeft / Math.max(1, vista.clientWidth));
      };
      marcarGal = function () {
        var k = enVivo() ? -1 : foto();
        if (num) num.textContent = foto() + 1;
        minis.forEach(function (b, i) {
          b.classList.toggle('sel', i === k);
        });
        if (vivo) vivo.classList.toggle('sel', k === -1);
      };
      irGal = function (k) {
        if (k < 0) {
          if (stage) stage.classList.add('on');
          marcarGal();
          return;
        }
        if (stage) stage.classList.remove('on');
        vista.scrollTo({ left: k * vista.clientWidth, behavior: quieto ? 'auto' : 'smooth' });
        marcarGal();
      };
      minis.forEach(function (b, k) {
        b.addEventListener('click', function () {
          irGal(k);
        });
      });
      if (vivo)
        vivo.addEventListener('click', function () {
          irGal(-1);
        });
      var vf = q('[data-rov-ver-fotos]', root);
      if (vf)
        vf.addEventListener('click', function () {
          irGal(foto());
        });
      vista.addEventListener(
        'scroll',
        function () {
          if (pend) return;
          pend = requestAnimationFrame(function () {
            pend = 0;
            marcarGal();
          });
        },
        { passive: true }
      );
      if (window.SERgx)
        window.SERgx({
          marco: q('[data-rov-gal-m]', gal),
          tira: q('[data-rov-gal-t]', gal),
          pasos: function () {
            var p = stage && vivo ? [-1] : [];
            var n = Math.max(1, vista.children.length);
            for (var k = 0; k < n; k++) p.push(k);
            return p;
          },
          actual: function () {
            return enVivo() ? -1 : foto();
          },
          ir: irGal,
          deslizar: enVivo
        });
      marcarGal();
    }

    /* Mientras se personaliza (diseño, frase o nombre) se ve el sello; en celular queda fijo arriba hasta salir de esa parte */
    function editando() {
      if (!stage) return;
      irGal(-1);
      fijar(true);
    }
    if (stage) {
      SER.onPersonalizacion(dibujar);
      form.addEventListener('change', function (e) {
        var n = e.target.name;
        if (n === 'properties[Diseño]' || n === 'properties[Frase superior]') editando();
      });
      if (nombre) {
        nombre.addEventListener('focus', editando);
        nombre.addEventListener('input', function () {
          if (!stage.classList.contains('on')) editando();
        });
      }
      var zona = q('[data-rov-disenos]', root);
      var campoN = nombre && nombre.closest('.rov-campo');
      if ('IntersectionObserver' in window && (zona || campoN)) {
        var vis = {};
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (x) {
            vis[x.target === zona ? 'z' : 'n'] = x.isIntersecting;
          });
          if (!vis.z && !vis.n) fijar(false);
        });
        if (zona) io.observe(zona);
        if (campoN) io.observe(campoN);
      }
      window.addEventListener('load', function () {
        dibujar(ultimo);
      });
    }

    /* Las estrellas llevan a las reseñas solo si hay reseñas en la página */
    var estr = q('[data-rov-estr]', root);
    if (estr && !document.getElementById('rov-resenas')) estr.removeAttribute('href');

    pintar();
    // Al volver con «atrás» el navegador repone lo que estaba escrito y elegido
    window.addEventListener('pageshow', pintar);
  }

  qa('[data-ser-ficha]').forEach(iniciar);
  document.addEventListener('shopify:section:load', function (e) {
    qa('[data-ser-ficha]', e.target).forEach(iniciar);
  });
})();
