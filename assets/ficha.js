/* Susurros - tipo MiSello. Ficha de producto (sin librerías).
   - Personalizador con vista previa en vivo: arma la grilla de diseños del catálogo del producto (prefijo de los códigos de
     assets/sellos.js, o los cinco bordes de assets/mono.js), y dibuja el sello con el motor que corresponda
     (window.exSello o window.exMono: misma interfaz, svg() y pintar(svg, código, { sup, inf })).
   - Lo que viaja al carrito como propiedades de la línea: Diseño (código de producción), Color, Frase superior y Nombre
     (o Iniciales en los monogramas). «_Nombre del diseño» es solo para mostrarlo en el carrito.
   - Ediciones (variantes): precio de arriba, tarjeta elegida y colores tachados por edición.
   - Galería: miniaturas (la primera es el sello en vivo), contador, flechas y, encima, la vista previa mientras se personaliza
     (en celular, fija arriba).
   - Agregar al carrito sin salir de la página (SER.cart de theme.js); sin nombre válido no se agrega.
   Otro script puede enterarse de cada cambio: document.addEventListener('ser:personalizacion', e => e.detail). */
(function () {
  'use strict';
  var SER = (window.SER = window.SER || {});
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plata(c) { return SER.plata ? SER.plata(c) : '$' + Math.round(c / 100).toLocaleString('es-AR'); }
  function movil() { return window.innerWidth < 768; }

  /* Galería: foto grande que se desliza, miniaturas y, como primera miniatura, el sello en vivo (índice -1).
     Flechas, teclado, arrastre con el mouse y tira de miniaturas desplazable: assets/galeria.js (window.SERgx). */
  function galeria(root, stage) {
    var v = q('[data-ms-gal-v]', root), t = q('[data-ms-gal-t]', root), n = q('[data-ms-gal-i]', root);
    if (!v) return { ir: function () {}, marcar: function () {} };
    var bt = t ? qa('button:not([data-ms-gal-vivo])', t) : [], vivo = t && q('[data-ms-gal-vivo]', t);
    var conVivo = !!(vivo && stage);
    function enVivo() { return !!(stage && stage.classList.contains('on')); }
    function foto() { return Math.round(v.scrollLeft / (v.clientWidth || 1)); }
    function actual() { return enVivo() ? -1 : foto(); }
    function marcar() {
      var i = actual();
      if (n) n.textContent = Math.max(0, foto()) + 1;
      bt.forEach(function (b, k) { b.classList.toggle('sel', k === i); });
      if (vivo) vivo.classList.toggle('sel', i === -1);
    }
    function ir(i, suave) {
      if (i < 0) { if (stage) stage.classList.add('on'); marcar(); return; }
      if (stage) stage.classList.remove('on');
      v.scrollTo({ left: i * v.clientWidth, behavior: suave ? 'smooth' : 'auto' });
      marcar();
    }
    bt.forEach(function (b, k) { b.addEventListener('click', function () { ir(k, true); }); });
    if (vivo) vivo.addEventListener('click', function () { ir(-1); });
    var tm;
    v.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(marcar, 80); }, { passive: true });
    if (window.SERgx) window.SERgx({
      marco: q('.ms-gal__marco', root),
      tira: t,
      pasos: function () { var p = conVivo ? [-1] : []; for (var k = 0; k < bt.length; k++) p.push(k); if (!bt.length && v.children.length) p.push(0); return p; },
      actual: actual,
      ir: function (k) { ir(k, true); },
      deslizar: enVivo
    });
    marcar();
    return { ir: ir, marcar: marcar };
  }

  function ficha(root) {
    if (root.msFicha) return; root.msFicha = 1;
    var dato = q('[data-ms-ficha-data]', root), CFG = {};
    try { CFG = JSON.parse(dato.textContent); } catch (e) {}
    var form = q('[data-ms-form]', root);
    if (!form) return;
    var MODO = CFG.modo, PERSO = MODO === 'sello' || MODO === 'mono';
    var S = MODO === 'sello' ? window.exSello : MODO === 'mono' ? window.exMono : null;
    var comprar = q('[data-ms-comprar]', root), errForm = q('[data-ms-err-form]', root);
    var texto = q('[data-ms-texto]', root), slot = q('[data-ms-slot]', root), err = q('[data-ms-err]', root), cont = q('[data-ms-cont]', root);
    var stage = q('[data-ms-stage]', root), fija = q('[data-ms-fija]', root), perso = q('#ex-perso', root);
    var svgs = [], DIS = [], cod = '';
    var gal = galeria(root, (MODO === 'sello' || MODO === 'mono') ? stage : null);

    /* ---------- Variante elegida ---------- */
    function variante() {
      var r = q('input[name="id"]:checked', form), s = q('select[name="id"]', form), h = q('input[type="hidden"][name="id"]', form);
      var id = r ? r.value : s ? s.value : h ? h.value : '';
      for (var i = 0; i < (CFG.variantes || []).length; i++) if (String(CFG.variantes[i].id) === String(id)) return CFG.variantes[i];
      return (CFG.variantes || [])[0];
    }
    function lista(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }

    /* ---------- Precio de arriba, tarjetas y colores según la variante ---------- */
    function pintarVariante() {
      var v = variante();
      if (!v) return;
      var antes = v.antes > v.precio ? v.antes : 0;
      var a = q('[data-ms-antes]', root), p = q('[data-ms-ahora]', root), o = q('[data-ms-oferta]', root);
      if (p) p.textContent = plata(v.precio);
      if (a) { a.textContent = antes ? plata(antes) : ''; a.hidden = !antes; }
      if (o) o.hidden = !antes;
      var tr = q('[data-ms-transf]', root), cu = q('[data-ms-cuota]', root);
      if (tr) tr.textContent = plata(v.precio * (100 - (CFG.transferencia || 0)) / 100);
      if (cu) cu.textContent = plata(v.precio / (CFG.cuotas || 1));
      var pp = q('[data-ms-pp]', root), ppa = q('[data-ms-pp-antes]', root);
      if (pp) pp.textContent = plata(v.precio);
      if (ppa) ppa.textContent = antes ? plata(antes) : '';
      var ln = q('[data-ms-ln-v]', root);
      if (ln) ln.textContent = v.titulo;
      qa('.ex-deal', form).forEach(function (d) { var i = q('input', d); d.classList.toggle('sel', !!(i && i.checked)); });
      if (comprar) { comprar.disabled = !v.disponible; comprar.textContent = v.disponible ? CFG.textoComprar : CFG.textoAgotado; }
      // Colores que no existen en esta edición: tachados y sin poder elegirse; si el elegido queda tachado, vuelve al de por defecto
      var no = lista(v.coloresNo), cambio = false;
      qa('[data-ms-colores] .ex-c', root).forEach(function (c) {
        var i = q('input', c), fuera = no.indexOf(i.value) >= 0;
        c.classList.toggle('ex-c-no', fuera);
        i.disabled = fuera;
        c.title = i.value + (fuera ? ': no disponible' + (v.titulo ? ' en ' + v.titulo : '') : '');
        if (fuera && i.checked) { i.checked = false; cambio = true; }
      });
      if (cambio || !q('[data-ms-colores] input:checked', root)) {
        var d = qa('[data-ms-colores] input', root).filter(function (i) { return !i.disabled; });
        var def = d.filter(function (i) { return i.value === CFG.colorDefecto; })[0] || d[0];
        if (def) def.checked = true;
      }
      var c = q('[data-ms-colores] input:checked', root), lc = q('[data-ms-ln-c]', root);
      if (lc) lc.textContent = c ? c.value : '';
      // Foto de la variante, si tiene una asignada (stickers por color)
      if (v.foto > 0 && MODO === 'stickers') gal.ir(v.foto - 1, true);
    }

    /* ---------- Vista previa ---------- */
    function limpio() { return texto ? texto.value.trim().replace(/\s+/g, ' ') : ''; }
    function frase() { var f = q('input[name="properties[Frase superior]"]:checked', form); return f ? f.value : ''; }
    function dibujar() {
      if (!S || !cod) return;
      var t = limpio() || CFG.vacio || 'TU NOMBRE';
      svgs.forEach(function (el) { S.pintar(el, cod, { sup: frase(), inf: t }); });
    }
    function fijar(on) { if (fija) fija.classList.toggle('on', !!on && movil()); }
    function editando() { fijar(true); if (stage && S) { stage.classList.add('on'); gal.marcar(); } }
    function avisar() {
      var c = q('[data-ms-colores] input:checked', root), v = variante();
      document.dispatchEvent(new CustomEvent('ser:personalizacion', { detail: { diseno: cod, color: c ? c.value : '', frase: frase(), texto: limpio(), variante: v && v.id } }));
    }
    function elegirDiseno(c) {
      var d = DIS.filter(function (x) { return x.cod === c; })[0] || DIS[0];
      if (!d) return;
      cod = d.cod;
      var ic = q('[data-ms-cod]', root), inm = q('[data-ms-cod-nombre]', root), ln = q('[data-ms-ln-d]', root);
      if (ic) ic.value = d.cod;
      if (inm) inm.value = d.nombre;
      if (ln) ln.textContent = d.nombre;
      qa('.ex-d', root).forEach(function (b) { var on = b.dataset.cod === d.cod; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    }
    function armarDisenos() {
      var caja = q('[data-ms-disenos]', root);
      if (!caja || !S) return;
      var tabla = MODO === 'mono' ? S._.B : S._.D, k;
      for (k in tabla) if (MODO === 'mono' || k.indexOf(CFG.prefijo + '-') === 0) DIS.push({ cod: k, nombre: tabla[k][0] });
      // En celular la grilla es una tira horizontal: al entrar solo se piden las 6 primeras miniaturas; el resto, con el primer gesto
      var tarde = movil();
      caja.innerHTML = DIS.map(function (d, i) {
        return '<button type="button" class="ex-d" data-cod="' + esc(d.cod) + '" aria-label="' + esc(d.nombre) + '" aria-pressed="false" title="' + esc(d.nombre) + '">' +
          '<img ' + (tarde && i > 5 ? 'data-ex-src' : 'src') + '="' + esc(S.mini(d.cod)) + '" alt="" width="400" height="400" loading="lazy"></button>';
      }).join('');
      function minis() { qa('img[data-ex-src]', caja).forEach(function (i) { i.src = i.getAttribute('data-ex-src'); i.removeAttribute('data-ex-src'); }); }
      if (tarde) ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (e) { window.addEventListener(e, minis, { once: true, passive: true, capture: true }); });
      // Si una miniatura no carga (están alojadas fuera de la tienda), el botón muestra el nombre del diseño
      caja.addEventListener('error', function (e) {
        var i = e.target;
        if (i.tagName === 'IMG' && i.parentNode.classList.contains('ex-d')) i.outerHTML = '<span>' + esc(i.parentNode.getAttribute('aria-label')) + '</span>';
      }, true);
      caja.addEventListener('click', function (e) {
        var b = e.target.closest('.ex-d');
        if (!b) return;
        elegirDiseno(b.dataset.cod); editando(); dibujar(); avisar();
      });
      var barra = q('[data-ms-prog]', root);
      if (barra) caja.addEventListener('scroll', function () {
        var max = caja.scrollWidth - caja.clientWidth, pista = barra.parentNode.clientWidth - barra.offsetWidth;
        barra.style.transform = 'translateX(' + Math.round(max > 0 ? caja.scrollLeft / max * pista : 0) + 'px)';
      }, { passive: true });
      // Lugares de la vista previa: sobre la galería y, en celular, fija arriba
      qa('[data-ms-sello]', root).forEach(function (h) { h.innerHTML = S.svg(); svgs.push(h.firstChild); });
      elegirDiseno(DIS[0] && DIS[0].cod);
    }

    /* ---------- Texto ---------- */
    function contar() { if (cont && texto) cont.textContent = texto.value.length + '/' + CFG.max; }
    function validar() {
      if (!texto) return true;
      var v = limpio(), E = CFG.errores || {}, msg = '', mono = MODO === 'mono';
      if (!v) msg = E.vacio;
      else if (mono && v.length < CFG.letras) msg = E.vacio;
      else if (v.length > CFG.max) msg = E.largo;
      else if (mono ? !/^[A-ZÁÉÍÓÚÜÑ]+$/.test(v) : !/^[A-ZÁÉÍÓÚÜÑ0-9 .,'&-]+$/i.test(v)) msg = E.caracteres;
      if (!msg) texto.value = v;
      if (err) err.textContent = msg || '';
      if (slot) slot.classList.toggle('bad', !!msg);
      return !msg;
    }

    if (PERSO) {
      if (S) armarDisenos();
      if (texto) {
        texto.addEventListener('input', function () {
          var p = texto.selectionStart;
          if (MODO === 'mono') { texto.value = texto.value.toUpperCase().replace(/[^A-ZÁÉÍÓÚÜÑ]/g, '').slice(0, CFG.max); p = Math.min(p, texto.value.length); texto.setSelectionRange(p, p); }
          if (err) err.textContent = '';
          if (slot) slot.classList.remove('bad');
          contar(); dibujar(); avisar();
        });
        texto.addEventListener('focus', editando);
      }
      var vf = q('[data-ms-ver-fotos]', root);
      if (vf) vf.addEventListener('click', function () { stage.classList.remove('on'); gal.marcar(); });
      root.addEventListener('ms:fotos', function () { if (stage) stage.classList.remove('on'); gal.marcar(); });
      if (perso && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) fijar(false); }).observe(perso);
      contar();
    }

    form.addEventListener('change', function (e) {
      var n = e.target.name;
      pintarVariante();
      if (PERSO && (n === 'properties[Color]' || n === 'properties[Frase superior]')) editando();
      dibujar(); avisar();
    });

    /* Sin nombre válido no se agrega al carrito. Con el carrito lateral disponible, se agrega sin salir de la página */
    form.addEventListener('submit', function (ev) {
      if (PERSO && !validar()) {
        ev.preventDefault();
        editando();
        texto.scrollIntoView({ block: 'center' });
        texto.focus({ preventScroll: true });
        return;
      }
      fijar(false);
      if (!SER.cart || !window.fetch || !window.FormData) return; // envío normal: Shopify lleva a la página del carrito
      ev.preventDefault();
      if (comprar.classList.contains('ms-cargando')) return;
      comprar.classList.add('ms-cargando');
      comprar.setAttribute('aria-busy', 'true');
      if (errForm) errForm.textContent = '';
      SER.cart
        .add(new FormData(form))
        .catch(function (e) { if (errForm) errForm.textContent = (e && e.datos && e.message) || (CFG.errores || {}).carrito || ''; })
        .then(function () { comprar.classList.remove('ms-cargando'); comprar.removeAttribute('aria-busy'); });
    });

    pintarVariante();
    dibujar();
    window.addEventListener('load', dibujar);
  }

  function armar(r) { qa('[data-ms-ficha]', r || document).forEach(ficha); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { armar(); }); else armar();
  document.addEventListener('shopify:section:load', function (e) { armar(e.target); });
})();
