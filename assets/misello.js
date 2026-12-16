/* Susurros - tipo MiSello. Comportamiento común (sin librerías): menú, cajón del menú en celular, acordeones de a uno,
   carruseles por desplazamiento con flechas y videos que se piden recién cerca de la pantalla.
   El carrito y la cuenta regresiva están en theme.js. */
(function () {
  'use strict';
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var MENOS = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAUSA = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M1 0h3v12H1zM6 0h3v12H6z" fill="currentColor"/></svg>';
  var PLAY = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg>';

  /* ---------- Menú de escritorio: los desplegables se cierran al hacer clic afuera o con Escape ---------- */
  document.addEventListener('click', function (e) {
    qa('.ms-nav details[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    qa('.ms-nav details[open]').forEach(function (d) { d.open = false; var s = q('summary', d); if (s) s.focus(); });
  });

  /* ---------- Cajón del menú (celular) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ms-menu-abrir],[data-ms-menu-cerrar]');
    var c = q('[data-ms-cajon]');
    if (!c) return;
    if (t && t.hasAttribute('data-ms-menu-abrir')) {
      if (c.showModal) c.showModal(); else c.setAttribute('open', '');
      t.setAttribute('aria-expanded', 'true');
    } else if ((t && t.hasAttribute('data-ms-menu-cerrar')) || e.target === c) {
      if (c.close) c.close(); else c.removeAttribute('open');
      var b = q('[data-ms-menu-abrir]'); if (b) b.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- Acordeones de a uno: <details name>; respaldo para navegadores que no lo entienden ---------- */
  if (!('name' in HTMLDetailsElement.prototype)) {
    document.addEventListener('toggle', function (e) {
      var d = e.target, n = d.getAttribute && d.getAttribute('name');
      if (d.tagName !== 'DETAILS' || !d.open || !n) return;
      qa('details[name="' + n + '"]').forEach(function (o) { if (o !== d) o.open = false; });
    }, true);
  }

  /* ---------- Carrusel por desplazamiento: [data-ms-car] con una pista [data-ms-pista] y flechas [data-d] ----------
     Las flechas avanzan una tarjeta y se ocultan en los extremos; un aviso (role=status) dice en qué tarjeta quedó. */
  function carrusel(c) {
    if (c.msCar) return; c.msCar = 1;
    var p = q('[data-ms-pista]', c), bt = qa('button[data-d]', c), st = q('[role="status"]', c), ult = -1;
    if (!p) return;
    function items() { return p.children.length === 1 && p.children[0].children.length > 1 ? p.children[0].children : p.children; }
    function paso() { var t = items(); return t.length > 1 ? t[1].offsetLeft - t[0].offsetLeft || p.clientWidth : p.clientWidth; }
    function actual() { return Math.max(0, Math.min(items().length - 1, Math.round(p.scrollLeft / paso()))); }
    function estado(avisar) {
      var ini = p.scrollLeft <= 4, fin = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4;
      bt.forEach(function (b) { b.hidden = +b.dataset.d < 0 ? ini : fin; });
      var n = actual();
      if (avisar && st && n !== ult) st.textContent = (n + 1) + ' de ' + items().length;
      ult = n;
    }
    bt.forEach(function (b) {
      b.addEventListener('click', function () { p.scrollBy({ left: paso() * +b.dataset.d, behavior: MENOS ? 'auto' : 'smooth' }); });
    });
    var t;
    p.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { estado(true); }, 100); }, { passive: true });
    estado(false);
    if (window.ResizeObserver) new ResizeObserver(function () { estado(false); }).observe(p);
  }

  /* ---------- Videos: video[data-src] se pide recién a 300 px de la pantalla; botón de pausa al lado ---------- */
  function video(v) {
    if (v.msVideo) return; v.msVideo = 1;
    var bt = v.parentNode.querySelector('[data-ms-pausa]');
    function pp() {
      if (!bt) return;
      bt.setAttribute('aria-label', v.paused ? 'Reproducir el video' : 'Pausar el video');
      bt.innerHTML = v.paused ? PLAY : PAUSA;
    }
    if (bt) {
      bt.addEventListener('click', function () {
        if (v.paused) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(function () {}); } else v.pause();
      });
      v.addEventListener('play', pp); v.addEventListener('pause', pp); pp();
    }
    function cargar() {
      if (v.dataset.poster) v.poster = v.dataset.poster;
      if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); }
      if (!MENOS) { v.muted = true; v.autoplay = true; v.play().catch(function () {}); } else v.controls = true;
    }
    if (!('IntersectionObserver' in window)) return cargar();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); cargar(); } }, { rootMargin: '300px 0px' });
    io.observe(v);
  }

  function armar(r) {
    qa('[data-ms-car]', r).forEach(carrusel);
    qa('video[data-src]', r).forEach(video);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { armar(document); }); else armar(document);
  document.addEventListener('shopify:section:load', function (e) { armar(e.target); });
  window.SER = window.SER || {};
  window.SER.msArmar = armar;
})();
