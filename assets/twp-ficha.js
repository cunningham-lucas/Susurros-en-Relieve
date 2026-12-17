/* Susurros - tipo TWP. Ficha de producto (sections/main-product.liquid).
   Hace andar el marcado que arma el servidor: elección de diseño, color (con los tachados de cada edición), frase superior, texto con
   contador y validación, tarjetas de edición, vista previa en vivo del sello (motores exSello y exMono, assets/sello-*.js), galería
   con miniaturas, vista previa fija mientras se edita en celular y compra sin salir de la página (carrito lateral de theme.js).

   Reescritura de los bloques code_w7sa, code_9id3, code_stk, code_autor y code_colores de Tiendanube: allá el diseño, el color y la
   opción eran variantes de la tienda; acá la única variante es la edición y lo demás viaja como propiedades de la línea:
   properties[Diseño] (código de producción), properties[Color], properties[Frase superior] y properties[Nombre]
   (properties[Iniciales] en los monogramas). Producción depende de esos nombres: no cambiarlos. */
(function () {
  'use strict';
  var SER = (window.SER = window.SER || {});
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function plata(c) { return '$' + Math.round(c / 100).toLocaleString('es-AR').replace(/,/g, '.'); }
  function movil() { return window.innerWidth < 768; }
  function lista(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }

  function iniciar(root) {
    if (root.twpFicha) return;
    var caja = q('[data-twp-ficha-data]', root), form = q('[data-twp-form]', root);
    if (!caja || !form) return;
    root.twpFicha = 1;
    var D = JSON.parse(caja.textContent), T = D.textos || {};
    var INI = D.tipo === 'ini';
    var V = {};
    (D.variantes || []).forEach(function (v) { v.no = lista(v.coloresNo); V[v.id] = v; });
    var idInput = q('[data-twp-id]', form), comprar = q('[data-twp-comprar]', form), errForm = q('[data-twp-err-form]', form);
    var perso = q('#ex-perso', root), texto = q('[data-twp-texto]', root), slot = q('#ex-slot', root), err = q('#ex-err', root);
    var codInput = q('[data-twp-cod]', root), colorInput = q('[data-twp-color]', root), fraseInput = q('[data-twp-frase]', root);
    var stage = q('[data-twp-stage]', root), fija = q('[data-twp-fija]', root), gal = q('[data-twp-gal]', root), thumbs = q('[data-twp-thumbs]', root);
    var SE = INI ? window.exMono : window.exSello, stages = [], pend = 0;

    function variante() { return V[idInput.value] || D.variantes[0]; }
    function limpio() { return texto ? texto.value.trim().replace(/\s+/g, ' ') : ''; }

    /* ----- Vista previa del sello: la grande (en la galería) y la fija de celular comparten el dibujo ----- */
    if (perso && SE && stage) {
      [stage, fija, q('[data-twp-live-s]', root)].forEach(function (s) { if (s) { s.innerHTML = SE.svg(); stages.push(s); } });
    }
    function dibujar() {
      if (!stages.length) return;
      var cod = codInput.value, t = limpio();
      stages.forEach(function (s) {
        SE.pintar(q('svg', s), cod, { sup: fraseInput ? fraseInput.value : '', inf: t || (INI ? (D.max === 1 ? 'A' : 'AB') : 'TU NOMBRE') });
      });
    }
    /* Mientras se escribe se redibuja 120 ms después de la última tecla (personalizador.md, sección 6) */
    function dibujarLuego() { clearTimeout(pend); pend = setTimeout(dibujar, 120); }

    /* ----- Galería: fotos y, en la primera miniatura, el sello en vivo (índice -1). Flechas, arrastre y tira desplazable:
       assets/galeria.js (window.SERgx) ----- */
    var slides = qa('.twp-slide', gal), live = q('[data-twp-live]', root);
    var botones = thumbs ? qa('button:not([data-twp-live])', thumbs) : [];
    function actualFoto() { return slides.findIndex(function (s) { return s.classList.contains('ex-vis'); }); }
    function enVivo() { return !!(stage && stage.classList.contains('on')); }
    function ver(k) {
      // k < 0: vista previa en vivo
      if (stage) stage.classList.toggle('on', k < 0 || !slides.length);
      if (k >= 0) slides.forEach(function (s, j) { s.classList.toggle('ex-vis', j === k); });
      botones.forEach(function (b, j) { b.classList.toggle('on', k >= 0 && j === k); });
      if (live) live.classList.toggle('on', k < 0);
    }
    botones.forEach(function (b, j) { b.addEventListener('click', function () { ver(j); }); });
    if (live) live.addEventListener('click', function () { ver(-1); });
    // La miniatura en vivo ya muestra el sello dibujado; queda por compatibilidad con quien la llama
    function miniLive() {}
    /* Deslizar en celular cambia de foto (con la vista previa encima, lo maneja galeria.js) */
    if (gal && slides.length > 1) {
      var x0 = null;
      gal.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      gal.addEventListener('touchend', function (e) {
        if (x0 === null || enVivo()) { x0 = null; return; }
        var dx = e.changedTouches[0].clientX - x0, a = actualFoto();
        x0 = null;
        if (Math.abs(dx) < 40) return;
        ver(Math.max(0, Math.min(slides.length - 1, a + (dx < 0 ? 1 : -1))));
      }, { passive: true });
    }
    if (gal && window.SERgx) window.SERgx({
      marco: gal,
      tira: thumbs,
      pasos: function () { var p = live && stage ? [-1] : []; slides.forEach(function (s, j) { p.push(j); }); return p; },
      actual: function () { return enVivo() ? -1 : Math.max(0, actualFoto()); },
      ir: ver,
      deslizar: enVivo
    });

    /* ----- Vista previa fija en celular, solo mientras se edita ----- */
    function fijar(on) { if (fija) fija.classList.toggle('on', !!on && movil()); }
    function editando() { fijar(true); ver(-1); }

    /* ----- Colores: los que no van con la edición elegida se ven tachados y no se pueden elegir ----- */
    function colores() {
      var no = variante().no || [], elegido = colorInput ? colorInput.value : '';
      var bs = qa('.ex-c', root).filter(function (b) { return !b.hasAttribute('data-id'); });
      if (!bs.length || !colorInput) return;
      if (no.indexOf(elegido) >= 0 || !bs.some(function (b) { return b.dataset.v === elegido; })) {
        var libre = bs.filter(function (b) { return no.indexOf(b.dataset.v) < 0; });
        var def = libre.filter(function (b) { return b.dataset.v === D.defecto; })[0] || libre[0];
        elegido = def ? def.dataset.v : elegido;
        colorInput.value = elegido;
      }
      bs.forEach(function (b) {
        var x = no.indexOf(b.dataset.v) >= 0, on = !x && b.dataset.v === elegido;
        b.classList.toggle('ex-c-no', x);
        b.classList.toggle('sel', on);
        if (x) { b.setAttribute('aria-disabled', 'true'); b.removeAttribute('aria-pressed'); b.title = b.dataset.v + ': no disponible'; }
        else { b.removeAttribute('aria-disabled'); b.setAttribute('aria-pressed', on); b.title = b.dataset.v; }
      });
      var ln = q('#ex-ln-c', root);
      if (ln) ln.textContent = elegido;
    }

    /* ----- Pintar: todo lo que depende de la variante y de lo elegido ----- */
    function pintar() {
      var v = variante();
      qa('.ex-deal, .ex-pill, .ex-c[data-id]', root).forEach(function (b) {
        var on = String(b.dataset.id) === String(v.id);
        b.classList.toggle('sel', on);
        b.setAttribute('aria-pressed', on);
      });
      var sel = q('[data-twp-sel]', root);
      if (sel) sel.value = v.id;
      var monto = q('#ex-monto', root);
      if (monto) monto.textContent = v.titulo;
      if (D.tipo === 'stk') { var lc = q('#ex-ln-c', root); if (lc) lc.textContent = v.titulo; }
      colores();
      // Precio chico (fichas sin tarjetas de edición)
      var pp = q('[data-twp-pprice]', root);
      if (pp) {
        var antes = v.antes > v.precio ? v.antes : 0, off = q('.ex-pp-off', pp);
        q('b', pp).textContent = plata(v.precio);
        q('s', pp).textContent = antes ? plata(antes) : '';
        off.hidden = !antes;
        if (antes) off.textContent = '-' + Math.round((antes - v.precio) * 100 / antes) + ' %';
      }
      var cuota = q('[data-twp-cuota]', root), transf = q('[data-twp-transf]', root);
      if (cuota) cuota.textContent = plata(v.precio / D.cuotas);
      if (transf) transf.textContent = plata(v.precio * (100 - D.pct) / 100);
      if (comprar) {
        comprar.disabled = !v.disponible;
        comprar.textContent = v.disponible ? T.comprar : T.agotado;
      }
      if (texto) q('#ex-cont', root).textContent = texto.value.length + '/' + D.max;
    }
    function elegir(id) {
      if (!V[id] || String(idInput.value) === String(id)) return;
      idInput.value = id;
      pintar();
      // La variante elegida queda en la dirección, para poder compartirla
      if (window.history.replaceState) {
        var u = new URL(window.location.href);
        u.searchParams.set('variant', id);
        window.history.replaceState(null, '', u.toString());
      }
    }

    /* ----- Validación del texto ----- */
    function validar() {
      if (!texto) return true;
      var v = limpio(), msg = '';
      if (!v) msg = T.errVacio;
      else if (INI && v.length < D.max) msg = T.errVacio;
      else if (v.length > D.max) msg = 'Máximo ' + D.max + ' caracteres.';
      else if (INI ? !/^[A-ZÁÉÍÓÚÜÑ]+$/.test(v) : !/^[A-ZÁÉÍÓÚÜÑ0-9 .,'&-]+$/i.test(v)) msg = INI ? T.errLetras : T.errCaracteres;
      if (!msg) texto.value = v; // el nombre viaja tal cual, ya limpio (con sus minúsculas)
      err.textContent = msg;
      slot.classList.toggle('bad', !!msg);
      texto.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    /* ----- Eventos ----- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b || !root.contains(b)) return;
      if (b.classList.contains('ex-d')) {
        qa('.ex-d', perso).forEach(function (x) { var on = x === b; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); });
        codInput.value = b.dataset.cod;
        q('#ex-ln-d', root).textContent = b.dataset.v;
        miniLive(); editando(); dibujar();
      } else if (b.classList.contains('ex-c') && !b.hasAttribute('data-id')) {
        if (b.classList.contains('ex-c-no')) return;
        colorInput.value = b.dataset.v;
        colores();
      } else if (b.classList.contains('ex-f')) {
        qa('.ex-f', perso).forEach(function (x) { var on = x === b; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); });
        fraseInput.value = b.dataset.v;
        editando(); dibujar();
      } else if (b.hasAttribute('data-id')) {
        elegir(b.dataset.id);
      }
    });
    var sel = q('[data-twp-sel]', root);
    if (sel) sel.addEventListener('change', function () { elegir(sel.value); });

    if (texto) {
      texto.addEventListener('input', function () {
        var p = texto.selectionStart;
        if (INI) {
          // Iniciales: solo letras, en mayúsculas, y el máximo
          texto.value = texto.value.toUpperCase().replace(/[^A-ZÁÉÍÓÚÜÑ]/g, '').slice(0, D.max);
          p = Math.min(p, texto.value.length);
          texto.setSelectionRange(p, p);
        }
        err.textContent = ''; slot.classList.remove('bad'); texto.removeAttribute('aria-invalid');
        q('#ex-cont', root).textContent = texto.value.length + '/' + D.max;
        dibujarLuego();
      });
      texto.addEventListener('focus', editando);
    }

    /* Si una miniatura no carga (están alojadas fuera de la tienda), el botón muestra el nombre del diseño */
    if (perso) {
      perso.addEventListener('error', function (e) {
        var i = e.target;
        if (i.tagName === 'IMG' && i.parentNode.classList.contains('ex-d')) {
          var s = document.createElement('span');
          s.textContent = i.parentNode.dataset.v;
          i.replaceWith(s);
        }
      }, true);
      /* En celular el selector es una tira horizontal: al entrar solo se piden las 6 primeras miniaturas; el resto, con el primer gesto */
      var minis = function () { qa('img[data-ex-src]', perso).forEach(function (i) { i.src = i.getAttribute('data-ex-src'); i.removeAttribute('data-ex-src'); }); };
      if (movil()) ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, minis, { once: true, passive: true, capture: true }); });
      else minis();
      var tira = q('.ex-disenos', perso), barra = q('.ex-prog i', perso);
      if (tira && barra) tira.addEventListener('scroll', function () {
        var max = tira.scrollWidth - tira.clientWidth, pista = barra.parentNode.clientWidth - barra.offsetWidth;
        barra.style.transform = 'translateX(' + Math.round(max > 0 ? tira.scrollLeft / max * pista : 0) + 'px)';
      }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) fijar(false); }).observe(perso);
    }

    /* Sin texto válido no se agrega al carrito. Con el carrito lateral disponible, se agrega sin salir de la página */
    form.addEventListener('submit', function (ev) {
      if (!validar()) {
        ev.preventDefault();
        editando();
        texto.scrollIntoView({ block: 'center' });
        texto.focus({ preventScroll: true });
        return;
      }
      fijar(false);
      if (!SER.cart || !window.fetch || !window.FormData) return; // envío normal: Shopify lleva a la página del carrito
      ev.preventDefault();
      if (comprar.classList.contains('cargando')) return;
      comprar.classList.add('cargando');
      comprar.setAttribute('aria-busy', 'true');
      if (errForm) errForm.textContent = '';
      SER.cart.add(new FormData(form))
        .catch(function (e) { if (errForm) errForm.textContent = (e && e.datos && e.message) || T.errCarrito || ''; })
        .then(function () { comprar.classList.remove('cargando'); comprar.removeAttribute('aria-busy'); });
    });

    pintar();
    miniLive();
    dibujar();
    window.addEventListener('pageshow', pintar);
  }

  function todas(r) { qa('[data-twp-ficha]', r || document).forEach(iniciar); }
  todas();
  document.addEventListener('shopify:section:load', function (e) { todas(e.target); });
})();
