/* Susurros - tipo TWP. Comportamiento común de todas las páginas: desplegables del menú (se abren con clic, como en el lienzo),
   panel del menú en celular con subpaneles, panel de búsqueda, puntos de los carruseles de celular, acordeones (.ex-ac),
   videos que se piden al acercarse a la pantalla y enlaces internos que dejan lugar al encabezado fijo.
   El carrito lateral está en theme.js (viene del tema Rovemira). Sin dependencias. */
(function () {
  'use strict';
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ----- Menú de computadora: desplegables con clic; se cierran con Escape, con otro clic o al salir con el teclado ----- */
  function cerrarDD(salvo) {
    qa('[data-twp-dd].on').forEach(function (d) {
      if (d === salvo) return;
      d.classList.remove('on');
      q('button', d).setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-twp-dd] > button');
    if (b) {
      var d = b.parentNode, on = !d.classList.contains('on');
      cerrarDD(d);
      d.classList.toggle('on', on);
      b.setAttribute('aria-expanded', on);
      return;
    }
    if (!e.target.closest || !e.target.closest('[data-twp-dd]')) cerrarDD();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var d = q('[data-twp-dd].on');
    if (d) { cerrarDD(); q('button', d).focus(); }
    var bs = q('#twp-busca');
    if (bs && !bs.hidden) cerrarBusca();
  });
  document.addEventListener('focusin', function (e) {
    var d = q('[data-twp-dd].on');
    if (d && !d.contains(e.target)) cerrarDD();
  });

  /* ----- Panel del menú (celular) ----- */
  var panel = q('#twp-panel');
  function cerrarSubs() { qa('.twp-panel__sub', panel).forEach(function (s) { s.classList.remove('on'); s.setAttribute('inert', ''); }); }
  if (panel) {
    cerrarSubs();
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-twp-menu-open],[data-twp-menu-close],[data-twp-sub-open],[data-twp-sub-close]');
      if (!t) {
        // Navegadores sin closedby: un toque sobre el fondo cierra el panel
        if (e.target === panel && panel.open) panel.close();
        return;
      }
      if (t.hasAttribute('data-twp-menu-open')) {
        if (panel.showModal) panel.showModal(); else panel.setAttribute('open', '');
      } else if (t.hasAttribute('data-twp-menu-close')) {
        if (panel.close) panel.close(); else panel.removeAttribute('open');
      } else if (t.hasAttribute('data-twp-sub-open')) {
        var s = document.getElementById(t.getAttribute('data-twp-sub-open'));
        if (s) { s.removeAttribute('inert'); s.classList.add('on'); var v = q('.twp-panel__volver', s); if (v) v.focus({ preventScroll: true }); s.parentNode.scrollLeft = 0; }
      } else {
        var sub = t.closest('.twp-panel__sub');
        sub.classList.remove('on'); sub.setAttribute('inert', '');
        var ab = q('[data-twp-sub-open="' + sub.id + '"]', panel);
        if (ab) ab.focus();
      }
    });
    panel.addEventListener('close', cerrarSubs);
  }

  /* ----- Panel de búsqueda ----- */
  function cerrarBusca() {
    var b = q('#twp-busca');
    if (!b) return;
    b.hidden = true;
    var ab = q('[data-twp-busca-open]');
    if (ab) ab.focus();
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-twp-busca-open]')) {
      var b = q('#twp-busca');
      b.hidden = false;
      q('input[type=search]', b).focus();
    } else if (e.target.closest('[data-twp-busca-close]')) cerrarBusca();
  });

  /* ----- Carruseles de celular: un punto por tarjeta, marca la que está a la vista (puntos() del bloque home) ----- */
  function puntos(car) {
    var hijos = car.children;
    if (hijos.length < 2 || car.twpPuntos) return;
    car.twpPuntos = 1;
    var d = document.createElement('div');
    d.className = 'ex-dots';
    for (var k = 0; k < hijos.length; k++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la tarjeta ' + (k + 1));
      d.appendChild(b);
    }
    car.after(d);
    function paso() { return hijos[1].offsetLeft - hijos[0].offsetLeft || 1; }
    function marcar() {
      var a = Math.round(car.scrollLeft / paso());
      qa('button', d).forEach(function (p, i) { p.classList.toggle('on', i === a); p.setAttribute('aria-current', i === a); });
    }
    qa('button', d).forEach(function (p, i) {
      p.addEventListener('click', function () { car.scrollTo({ left: i * paso(), behavior: 'smooth' }); });
    });
    car.addEventListener('scroll', marcar, { passive: true });
    marcar();
  }

  /* ----- Acordeones .ex-ac (descripción y preguntas de la ficha; página de preguntas) ----- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ex-ac-b');
    if (!b) return;
    var abre = b.getAttribute('aria-expanded') !== 'true', p = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-expanded', abre);
    if (p) { p.classList.toggle('on', abre); p.inert = !abre; }
  });

  /* ----- Videos e imágenes animadas: se piden recién a 300 px de la pantalla. Con «menos movimiento», el video no arranca solo ----- */
  function tarde(root) {
    var vs = qa('video[data-src], img[data-ex-src]', root).filter(function (v) { return !v.closest('.ex-d'); }); // las miniaturas de diseños las maneja twp-ficha.js
    if (!vs.length) return;
    if (!('IntersectionObserver' in window)) { vs.forEach(cargar); return; }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { o.unobserve(x.target); cargar(x.target); } });
    }, { rootMargin: '300px' });
    vs.forEach(function (v) { o.observe(v); });
  }
  function cargar(v) {
    if (v.tagName === 'IMG') { var u = v.getAttribute('data-ex-src'); if (u) { v.src = u; v.removeAttribute('data-ex-src'); } return; }
    if (!v.dataset.src) return;
    if (v.dataset.poster) v.poster = v.dataset.poster;
    v.src = v.dataset.src;
    v.removeAttribute('data-src');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.controls = true;
    else { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
  }
  /* Botón de pausa de la cabecera de categorías (WCAG 2.2.2) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sdl-ch-pp');
    if (!b) return;
    var v = q('video', b.parentNode);
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
    b.setAttribute('aria-label', v.paused ? 'Reproducir la animación' : 'Pausar la animación');
    b.classList.toggle('pausa', v.paused);
  });

  /* ----- Enlaces a un ancla de la misma página: dejan lugar al encabezado fijo ----- */
  function alto() { var h = q('.twp-head-wrap'); document.documentElement.style.setProperty('--twp-head', (h ? h.offsetHeight : 0) + 'px'); }

  function iniciar(root) {
    qa('[data-twp-car]', root).forEach(puntos);
    tarde(root);
  }
  alto();
  window.addEventListener('resize', alto);
  iniciar(document);
  document.addEventListener('shopify:section:load', function (e) { iniciar(e.target); });
})();
