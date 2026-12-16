/* Susurros - tipo TWP. Motor de la vista previa de monogramas (window.exMono). Copia de LANDING/src (no editar acá: ver docs/REPLICA.md). */
// Monogramas (22/11): vista previa de "Embosador de iniciales" e "Inicial unica" con los bordes reales (BIN-01 a BIN-04 y ORI-04).
// Repite el ajuste de pedido.jsx (Web\ejemplo\ajustar_iniciales.js): punto fijo, corrimiento hasta 0,5 mm y achique de a 1 %.
// La vista previa es una aproximacion: mide con Libre Caslon Text (y la Q de EB Garamond), no con la Adobe Caslon de produccion.
// Lo usa src/ficha/ficha.js con la misma interfaz que window.exSello: codigo, mini, svg, pintar.
(function () {
  // Por borde: nombre publico (= valor de la variante), punto fijo x, y, tamano con 2 letras y con 1 (mm de produccion) y tope de achique.
  // Salen de Web\disenos.json > iniciales.ajuste. Los puntos del dibujo (espacio libre) estan en iniciales.json, junto a los logos.
  var B = {
    'BIN-01': ['Círculo con ramas', 20.532, 19.188, 9.5212, 11.9015, .12],
    'BIN-02': ['Círculo con hojas', 20.251, 19.936, 8.1887, 10.2358, .12],
    'BIN-03': ['Corona de hojas', 20.875, 18.007, 9.8463, 12.3078, .12],
    'BIN-04': ['Doble círculo', 20.247, 19.954, 9.8631, 12.3289, .12],
    'ORI-04': ['Círculo con follaje', 26.937, 20.662, 9.1675, 11.4594, .18]
  };
  // iniciales_parametros de disenos.json
  var HUECO = .38, BARRA_W = .09, BARRA_H = 1.5, COLA = .06, SOBRE = .03, COLA_BARRA = .5, HOLG = 1, MAXD = .5, RM = 18.5;
  // Fuentes: familia, pedido a Google Fonts y escala para igualar la altura de mayuscula de Adobe Caslon Pro (0,7137 em).
  // De EB Garamond se pide solo la Q (la de Caslon libre no tiene la cola larga).
  var F = [['Libre Caslon Text', 'Libre+Caslon+Text', .931], ['EB Garamond', 'EB+Garamond&text=Q', 1.088]];
  var REF = 200, tinta = {}, memo = {}, uid = 0, fuentes, datos;
  function fi(ch) { return ch === 'Q' ? 1 : 0; }
  function url(cod, q) { var I = window.EX_IMG; return I ? I.base + I[q][0] + cod + I[q][1] : ''; }

  function cargarFuentes() {
    return fuentes || (fuentes = Promise.all(F.map(function (f) {
      return new Promise(function (listo) {
        var l = document.createElement('link'), t = setTimeout(function () { listo(false); }, 5000);
        function fin(v) { clearTimeout(t); listo(v); }
        l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f[1] + '&display=swap';
        l.onload = function () { document.fonts.load('400 20px "' + f[0] + '"', 'Q').then(function (r) { fin(r.length > 0); }, function () { fin(false); }); };
        l.onerror = function () { fin(false); };
        document.head.appendChild(l);
      });
    })));
  }
  // Espacio libre: si no llega en 4 s o no es el archivo (el alojamiento responde 200 con otra pagina), se sigue sin ajuste.
  function cargarDatos() {
    return datos || (datos = new Promise(function (listo) {
      var I = window.EX_IMG, t = setTimeout(function () { listo(null); }, 4000);
      if (!I) return listo(null);
      fetch(I.base + 'iniciales.json').then(function (r) { return r.text(); }).then(function (s) {
        clearTimeout(t);
        var j = null; try { if (s.indexOf('{"v":') === 0) j = JSON.parse(s).bordes; } catch (e) {}
        listo(j || null);
      }, function () { clearTimeout(t); listo(null); });
    }));
  }
  function obstaculos(e) {
    if (!e.o) { var s = e.obstaculos, o = [], i; for (i = 0; i + 3 < s.length; i += 4) o.push([parseInt(s.substr(i, 2), 36) * .05, parseInt(s.substr(i + 2, 2), 36) * .05]); e.o = o; e.t = fino(o, .25); e.g = grilla(o, 3); }
    return e;
  }
  function fino(p, c) { var s = {}, o = [], i, k; for (i = 0; i < p.length; i++) { k = Math.floor(p[i][0] / c) + '_' + Math.floor(p[i][1] / c); if (!s[k]) { s[k] = 1; o.push(p[i]); } } return o; }
  function grilla(p, c) { var g = {}, i, k; for (i = 0; i < p.length; i++) { k = Math.floor(p[i][0] / c) + '_' + Math.floor(p[i][1] / c); (g[k] || (g[k] = [])).push(p[i]); } return g; }

  // Contorno de la tinta de una letra a 1 em (origen: punto izquierdo de la linea de base, y hacia abajo). Se mide una sola vez.
  function crudo(ch, fam) {
    var k = ch + fam; if (tinta[k]) return tinta[k];
    var c = document.createElement('canvas'), W = c.width = c.height = REF * 3, x = c.getContext('2d', { willReadFrequently: true });
    x.font = '400 ' + REF + 'px ' + fam; x.fillText(ch, REF, REF * 1.75);
    var d = x.getImageData(0, 0, W, W).data, p = [], b = [9, 9, -9, -9], i, j;
    function on(i, j) { return i >= 0 && j >= 0 && i < W && j < W && d[(j * W + i) * 4 + 3] > 127; }
    for (j = 0; j < W; j++) for (i = 0; i < W; i++) {
      if (!on(i, j)) continue;
      var px = (i + .5 - REF) / REF, py = (j + .5 - REF * 1.75) / REF;
      if (px < b[0]) b[0] = px; if (py < b[1]) b[1] = py; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py;
      if ((i + j) % 2 === 0 && !(on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1))) p.push([px, py]);
    }
    return (tinta[k] = { p: p, b: b });
  }

  // Ajuste (igual que ajustar_iniciales.js). e = espacio libre del borde o null. Devuelve { s, l: [[letra, x, y]], b: barra o null }
  function ajustar(cod, up, fams, e) {
    var A = B[cod], uno = up.length === 1, fx = A[1], fy = A[2], s0 = uno ? A[4] : A[3], CAP = 3, CONF = 4;
    function medir(ch, s) { var m = crudo(ch, fams[fi(ch)]), k = s * F[fi(ch)][2]; return { t: m.p.map(function (p) { return [p[0] * k, p[1] * k]; }), c: m.b.map(function (v) { return v * k; }) }; }
    function mover(p, x, y) { return p.map(function (q) { return [q[0] + x, q[1] + y]; }); }
    function cuerpo(m, s) {
      if (m.c[3] <= COLA * s) return { c: m.c, cola: [], p: m.t };
      var b = [9e9, 9e9, -9e9, -9e9], cu = [], cola = [];
      m.t.forEach(function (p) { if (p[1] <= SOBRE * s) { cu.push(p); if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; } else cola.push(p); });
      return { c: b, cola: cola, p: cu };
    }
    function huecoCola(c, lado, abajo) {
      var n = 0; c.cola.forEach(function (p) { var dx = lado > 0 ? p[0] - c.c[2] : c.c[0] - p[0], v = Math.max(0, p[1] - abajo); if (v < COLA_BARRA) n = Math.max(n, dx + Math.sqrt(COLA_BARRA * COLA_BARRA - v * v)); });
      return n;
    }
    function armar(s) {
      var h = medir('H', s), cap = h.c[3] - h.c[1], m1 = medir(up.charAt(0), s), c1 = cuerpo(m1, s);
      if (uno) { var o = [fx - (c1.c[2] - c1.c[0]) / 2 - c1.c[0], fy - (c1.c[3] - c1.c[1]) / 2 - c1.c[1]]; return { s: s, w: c1.c[2] - c1.c[0], h: c1.c[3] - c1.c[1], l: [[up, o[0], o[1]]], b: null, p: mover(m1.t, o[0], o[1]), q: fino(mover(c1.p, o[0], o[1]), .25) }; }
      var m2 = medir(up.charAt(1), s), c2 = cuerpo(m2, s), w1 = c1.c[2] - c1.c[0], w2 = c2.c[2] - c2.c[0], bw = BARRA_W * cap, bh = BARRA_H * cap, ab = (bh - cap) / 2;
      var g1 = Math.max(HUECO * cap, huecoCola(c1, 1, ab)), g2 = Math.max(HUECO * cap, huecoCola(c2, -1, ab)), tot = w1 + g1 + bw + g2 + w2, x0 = fx - tot / 2, base = fy + cap / 2;
      var o1 = [x0 - c1.c[0], base], o2 = [x0 + w1 + g1 + bw + g2 - c2.c[0], base], bar = [x0 + w1 + g1, fy - bh / 2, bw, bh], rp = [], k, n = Math.ceil(bh / .2);
      for (k = 0; k <= n; k++) { rp.push([bar[0], bar[1] + bh * k / n]); rp.push([bar[0] + bw, bar[1] + bh * k / n]); }
      return { s: s, w: tot, h: bh, l: [[up.charAt(0), o1[0], o1[1]], [up.charAt(1), o2[0], o2[1]]], b: bar,
        p: mover(m1.t, o1[0], o1[1]).concat(mover(m2.t, o2[0], o2[1]), rp), q: fino(mover(c1.p, o1[0], o1[1]).concat(mover(c2.p, o2[0], o2[1]), rp), .25) };
    }
    function aire(G, ox, oy) {
      var d = [1e18, 1e18, 1e18, 1e18], cx = fx + ox, cy = fy + oy, hx = G.w / 2, hy = G.h / 2, j, k, t;
      for (j = 0; j < G.n.length; j++) {
        var q = G.n[j], ax = q[0] - cx, ay = cy - q[1], s = (Math.abs(ax) / hx >= Math.abs(ay) / hy) ? (ax >= 0 ? 0 : 2) : (ay >= 0 ? 1 : 3), m;
        if (s % 2) { var rx = Math.max(Math.abs(ax) - hx, 0), ry = Math.max(Math.abs(ay) - hy, 0); m = rx * rx + ry * ry; }
        else { m = d[s]; var qx = q[0] - ox, qy = q[1] - oy; for (k = 0; k < G.q.length; k++) { var ex = G.q[k][0] - qx, ey = G.q[k][1] - qy, v = ex * ex + ey * ey; if (v < m) m = v; } }
        if (m < d[s]) d[s] = m;
      }
      for (t = 0; t < 4; t++) d[t] = Math.min(Math.sqrt(d[t]), CONF);
      return d;
    }
    function evaluar(f) {
      var G = armar(s0 * f), ox = 0, oy = 0, it, i, dx, dy;
      if (!e) return { G: G, o: [0, 0], ok: true };
      // obstaculos que pueden contar: los de mas lejos dan siempre el tope de 4 mm
      G.n = e.t.filter(function (q) { return Math.abs(q[0] - fx) < G.w / 2 + 5 && Math.abs(q[1] - fy) < G.h / 2 + 5; });
      for (it = 0; it < 10; it++) {
        var d = aire(G, ox, oy), sx = (d[0] - d[2]) / 2, sy = (d[1] - d[3]) / 2;
        if (Math.abs(sx) < .03 && Math.abs(sy) < .03) break;
        ox += sx; oy -= sy; var r = Math.sqrt(ox * ox + oy * oy); if (r > MAXD) { ox *= MAXD / r; oy *= MAXD / r; }
      }
      var m = CAP * CAP, rm = 0;
      for (i = 0; i < G.p.length; i++) {
        var x = G.p[i][0] + ox, y = G.p[i][1] + oy, gx = Math.floor(x / CAP), gy = Math.floor(y / CAP), a, b, j;
        rm = Math.max(rm, (x - 20) * (x - 20) + (y - 20) * (y - 20));
        for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) { var c = e.g[(gx + a) + '_' + (gy + b)]; if (c) for (j = 0; j < c.length; j++) { dx = x - c[j][0]; dy = y - c[j][1]; if (dx * dx + dy * dy < m) m = dx * dx + dy * dy; } }
      }
      return { G: G, o: [ox, oy], ok: m >= HOLG * HOLG && rm <= RM * RM };
    }
    // Sin espacio libre (no cargo): tamano minimo en el punto fijo. Con el: 100 %, 99 %... y si ninguno sirve queda el minimo.
    var R, i, n = Math.round(A[5] * 100);
    for (i = e ? 0 : n; i <= n; i++) { R = evaluar(1 - i / 100); if (R.ok) break; }
    return { s: R.G.s, l: R.G.l.map(function (l) { return [l[0], l[1] + R.o[0], l[2] + R.o[1]]; }), b: R.G.b && [R.G.b[0] + R.o[0], R.G.b[1] + R.o[1], R.G.b[2], R.G.b[3]] };
  }

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function svg() {
    return '<svg class="ex-real ex-mono" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" role="img" aria-label="Vista previa del sello">' +
      '<image class="l" width="40" height="40"/><text class="n" x="20" y="31.4"></text><text class="n2" x="20" y="33.8">No pudimos mostrar el dibujo.<tspan x="20" dy="1.7">Tu pedido sale igual con este diseño.</tspan></text>' +
      '<g class="t"></g></svg>';
  }
  // Dibuja el borde `cod` con las letras t.inf (1 o 2) en el <svg> que devolvio svg()
  function pintar(el, cod, t) {
    var A = B[cod], turno = el.exT = (el.exT || 0) + 1, up = (t.inf || '').toUpperCase().slice(0, 2);
    if (!A || !up) return;
    if (el.exCod !== cod) {
      el.exCod = cod; el.querySelector('.t').innerHTML = ''; el.querySelector('.n').textContent = A[0];
      var im = new Image(), src = url(cod, 'logo');
      im.onload = function () { if (el.exCod === cod) { el.querySelector('.l').setAttribute('href', src); el.classList.remove('sin'); } };
      im.onerror = function () { if (el.exCod === cod) el.classList.add('sin'); };
      im.src = src;
    }
    Promise.all([cargarFuentes(), cargarDatos()]).then(function (r) {
      if (el.exT !== turno) return;
      // El ajuste se hace un momento despues de la ultima tecla (mientras tanto queda el dibujo anterior) y se comparte entre las vistas
      clearTimeout(el.exE); el.exE = setTimeout(function () {
        if (el.exT !== turno) return;
        var fams = F.map(function (f, i) { return (r[0][i] ? '"' + f[0] + '",' : '') + 'Georgia,serif'; }), k = cod + up + fams + !!r[1];
        var a = memo[k] || (memo[k] = ajustar(cod, up, fams, r[1] && r[1][cod] ? obstaculos(r[1][cod]) : null));
        el.querySelector('.t').innerHTML = a.l.map(function (l) {
          return '<text x="' + l[1].toFixed(3) + '" y="' + l[2].toFixed(3) + '" font-family=\'' + fams[fi(l[0])] + '\' font-size="' + (a.s * F[fi(l[0])][2]).toFixed(3) + '">' + esc(l[0]) + '</text>';
        }).join('') + (a.b ? '<rect x="' + a.b[0].toFixed(3) + '" y="' + a.b[1].toFixed(3) + '" width="' + a.b[2].toFixed(3) + '" height="' + a.b[3].toFixed(3) + '" fill="#1b1b1b"/>' : '');
      }, el.querySelector('.t').firstChild ? 120 : 0);
    });
  }

  window.exMono = {
    // Codigo del borde a partir del valor de la variante (Escudo o Diseño). Con los escudos provisorios no devuelve nada.
    codigo: function (p, nombre) { for (var c in B) if (B[c][0] === nombre) return c; return ''; },
    mini: function (cod) { return url(cod, 'mini'); },
    svg: svg, pintar: pintar,
    _: { B: B, ajustar: ajustar, crudo: crudo, memo: memo, datos: cargarDatos, fuentes: cargarFuentes } // para LANDING\verificacion
  };
})();
