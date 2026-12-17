/* Susurros en Relieve: navegación de la galería de la ficha (igual en los tres temas; 16/12/2026).
   - Flechas sobre la foto grande (también en celular), teclas ← → y arrastre con el mouse.
   - Tira de miniaturas: flechas en los costados cuando no entran todas, arrastre con el mouse y la miniatura elegida
     siempre a la vista.
   Cada tema le pasa cómo moverse por su galería:
     window.SERgx({
       marco: elemento sobre el que van las flechas (position: relative),
       tira: contenedor de las miniaturas (o null),
       pasos: function () { return [..índices..] }   // -1 = vista previa del sello; 0.. = fotos
       actual: function () { return índice }          // el que se ve ahora
       ir: function (k) { ... }                       // mostrar ese índice
       deslizar: function () { return true/false }    // si gx maneja el deslizamiento táctil (cuando no lo hace el navegador)
     });
   Sin librerías. */
(function () {
  'use strict';
  if (window.SERgx) return;

  var css =
    '.gx-f{position:absolute;top:50%;z-index:8;display:grid;place-items:center;width:40px;height:40px;margin-top:-20px;padding:0;border:0;border-radius:50%;' +
    'background:rgba(255,255,255,.88);color:#121212;box-shadow:0 1px 6px rgba(0,0,0,.18);cursor:pointer;transition:opacity .2s,background .2s}' +
    '.gx-f:hover{background:#fff}.gx-f:focus-visible{outline:2px solid #121212;outline-offset:2px}' +
    '.gx-f svg{width:18px;height:18px;display:block}.gx-f--a{left:10px}.gx-f--s{right:10px}' +
    '.gx-m{cursor:grab;-webkit-user-select:none;user-select:none}.gx-m.gx-arr{cursor:grabbing}.gx-m img{-webkit-user-drag:none}' +
    '.gx-t{position:relative;min-width:0}.gx-t>*:first-child{scroll-behavior:smooth}.gx-t.gx-arr>*:first-child{scroll-behavior:auto;cursor:grabbing}' +
    '.gx-t img{-webkit-user-drag:none}' +
    '.gx-tf{position:absolute;top:50%;z-index:3;display:grid;place-items:center;width:30px;height:30px;margin-top:-15px;padding:0;border:1px solid #ddd;' +
    'border-radius:50%;background:#fff;color:#121212;box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer;transition:opacity .2s}' +
    '.gx-tf svg{width:14px;height:14px;display:block}.gx-tf--a{left:-6px}.gx-tf--s{right:-6px}.gx-tf[hidden]{display:none}' +
    '@media (max-width:767px){.gx-f{width:34px;height:34px;margin-top:-17px}.gx-f--a{left:8px}.gx-f--s{right:8px}.gx-tf{width:26px;height:26px;margin-top:-13px}.gx-tf--a{left:-4px}.gx-tf--s{right:-4px}}' +
    '@media (prefers-reduced-motion:reduce){.gx-t>*:first-child{scroll-behavior:auto}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var FLECHA = {
    a: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };

  function boton(cls, lado, etiqueta) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls + ' ' + cls + '--' + lado;
    b.setAttribute('aria-label', etiqueta);
    b.innerHTML = FLECHA[lado];
    return b;
  }

  /* Arrastre con el mouse (el dedo lo maneja el navegador o el tema). Devuelve true si hubo arrastre, para anular el clic. */
  function arrastre(el, marcaEn, mover, soltar) {
    var x0 = null, ult = 0, movio = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      // Sobre las flechas no se arrastra; sobre las miniaturas sí (son botones, pero el clic se anula solo si hubo arrastre)
      if (e.target.closest('.gx-f, .gx-tf')) return;
      x0 = ult = e.clientX;
      movio = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      if (!movio && Math.abs(e.clientX - x0) > 5) {
        movio = true;
        marcaEn.classList.add('gx-arr');
      }
      if (movio && mover) mover(e.clientX - ult);
      ult = e.clientX;
    });
    window.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      x0 = null;
      marcaEn.classList.remove('gx-arr');
      if (movio && soltar) soltar(dx);
    });
    // Si hubo arrastre, el clic que sigue no cuenta
    el.addEventListener('click', function (e) {
      if (movio) {
        e.preventDefault();
        e.stopPropagation();
        movio = false;
      }
    }, true);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  window.SERgx = function (o) {
    var marco = o.marco, tira = o.tira;
    if (!marco || marco.gx) return;
    marco.gx = 1;

    // Con clics seguidos la foto todavía se está deslizando: se parte del último destino pedido, no de lo que se ve
    var dest = null, tDest = 0;
    function paso(d) {
      var p = o.pasos(), ahora = Date.now();
      if (p.length < 2) return;
      var i = p.indexOf(dest !== null && ahora - tDest < 700 ? dest : o.actual());
      if (i < 0) i = 0;
      dest = p[(i + d + p.length) % p.length];
      tDest = ahora;
      o.ir(dest);
    }

    /* ----- Flechas sobre la foto grande ----- */
    var fa = boton('gx-f', 'a', 'Foto anterior'), fs = boton('gx-f', 's', 'Foto siguiente');
    fa.addEventListener('click', function (e) { e.stopPropagation(); paso(-1); });
    fs.addEventListener('click', function (e) { e.stopPropagation(); paso(1); });
    marco.appendChild(fa);
    marco.appendChild(fs);
    function flechas() {
      var hay = o.pasos().length > 1;
      fa.hidden = fs.hidden = !hay;
    }
    flechas();

    /* ----- Teclado y arrastre sobre la foto grande ----- */
    marco.classList.add('gx-m');
    marco.addEventListener('keydown', function (e) {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); }
    });
    arrastre(marco, marco, null, function (dx) { if (Math.abs(dx) > 40) paso(dx < 0 ? 1 : -1); });

    /* ----- Deslizar con el dedo cuando el tema lo pide (p. ej. con la vista previa encima de las fotos) ----- */
    var tx = null, ty = 0;
    marco.addEventListener('touchstart', function (e) {
      if (!o.deslizar || !o.deslizar()) { tx = null; return; }
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    }, { passive: true });
    marco.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      tx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) paso(dx < 0 ? 1 : -1);
    }, { passive: true });

    if (!tira) return { flechas: flechas };

    /* ----- Tira de miniaturas ----- */
    var caja = document.createElement('div');
    caja.className = 'gx-t';
    tira.parentNode.insertBefore(caja, tira);
    caja.appendChild(tira);
    var ta = boton('gx-tf', 'a', 'Ver miniaturas anteriores'), ts = boton('gx-tf', 's', 'Ver más miniaturas');
    caja.appendChild(ta);
    caja.appendChild(ts);
    function bordes() {
      var max = tira.scrollWidth - tira.clientWidth;
      ta.hidden = !(max > 2 && tira.scrollLeft > 2);
      ts.hidden = !(max > 2 && tira.scrollLeft < max - 2);
    }
    ta.addEventListener('click', function () { tira.scrollBy({ left: -tira.clientWidth * 0.7 }); });
    ts.addEventListener('click', function () { tira.scrollBy({ left: tira.clientWidth * 0.7 }); });
    tira.addEventListener('scroll', bordes, { passive: true });
    window.addEventListener('resize', bordes);
    if ('ResizeObserver' in window) new ResizeObserver(bordes).observe(tira);
    arrastre(tira, caja, function (d) { tira.scrollLeft -= d; }, null);

    // La miniatura elegida queda a la vista (sin mover la página)
    function aLaVista() {
      var b = tira.querySelector('.sel, .on');
      if (!b) return;
      var l = b.getBoundingClientRect().left - tira.getBoundingClientRect().left + tira.scrollLeft, r = l + b.offsetWidth;
      if (l < tira.scrollLeft) tira.scrollLeft = l - 8;
      else if (r > tira.scrollLeft + tira.clientWidth) tira.scrollLeft = r - tira.clientWidth + 8;
    }
    if ('MutationObserver' in window) {
      var pend = 0;
      new MutationObserver(function () {
        if (pend) return;
        pend = requestAnimationFrame(function () { pend = 0; aLaVista(); bordes(); flechas(); });
      }).observe(tira, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    bordes();
    setTimeout(bordes, 600);
    return { flechas: flechas };
  };
})();
