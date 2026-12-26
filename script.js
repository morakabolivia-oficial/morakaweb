/* ============================================================
   MORAKA — script compartido
   ============================================================ */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Scroll reveal ---- */
  var objetivos = document.querySelectorAll('.aparecer, .aparecer-linea');
  if (prefersReducedMotion) {
    objetivos.forEach(function (el) { el.classList.add('visible'); });
  } else if ('IntersectionObserver' in window) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.14 });
    objetivos.forEach(function (el) { observador.observe(el); });
  } else {
    objetivos.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---- Contact dropdown ---- */
  var contenedorContacto = document.getElementById('contenedorContacto');
  var disparadorContacto = document.getElementById('disparadorContacto');
  if (contenedorContacto && disparadorContacto) {
    disparadorContacto.addEventListener('click', function (e) {
      e.stopPropagation();
      var abierto = contenedorContacto.classList.toggle('abierto');
      disparadorContacto.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!contenedorContacto.contains(e.target)) {
        contenedorContacto.classList.remove('abierto');
        disparadorContacto.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        contenedorContacto.classList.remove('abierto');
        disparadorContacto.setAttribute('aria-expanded', 'false');
        disparadorContacto.focus();
      }
    });
  }

  /* ---- Catalog filters ---- */
  var botonesFiltro = document.querySelectorAll('.filtro-btn');
  if (botonesFiltro.length) {
    botonesFiltro.forEach(function (boton) {
      boton.addEventListener('click', function () {
        botonesFiltro.forEach(function (b) { b.classList.remove('activo'); });
        boton.classList.add('activo');
        var filtro = boton.dataset.filtro;
        document.querySelectorAll('.producto-tarjeta').forEach(function (tarjeta) {
          tarjeta.style.display = (filtro === 'all' || tarjeta.dataset.categoria === filtro) ? '' : 'none';
        });
      });
    });

    /* Si la URL trae un hash de categoría (#redondas, #cruces...), filtrar automáticamente */
    var hash = window.location.hash.replace('#', '');
    if (hash) {
      var botonCoincidente = document.querySelector('.filtro-btn[data-filtro="' + hash + '"]');
      if (botonCoincidente) botonCoincidente.click();
    }
  }

  /* ---- Catalog cards → download PDF ---- */
  document.querySelectorAll('.producto-tarjeta[data-pdf]').forEach(function (tarjeta) {
    tarjeta.setAttribute('role', 'button');
    tarjeta.setAttribute('tabindex', '0');
    var nombre = tarjeta.querySelector('.producto-nombre');
    if (nombre) tarjeta.setAttribute('aria-label', 'Descargar catálogo de ' + nombre.textContent);

    function descargar() {
      var pdf = tarjeta.dataset.pdf;
      if (!pdf) return;
      var enlace = document.createElement('a');
      enlace.href = pdf;
      enlace.download = pdf.split('/').pop();
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
    }

    tarjeta.addEventListener('click', descargar);
    tarjeta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        descargar();
      }
    });
  });

  /* ============================================================
     MEJORAS DE INTERFAZ
     ============================================================ */
  var ICON_ARR_UP = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';

  /* ---- Barra de progreso, nav compacto y botón de subir ---- */
  var barra = document.createElement('div');
  barra.className = 'progreso-scroll';
  barra.setAttribute('aria-hidden', 'true');
  barra.innerHTML = '<span></span>';
  document.body.appendChild(barra);

  var subir = document.createElement('button');
  subir.type = 'button';
  subir.className = 'subir';
  subir.setAttribute('aria-label', 'Volver arriba');
  subir.innerHTML = ICON_ARR_UP;
  subir.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }); });
  document.body.appendChild(subir);

  var navEl = document.querySelector('nav');
  var heroLogo = document.querySelector('.hero-logo-contenedor');
  var ticking = false;
  function alDesplazar() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    barra.firstChild.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    if (navEl) navEl.classList.toggle('scrolled', y > 24);
    subir.classList.toggle('visible', y > 700);
    if (heroLogo && !prefersReducedMotion && y < window.innerHeight * 1.2) {
      heroLogo.style.transform = 'translate3d(0,' + (y * 0.1).toFixed(1) + 'px,0)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(alDesplazar); }
  }, { passive: true });
  alDesplazar();

  /* ---- Polvo dorado en la portada ---- */
  var heroEl = document.querySelector('.hero');
  if (heroEl && !prefersReducedMotion) {
    var polvo = document.createElement('div');
    polvo.className = 'polvo';
    polvo.setAttribute('aria-hidden', 'true');
    var cantidad = window.innerWidth < 720 ? 14 : 26;
    for (var p = 0; p < cantidad; p++) {
      var punto = document.createElement('i');
      punto.style.setProperty('--l', (Math.random() * 100).toFixed(1) + '%');
      punto.style.setProperty('--s', (2 + Math.random() * 4).toFixed(1) + 'px');
      punto.style.setProperty('--d', (11 + Math.random() * 14).toFixed(1) + 's');
      punto.style.setProperty('--r', (-Math.random() * 20).toFixed(1) + 's');
      punto.style.setProperty('--x', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
      punto.style.setProperty('--o', (0.25 + Math.random() * 0.55).toFixed(2));
      polvo.appendChild(punto);
    }
    heroEl.insertBefore(polvo, heroEl.firstChild);
  }

  /* ---- Vitrina: slider de una diapositiva a la vez ---- */
  document.querySelectorAll('[data-vitrina]').forEach(function (escena) {
    var raiz = escena.parentNode;
    var slides = Array.prototype.slice.call(escena.querySelectorAll('.vitrina-slide'));
    var pestanas = Array.prototype.slice.call(raiz.querySelectorAll('.vitrina-pestana'));
    if (slides.length < 2) return;
    var duracion = parseInt(escena.getAttribute('data-auto') || '0', 10);
    var actual = 0, inicio = null, pausado = false, enVista = true, raf = null;

    function ir(i, manual) {
      actual = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        s.classList.toggle('activo', n === actual);
        s.setAttribute('aria-hidden', n === actual ? 'false' : 'true');
        Array.prototype.forEach.call(s.querySelectorAll('a,button'), function (el) { el.tabIndex = n === actual ? 0 : -1; });
      });
      pestanas.forEach(function (t, n) {
        t.classList.toggle('activo', n === actual);
        t.setAttribute('aria-selected', n === actual ? 'true' : 'false');
        t.style.setProperty('--p', 0);
      });
      inicio = null;
    }
    function paso(ts) {
      if (duracion && !pausado && enVista && !document.hidden) {
        if (inicio === null) inicio = ts;
        var avance = Math.min((ts - inicio) / duracion, 1);
        if (pestanas[actual]) pestanas[actual].style.setProperty('--p', avance.toFixed(4));
        if (avance >= 1) ir(actual + 1);
      } else {
        inicio = null;
      }
      raf = window.requestAnimationFrame(paso);
    }
    raiz.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { ir(actual + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    pestanas.forEach(function (t, n) { t.addEventListener('click', function () { ir(n); }); });
    raiz.addEventListener('mouseenter', function () { pausado = true; });
    raiz.addEventListener('mouseleave', function () { pausado = false; });
    raiz.addEventListener('focusin', function () { pausado = true; });
    raiz.addEventListener('focusout', function () { pausado = false; });
    raiz.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') ir(actual - 1);
      if (e.key === 'ArrowRight') ir(actual + 1);
    });
    /* deslizar con el dedo */
    var x0 = null;
    escena.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; pausado = true; }, { passive: true });
    escena.addEventListener('touchend', function (e) {
      if (x0 !== null) {
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) ir(actual + (dx < 0 ? 1 : -1));
      }
      x0 = null; pausado = false;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { enVista = en[0].isIntersecting; }, { threshold: 0.25 }).observe(escena);
    }
    ir(0);
    if (duracion && !prefersReducedMotion) raf = window.requestAnimationFrame(paso);
  });

  /* ---- Carruseles de tarjetas ---- */
  document.querySelectorAll('[data-carrusel]').forEach(function (car) {
    var pista = car.querySelector('.carrusel-pista');
    var slides = Array.prototype.slice.call(car.querySelectorAll('.carrusel-slide'));
    var ant = car.querySelector('[data-car="ant"]');
    var sig = car.querySelector('[data-car="sig"]');
    var barraC = car.querySelector('.carrusel-barra span');
    var cont = car.querySelector('.carrusel-contador');
    if (!pista || !slides.length) return;

    function paso() { return slides[0].getBoundingClientRect().width + 20; }
    function actualizar() {
      var max = pista.scrollWidth - pista.clientWidth;
      car.classList.toggle('sin-desborde', max <= 4);
      var frac = max > 0 ? pista.scrollLeft / max : 0;
      var visible = pista.clientWidth / pista.scrollWidth;
      if (barraC) {
        barraC.style.setProperty('--w', (visible * 100).toFixed(1) + '%');
        barraC.style.setProperty('--x', (frac * (1 / visible - 1) * 100).toFixed(1) + '%');
      }
      if (cont) {
        var idx = Math.round(pista.scrollLeft / paso()) + 1;
        if (max > 0 && pista.scrollLeft >= max - 4) idx = slides.length;
        cont.textContent = ('0' + Math.min(idx, slides.length)).slice(-2) + ' / ' + ('0' + slides.length).slice(-2);
      }
      if (ant) ant.disabled = pista.scrollLeft <= 4;
      if (sig) sig.disabled = pista.scrollLeft >= max - 4;
    }
    if (ant) ant.addEventListener('click', function () { pista.scrollBy({ left: -paso(), behavior: 'smooth' }); });
    if (sig) sig.addEventListener('click', function () { pista.scrollBy({ left: paso(), behavior: 'smooth' }); });
    pista.addEventListener('scroll', function () { window.requestAnimationFrame(actualizar); }, { passive: true });
    window.addEventListener('resize', actualizar);

    /* arrastrar con el mouse */
    var down = false, sx = 0, sl = 0, movido = false;
    pista.addEventListener('mousedown', function (e) { if (e.button !== 0) return; down = true; movido = false; sx = e.pageX; sl = pista.scrollLeft; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.pageX - sx;
      if (Math.abs(dx) > 5) { movido = true; pista.classList.add('arrastrando'); }
      if (movido) pista.scrollLeft = sl - dx;
    });
    window.addEventListener('mouseup', function () {
      if (!down) return;
      down = false;
      if (movido) {
        pista.classList.remove('arrastrando');
        var i = Math.round(pista.scrollLeft / paso());
        pista.scrollTo({ left: i * paso(), behavior: 'smooth' });
      }
    });
    pista.addEventListener('dragstart', function (e) { e.preventDefault(); });
    actualizar();
    window.addEventListener('load', actualizar);
  });

  /* ---- Visor de fotos (cualquier elemento con data-visor="grupo") ---- */
  var visor = document.getElementById('visor');
  var grupos = {};
  document.querySelectorAll('[data-visor]').forEach(function (el) {
    var g = el.getAttribute('data-visor');
    (grupos[g] = grupos[g] || []).push(el);
    if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Ampliar foto: ' + (el.getAttribute('data-cap') || ''));
    }
  });
  if (visor && typeof visor.showModal === 'function' && Object.keys(grupos).length) {
    var visorImg = document.getElementById('visorImg');
    var visorPie = document.getElementById('visorPie');
    var visorPedir = document.getElementById('visorPedir');
    var lista = [], actualV = 0;

    function mostrar(i) {
      actualV = (i + lista.length) % lista.length;
      var el = lista[actualV];
      var img = el.querySelector('img');
      visorImg.src = el.getAttribute('data-src') || (img ? img.currentSrc || img.src : '');
      visorImg.alt = el.getAttribute('data-alt') || (img ? img.alt : '');
      visorPie.textContent = el.getAttribute('data-cap') || '';
      if (visorPedir) {
        var pedido = el.getAttribute('data-pedir');
        visorPedir.hidden = !pedido;
        if (pedido) visorPedir.href = pedido;
      }
    }
    function abrir(el) {
      lista = grupos[el.getAttribute('data-visor')];
      mostrar(lista.indexOf(el));
      visor.showModal();
    }
    Object.keys(grupos).forEach(function (g) {
      grupos[g].forEach(function (el) {
        el.addEventListener('click', function (e) { e.preventDefault(); abrir(el); });
        el.addEventListener('keydown', function (e) {
          if ((e.key === 'Enter' || e.key === ' ') && el.tagName !== 'BUTTON') { e.preventDefault(); abrir(el); }
        });
      });
    });
    document.getElementById('visorCerrar').addEventListener('click', function () { visor.close(); });
    document.getElementById('visorAnt').addEventListener('click', function () { mostrar(actualV - 1); });
    document.getElementById('visorSig').addEventListener('click', function () { mostrar(actualV + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mostrar(actualV - 1);
      if (e.key === 'ArrowRight') mostrar(actualV + 1);
    });
  }

  /* ---- Videos en bucle: se descargan al acercarse y solo corren mientras se ven ---- */
  document.querySelectorAll('video[data-video-auto]').forEach(function (v) {
    var btn = v.parentNode.querySelector('.video-btn');
    var ahorro = navigator.connection && navigator.connection.saveData;
    var quiere = !prefersReducedMotion && !ahorro;
    function reproducir() {
      if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    function pintar() {
      v.parentNode.classList.toggle('reproduciendo', !v.paused);
      if (btn) btn.setAttribute('aria-label', v.paused ? 'Reproducir video' : 'Pausar video');
    }
    v.addEventListener('play', pintar);
    v.addEventListener('pause', pintar);
    if (btn) btn.addEventListener('click', function () {
      quiere = v.paused;
      if (quiere) reproducir(); else v.pause();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[en.length - 1].isIntersecting) { if (quiere) reproducir(); }
        else if (!v.paused) v.pause();
      }, { threshold: 0.2 }).observe(v);
    }
  });

  /* ---- Filtros del catálogo: mantener visible el botón elegido ---- */
  document.querySelectorAll('.filtro-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---- Menú hamburguesa (celular) ---- */
  var panelNav = document.querySelector('nav .nav-enlaces');
  if (navEl && panelNav) {
    document.documentElement.classList.add('js');
    var tg = document.createElement('button');
    tg.type = 'button';
    tg.className = 'nav-toggle';
    tg.setAttribute('aria-label', 'Abrir menú');
    tg.setAttribute('aria-expanded', 'false');
    panelNav.id = panelNav.id || 'navPanel';
    tg.setAttribute('aria-controls', panelNav.id);
    tg.innerHTML = '<span></span><span></span><span></span>';
    navEl.insertBefore(tg, panelNav);

    var menuAbierto = false;
    function setMenu(abrir) {
      menuAbierto = abrir;
      if (abrir) navEl.style.setProperty('--nav-h', navEl.offsetHeight + 'px');
      navEl.classList.toggle('menu-abierto', abrir);
      document.body.classList.toggle('menu-abierto', abrir);
      tg.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      tg.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    }
    tg.addEventListener('click', function () { setMenu(!menuAbierto); });
    panelNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAbierto) { setMenu(false); tg.focus(); } });
    window.addEventListener('resize', function () { if (menuAbierto && window.innerWidth > 720) setMenu(false); });
  }

  /* ---- Ficha de la pieza (Moraka Studio) ---- */
  var piezaDlg = document.getElementById('pieza');
  var piezas = Array.prototype.slice.call(document.querySelectorAll('.vitrina-slide[data-pieza]'));
  if (piezaDlg && piezas.length && typeof piezaDlg.showModal === 'function') {
    var pzGrid = piezaDlg.querySelector('.pz-grid');
    var pzActual = 0;
    var $ = function (id) { return document.getElementById(id); };
    var EXT = ['jpg', 'png', 'jpeg', 'webp'];

    /* Carga una foto probando una lista de direcciones. Mientras carga muestra un fondo de espera
       y NO deja ver la foto de la pieza anterior; aparece con un fundido cuando ya está lista. */
    var extOk = {};
    function pzCargarFoto(img, fig, fuentes, alt) {
      var n = 0, tok = (img._tok = (img._tok || 0) + 1);
      fig.classList.remove('lista', 'vacia');
      fig.classList.add('cargando');
      img.onload = img.onerror = null;
      img.removeAttribute('src');
      img.alt = alt;
      function terminar() {
        if (img._tok !== tok) return;
        fig.classList.remove('cargando'); fig.classList.add('lista');
      }
      function alCargar() {
        if (img._tok !== tok) return;
        if (img.decode) { img.decode().then(terminar, terminar); } else { terminar(); }
      }
      function probar() {
        if (img._tok !== tok) return;
        if (n >= fuentes.length) { fig.classList.remove('cargando'); fig.classList.add('vacia'); return; }
        img.src = fuentes[n++];
      }
      img.onload = alCargar;
      img.onerror = probar;
      probar();
    }
    function pzFuentes(base) {
      if (!base) return [];
      if (extOk[base]) return [base + '.' + extOk[base]];
      return EXT.map(function (e) { return base + '.' + e; });
    }
    function pzRecordarExt(img, base) {
      var m = /\.([a-z]+)(?:\?.*)?$/i.exec(img.currentSrc || img.src || '');
      if (base && m) extOk[base] = m[1].toLowerCase();
    }
    /* Precarga discreta de las piezas vecinas para que el cambio sea inmediato */
    function pzPrecargar(i) {
      var s = piezas[(i + piezas.length) % piezas.length];
      [s.getAttribute('data-img1')].forEach(function (u) { if (u) { var im = new Image(); im.decoding = 'async'; im.src = u; } });
      ['data-foto2', 'data-foto3'].forEach(function (k) {
        var base = s.getAttribute(k); if (!base) return;
        var im = new Image(); im.decoding = 'async';
        im.onload = function () { pzRecordarExt(im, base); };
        im.src = base + '.' + (extOk[base] || 'jpg');
      });
    }

    function pzLlenar(i) {
      pzActual = (i + piezas.length) % piezas.length;
      var s = piezas[pzActual];
      var titulo = s.querySelector('h3').textContent;
      var imgAlt = (s.querySelector('.vitrina-foto img') || {}).alt || titulo;
      $('pzEtiqueta').textContent = s.querySelector('.etiqueta').textContent;
      $('pzTitulo').textContent = titulo;
      $('pzDesc').textContent = s.querySelector('.vitrina-texto > p:not(.etiqueta)').textContent;
      var lista = $('pzLista'); lista.innerHTML = '';
      Array.prototype.forEach.call(s.querySelectorAll('.vitrina-texto ul li'), function (li) {
        var n = document.createElement('li'); n.textContent = li.textContent; lista.appendChild(n);
      });
      var wa = s.querySelector('.btn-whatsapp');
      if (wa) $('pzWa').href = wa.href;
      pzCargarFoto($('pzImg1'), $('pzFig1'), [s.getAttribute('data-img1')], imgAlt);
      ['2', '3'].forEach(function (k) {
        var base = s.getAttribute('data-foto' + k), im = $('pzImg' + k);
        pzCargarFoto(im, $('pzFig' + k), pzFuentes(base), titulo + ' (foto ' + k + ')');
        var prev = im.onload;
        im.onload = function () { pzRecordarExt(im, base); prev && prev.call(im); };
      });
      pzPrecargar(pzActual + 1); pzPrecargar(pzActual - 1);
      $('pzCont').textContent = ('0' + (pzActual + 1)).slice(-2) + ' / ' + ('0' + piezas.length).slice(-2);
      piezaDlg.querySelector('.pz-texto').scrollTop = 0;
      pzGrid.scrollTop = 0;
      if (window.history && history.replaceState) history.replaceState(null, '', '#pieza-' + (pzActual + 1));
    }
    function pzIr(i) {
      pzGrid.classList.add('cambia');
      window.setTimeout(function () { pzLlenar(i); pzGrid.classList.remove('cambia'); }, prefersReducedMotion ? 0 : 220);
    }
    function pzAbrir(i) {
      pzLlenar(i);
      if (!piezaDlg.open) piezaDlg.showModal();
      document.body.classList.add('modal-abierto');
    }
    piezas.forEach(function (s, i) {
      Array.prototype.forEach.call(s.querySelectorAll('[data-abrir-pieza]'), function (b) {
        b.addEventListener('click', function () { pzAbrir(i); });
        b.addEventListener('keydown', function (e) {
          if ((e.key === 'Enter' || e.key === ' ') && b.tagName !== 'BUTTON') { e.preventDefault(); pzAbrir(i); }
        });
      });
    });
    $('pzCerrar').addEventListener('click', function () { piezaDlg.close(); });
    $('pzAnt').addEventListener('click', function () { pzIr(pzActual - 1); });
    $('pzSig').addEventListener('click', function () { pzIr(pzActual + 1); });
    piezaDlg.addEventListener('click', function (e) { if (e.target === piezaDlg) piezaDlg.close(); });
    piezaDlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') pzIr(pzActual - 1);
      if (e.key === 'ArrowRight') pzIr(pzActual + 1);
    });
    piezaDlg.addEventListener('close', function () {
      document.body.classList.remove('modal-abierto');
      if (window.history && history.replaceState) history.replaceState(null, '', '#proyectos');
      var tab = document.querySelectorAll('.vitrina-pestana')[pzActual];
      if (tab) tab.click();
    });
    /* enlaces directos: studio.html#pieza-3 */
    function pzDesdeHash() {
      var m = /^#pieza-(\d+)$/.exec(window.location.hash);
      if (m && parseInt(m[1], 10) >= 1 && parseInt(m[1], 10) <= piezas.length) {
        var sec = document.getElementById('proyectos');
        if (sec) sec.scrollIntoView();
        pzAbrir(parseInt(m[1], 10) - 1);
      }
    }
    pzDesdeHash();
    window.addEventListener('hashchange', pzDesdeHash);
  }
})();
