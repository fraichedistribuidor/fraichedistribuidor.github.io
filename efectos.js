'use strict';
/* =========================================================
   Efectos y animaciones (se carga después de tienda.js)
   Todo se apaga solo si el celular tiene "reducir movimiento".
   ========================================================= */
const fx = (() => {
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capa = () => document.querySelector('dialog[open]') || document.body;   // los diálogos tapan todo lo demás
  const al = (a, b) => a + Math.random() * (b - a);

  // partículas: crea puntitos fijos y los anima; se borran solos
  function particulas(x, y, n, hacer, { colores, tam = [4, 9], dur = [700, 1300], forma = '' }) {
    if (quieto()) return;
    const c = capa();
    // dentro de una ventana (con vidrio esmerilado) las partículas se ubican respecto a la ventana y su scroll
    let px = x, py = y, pos = 'fixed';
    if (c !== document.body) { const r = c.getBoundingClientRect(); px = x - r.left - c.clientLeft + c.scrollLeft; py = y - r.top - c.clientTop + c.scrollTop; pos = 'absolute'; }
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'), d = al(...tam);
      s.className = 'fx-p' + (forma ? ' ' + forma : '');
      s.style.cssText = `position:${pos};left:${px}px;top:${py}px;width:${d}px;height:${d}px;background:${colores[i % colores.length]}`;
      c.append(s);
      s.animate(hacer(i), { duration: al(...dur), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => s.remove();
    }
  }

  // 6) brisa de aroma: rocío que sube desde la foto del producto
  function rocio(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    particulas(r.left + r.width / 2, r.top + r.height * .55, 18, () => {
      const dx = al(-70, 70), dy = al(-120, -200);
      return [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * .4}px),calc(-50% + ${dy * .4}px)) scale(1)`, opacity: .9, offset: .25 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.6)`, opacity: 0 }];
    }, { colores: ['rgba(43,184,169,.75)', 'rgba(201,178,138,.85)', 'rgba(255,255,255,.95)', 'rgba(11,133,124,.55)'], tam: [5, 13], dur: [900, 1500] });
  }

  // 5) chispas doradas al estampar un sello
  function chispas(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    particulas(r.left + r.width / 2, r.top + r.height / 2, 14, i => {
      const a = (i / 14) * Math.PI * 2, d = al(34, 60);
      return [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }];
    }, { colores: ['#f4c64e', '#fff3c4', '#e2a516'], tam: [4, 7], dur: [600, 900] });
  }

  // 8) confeti dorado (8ª compra y tarjeta completa)
  function confeti() {
    const w = innerWidth;
    particulas(w / 2, -10, 46, () => {
      const x = al(-w * .5, w * .5), y = al(innerHeight * .55, innerHeight * .95), g = al(-540, 540);
      return [{ transform: `translate(${x * .2}px,0) rotate(0)`, opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${g}deg)`, opacity: 0 }];
    }, { colores: ['#e2a516', '#f4c64e', '#0b857c', '#2bb8a9', '#ffffff', '#c9b28a'], tam: [6, 10], dur: [1400, 2300] });
  }

  // 1) vista previa de fotos: zoom suave y deslizar entre diseños
  let items = [], idx = 0;
  function abrirVer() {
    const p = actual; if (!p || p.medida) return;   // actual y vSel vienen de tienda.js
    items = (p.var || []).map((v, i) => ({ i, n: v.n, img: v.img })).filter(x => x.img);
    if (!items.length && p.img) items = [{ i: -1, n: p.nombre, img: p.img }];
    if (!items.length) return;
    idx = Math.max(0, items.findIndex(x => x.i === vSel));
    const tira = document.getElementById('verTira');
    tira.innerHTML = items.map((x, k) => `<figure data-k="${k}"><img src="${x.img}" alt="${x.n.replace(/"/g, '&quot;')}" decoding="async" ${Math.abs(k - idx) > 2 ? 'loading="lazy"' : ''}></figure>`).join('');
    document.getElementById('verElegir').hidden = items.length < 2 || items[0].i < 0;
    document.getElementById('dlgVer').showModal();
    tira.scrollLeft = idx * tira.clientWidth;
    pie();
  }
  function pie() {
    const x = items[idx]; if (!x) return;
    document.getElementById('verNombre').textContent = x.n;
    document.getElementById('verN').textContent = items.length > 1 ? `${idx + 1} de ${items.length}` : '';
  }
  function conectarVer() {
    const tira = document.getElementById('verTira');
    tira.addEventListener('scroll', () => { const k = Math.round(tira.scrollLeft / tira.clientWidth); if (k !== idx) { idx = k; pie(); tira.querySelectorAll('.zoom').forEach(f => f.classList.remove('zoom')); } }, { passive: true });
    // doble toque o doble clic: acercar donde tocaste
    tira.addEventListener('dblclick', e => {
      const f = e.target.closest('figure'); if (!f) return;
      const r = f.getBoundingClientRect(), im = f.querySelector('img');
      im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      f.classList.toggle('zoom');
    });
    document.getElementById('verElegir').addEventListener('click', () => {
      const x = items[idx]; if (!x || x.i < 0) return;
      const r = document.querySelector(`#pVar input[value="${x.i}"]`);
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
      document.getElementById('dlgVer').close();
    });
    document.getElementById('verCerrar').addEventListener('click', () => document.getElementById('dlgVer').close());
    document.getElementById('pMedia').addEventListener('click', abrirVer);
  }

  // 9) encabezado que se encoge al bajar y regresa al subir
  function encabezado() {
    const top = document.querySelector('.top'); let y0 = scrollY, cola = false;
    addEventListener('scroll', () => {
      if (cola) return; cola = true;
      requestAnimationFrame(() => {
        const y = scrollY;
        if (y > 90 && y > y0 + 4) top.classList.add('chico');
        else if (y < y0 - 4 || y < 40) top.classList.remove('chico');
        y0 = y; cola = false;
      });
    }, { passive: true });
  }

  // 5) "+1" que sale del carrito y estela de destellos detrás del producto que vuela
  function suma(el, txt) {
    if (quieto() || !el) return;
    const r = el.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'fx-suma'; s.textContent = txt;
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + 4}px`;
    document.body.append(s);
    s.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.1)', opacity: 1, offset: .3 },
      { transform: 'translate(-50%,-34px) scale(1)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => s.remove();
  }
  function estela(el, dur) {
    if (quieto() || !el) return;
    const t0 = performance.now();
    (function paso(t) {
      if (!el.isConnected || t - t0 > dur) return;
      const r = el.getBoundingClientRect();
      particulas(r.left + r.width / 2, r.top + r.height / 2, 2, () => {
        const dx = al(-14, 14), dy = al(-14, 14);
        return [{ transform: 'translate(-50%,-50%) scale(1)', opacity: .9 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.2)`, opacity: 0 }];
      }, { colores: ['#2bb8a9', '#f4c64e', '#ffffff'], tam: [3, 6], dur: [380, 600] });
      setTimeout(() => requestAnimationFrame(paso), 45);
    })(t0);
  }

  // 6) deslizar a la izquierda un producto del carrito para quitarlo
  function deslizarCarrito() {
    const lista = document.getElementById('items');
    let li = null, x0 = 0, y0 = 0, dx = 0, modo = '';
    lista.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || e.target.closest('button')) return;
      li = e.target.closest('.item'); if (!li) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; modo = '';
    });
    lista.addEventListener('pointermove', e => {
      if (!li) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!modo) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; modo = Math.abs(mx) > Math.abs(my) && mx < 0 ? 'x' : 'y'; if (modo === 'x') { li.classList.add('desliza'); try { li.setPointerCapture(e.pointerId); } catch (er) {} } }
      if (modo !== 'x') return;
      dx = Math.min(0, mx); li.style.setProperty('--dx', dx + 'px');
      li.classList.toggle('listo', dx < -li.offsetWidth * .35);
    });
    const suelta = () => {
      if (!li) return; const el = li; li = null;
      if (modo !== 'x') return;
      if (dx < -el.offsetWidth * .35) quitar(el);
      else { el.classList.add('regresa'); el.style.setProperty('--dx', '0px'); setTimeout(() => el.classList.remove('desliza', 'regresa', 'listo'), 260); }
    };
    lista.addEventListener('pointerup', suelta); lista.addEventListener('pointercancel', suelta);
  }
  function quitar(el) {
    const b = el.querySelector('[data-dec]'); if (!b) return;
    const i = +b.dataset.dec, quitado = cart[i];   // cart, saveCart, renderCart y toast vienen de tienda.js
    const borra = () => { cart.splice(i, 1); saveCart(); renderCart(); toast('Quitado del carrito'); };
    try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
    if (quieto() || !quitado) return borra();
    el.classList.add('regresa'); el.style.setProperty('--dx', -el.offsetWidth + 'px');
    el.animate([{ height: el.offsetHeight + 'px', paddingTop: '12px', paddingBottom: '12px' }, { height: '0px', paddingTop: '0px', paddingBottom: '0px', borderBottomWidth: '0px' }],
      { duration: 240, delay: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = borra;
  }

  // 7) pantalla de inicio con el logo: una vez al día, menos de un segundo y medio
  function presentacion() {
    if (quieto() || window !== window.top) return;   // no dentro del panel
    const hoy = new Date().toISOString().slice(0, 10);
    try { if (localStorage.getItem('fr_splash') === hoy) return; localStorage.setItem('fr_splash', hoy); } catch (e) { return; }
    const d = document.createElement('div');
    d.className = 'fx-splash'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<div class="fx-sp-logo"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/></svg><img src="img/logo/logo-192.png" alt="" width="84" height="84"></div><b>Fraiche</b><small>Distribuidor Independiente</small>`;
    document.body.append(d);
    setTimeout(() => d.classList.add('fuera'), 1050);
    setTimeout(() => d.remove(), 1500);
  }

  // 8) banner: el destacado que se ve entra con su texto y su foto
  function banner() {
    const s = document.getElementById('slides'); if (!s) return;
    let k = -1;
    const marca = () => {
      const i = Math.round(s.scrollLeft / s.clientWidth); if (i === k) return; k = i;
      s.querySelectorAll('.slide').forEach((el, j) => el.classList.toggle('activa', j === i));
    };
    s.addEventListener('scroll', () => requestAnimationFrame(marca), { passive: true });
    marca();
  }

  // 9) la tarjeta de fidelidad se voltea y atrás muestra las compras
  function tarjetaGira() {
    const c = document.getElementById('tarjetaCard');
    const voltea = () => {
      if (quieto()) { c.classList.toggle('atras'); return; }
      if (c.dataset.gira) return; c.dataset.gira = 1;
      c.animate([{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(90deg)' }], { duration: 200, easing: 'ease-in' }).onfinish = () => {
        c.classList.toggle('atras');
        c.animate([{ transform: 'perspective(900px) rotateY(-90deg)' }, { transform: 'perspective(900px) rotateY(0)' }], { duration: 320, easing: 'cubic-bezier(.34,1.4,.64,1)' }).onfinish = () => delete c.dataset.gira;
      };
    };
    c.addEventListener('click', voltea);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voltea(); } });
  }

  // 10) el corazón de favoritos suelta corazoncitos
  function corazones() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-fav]');
      if (!b || b.getAttribute('aria-pressed') !== 'true') return;   // tienda.js ya lo marcó
      const r = b.getBoundingClientRect();
      particulas(r.left + r.width / 2, r.top + r.height / 2, 9, i => {
        const a = -Math.PI / 2 + (i - 4) * .34, d = al(30, 52);
        return [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${al(-30, 30)}deg)`, opacity: 1, offset: .6 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px),calc(-50% + ${Math.sin(a) * d * 1.2 + 10}px)) scale(.6)`, opacity: 0 }];
      }, { colores: ['#0b857c', '#2bb8a9', '#e86a8a', '#f4c64e'], tam: [9, 14], dur: [650, 900], forma: 'corazon' });
    });
  }

  // 11) las secciones de abajo aparecen suave conforme se baja
  function aparecer() {
    if (quieto() || !('IntersectionObserver' in window)) return;
    const els = document.querySelectorAll('.quiz-cta, #como > h2, .steps li, .esencias > div, .relleno-tip, #negocio, #resenas, .foot .wrap > *');
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.top < innerHeight) return;   // lo que ya se ve se queda quieto
      const hermanos = [...el.parentElement.children];
      el.style.setProperty('--fx-d', Math.min(hermanos.indexOf(el), 4) * 90 + 'ms');
      el.classList.add('fx-rev'); io.observe(el);
    });
  }

  function iniciar() {
    presentacion(); conectarVer(); encabezado(); deslizarCarrito(); banner(); tarjetaGira(); corazones(); aparecer();
  }
  return { rocio, chispas, confeti, abrirVer, suma, estela, iniciar, quieto };
})();
fx.iniciar();
