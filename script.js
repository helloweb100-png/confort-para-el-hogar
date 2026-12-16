/* ==========================================================
   CONFORT PARA EL HOGAR — «22°»
   JS vanilla (sin librerías). Todo degrada a contenido visible.
   ========================================================== */
(() => {
  'use strict';

  /* ---------- Datos de contacto (único lugar del número) ---------- */
  const WHATSAPP_NUMBER = "526861621212";   // WhatsApp Business
  const TEL_EMMA = "526861174064";
  const TEL_OFICINA = "526863365055";       // la cliente lo mandó en el chat (16/12/2026)
  // Compañeros: sus números enlazan directo a WhatsApp (lo pidió la cliente el 16/12/2026)
  const WA_COMPANEROS = {
    denisse: "526861679955",    // Promotora Denisse Gil
    francisco: "526861123210",  // Francisco Mendiola
    valle: "526866500201"       // Oficina Valle · Luis Miguel
  };
  const BASE_MSG = "Hola, vi su página y quiero información de equipos a crédito sin enganche.";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- WhatsApp ---------- */
  const waHref = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg || BASE_MSG)}`;
  function wireWA() {
    $$('[data-wa]').forEach((a) => {
      if (!WHATSAPP_NUMBER) { a.hidden = true; return; }
      a.href = waHref(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WHATSAPP_NUMBER) {
      const sb = $('#sendBtn'); if (sb) sb.hidden = true;
      const m = $('#waMissing'); if (m) m.hidden = false;
      const l = $('[data-wa-line]'); if (l) l.hidden = true;
    }
    $$('[data-tel]').forEach((a) => {
      const n = a.dataset.tel === 'emma' ? TEL_EMMA : TEL_OFICINA;
      if (!n) { a.hidden = true; return; }
      a.href = 'tel:+' + n;
    });
    $$('[data-wa-to]').forEach((a) => {
      const n = WA_COMPANEROS[a.dataset.waTo];
      if (!n) { a.hidden = true; return; }
      a.href = `https://wa.me/${n}?text=${encodeURIComponent(BASE_MSG)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!TEL_OFICINA) { const l = $('[data-tel-line]'); if (l) l.hidden = true; }
  }
  wireWA();

  /* ---------- Cargador «termostato» ---------- */
  const loader = $('#loader');
  const ldNum = $('#ldNum');
  let loaderDone = false;
  root.classList.add('lock');
  const LD = reduced ? 300 : 1800;
  const ldStart = performance.now();
  (function ldTick(t) {
    const k = clamp((t - ldStart) / LD);
    if (ldNum) ldNum.textContent = Math.round(38 - 16 * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(ldTick);
  })(ldStart);
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) loader.classList.add('out');
    root.classList.add('ready');
    setTimeout(() => { if (loader) loader.style.display = 'none'; root.classList.remove('lock'); }, 420);
    setTimeout(startHero, reduced ? 0 : 500);
    setTimeout(sweepReveal, 120);
  }
  setTimeout(finishLoader, reduced ? 300 : 2100);
  setTimeout(() => root.classList.remove('lock'), 2500);

  /* ---------- Reveals con respaldo por geometría ---------- */
  const rvAll = $$('.rv');
  const rvTarget = (el) => (el.classList.contains('price-tag') ? el.parentElement : el); // clip-path: observar el contenedor
  function runCounters(el) {
    $$('[data-count]', el).forEach((s) => {
      const end = +s.dataset.count; if (!end || reduced) return;
      const t0 = performance.now();
      (function f(t) {
        const k = clamp((t - t0) / 1300);
        s.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(f); else s.textContent = end;
      })(t0);
    });
  }
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    runCounters(el);
    const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
    setTimeout(() => el.classList.add('settled'), 1700 + d * 1000);
  }
  if ('IntersectionObserver' in window) {
    const map = new Map();
    rvAll.forEach((el) => { const t = rvTarget(el); (map.get(t) || map.set(t, []).get(t)).push(el); });
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { (map.get(e.target) || []).forEach(reveal); io.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    map.forEach((_, t) => io.observe(t));
  }
  function sweepReveal() {
    const vh = innerHeight;
    rvAll.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.97 && r.bottom > 0) reveal(el);
    });
  }
  setTimeout(sweepReveal, 2000);
  setTimeout(() => rvAll.forEach(reveal), 4500);   // red final: nunca una sección vacía
  window.addEventListener('load', () => setTimeout(sweepReveal, 300));

  /* ---------- Manifiesto: texto que se enciende ---------- */
  const manifesto = $('#manifesto');
  let words = [], keys = [];
  if (manifesto) {
    const keyPhrases = ['sin enganche', 'tu recibo de luz', 'recibo de luz'];
    let html = manifesto.textContent.trim();
    // marcar frases clave
    const marks = [];
    keyPhrases.forEach((kp) => {
      const i = html.indexOf(kp);
      if (i >= 0 && !marks.some((m) => i < m[1] && i + kp.length > m[0])) marks.push([i, i + kp.length]);
    });
    const src = html;
    const ms = marks.filter((m) => m[0] >= 0).sort((a, b) => a[0] - b[0]);
    manifesto.textContent = '';
    let pos = 0;
    const pushWords = (txt, parent, isKey) => {
      txt.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { parent.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = tok; parent.appendChild(s);
        words.push(s); if (isKey) isKey.push(s);
      });
    };
    ms.forEach(([a, b]) => {
      if (a < pos) return;
      pushWords(src.slice(pos, a), manifesto);
      const k = document.createElement('span'); k.className = 'key';
      const kw = []; pushWords(src.slice(a, b), k, kw); manifesto.appendChild(k);
      keys.push({ el: k, ws: kw });
      pos = b;
    });
    pushWords(src.slice(pos), manifesto);
    manifesto.setAttribute('aria-label', src);
    $$('.w', manifesto).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  }

  /* ---------- Referencias de scroll ---------- */
  const hdr = $('#hdr'), readBar = $('#readBar'), tscroll = $('#tscroll');
  const hero = $('#inicio');
  const steps = $('#como-funciona'), stepEls = $$('.step', steps || document);
  const hs = $('#hs'), hsTrack = $('#hsTrack'), panels = $$('.panel');
  const promoPin = $('#promoPin'), notes = $('#notes'), promoStage = $('#promoStage');
  const secs = $$('[data-sec]');
  const parEls = $$('[data-par]');
  const truckImg = $('.truck-ph img');
  const finalSec = $('#contacto'), giant = $('#giant');
  const marquee = $('#marquee'), mqTrack = $('#mqTrack');
  let pinOk = false;

  function setupPin() {
    pinOk = !reduced && innerWidth >= 900 && innerHeight >= 520;
    root.classList.toggle('pin-ok', pinOk);
    if (hs) {
      hs.style.height = pinOk && hsTrack ? Math.max(innerHeight, hsTrack.scrollWidth - innerWidth + innerHeight) + 'px' : '';
    }
    update();
  }

  const mix = (a, b, k) => Math.round(a + (b - a) * k);
  let lastY = scrollY, hdrHidden = false, ticking = false, v = 0, sv = 0, mqRun = false;

  function progPin(el) {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  }

  function update() {
    ticking = false;
    const y = scrollY, vh = innerHeight, vw = innerWidth;
    const docH = document.documentElement.scrollHeight;
    const sp = clamp(y / Math.max(1, docH - vh));
    v = y - lastY;

    // header + lectura
    if (hdr) {
      if (y > 220 && v > 6 && !hdrHidden && !$('#menu.open')) { hdr.classList.add('hide'); hdrHidden = true; }
      else if ((v < -6 || y < 220) && hdrHidden) { hdr.classList.remove('hide'); hdrHidden = false; }
    }
    lastY = y;
    if (readBar) readBar.style.setProperty('--rp', sp.toFixed(4));

    // termómetro lateral
    if (tscroll && innerWidth >= 1100) {
      tscroll.style.setProperty('--sp', sp.toFixed(4));
      let label = 'INICIO';
      secs.forEach((s) => { if (s.getBoundingClientRect().top <= vh * 0.45) label = s.dataset.sec; });
      const l = $('#tsLbl'); if (l && l.textContent !== label) l.textContent = label;
      const d = $('#tsDeg'); if (d) d.textContent = Math.round(38 - 16 * sp) + '°';
    }

    // hero
    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--hp', clamp(-r.top / Math.max(1, r.height)).toFixed(3));
    }

    // manifiesto
    if (manifesto && words.length) {
      const r = manifesto.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.4 + r.height));
      const n = Math.round(p * (words.length + 1));
      words.forEach((w, i) => w.classList.toggle('on', i < n));
      keys.forEach((k) => k.el.classList.toggle('on', k.ws.every((w) => w.classList.contains('on'))));
    }

    // cómo funciona
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = pinOk ? progPin(steps) : clamp((vh * 0.55 - r.top) / Math.max(1, r.height * 0.9));
      steps.style.setProperty('--p', p.toFixed(4));
      const T = 38 - 16 * p;
      steps.style.setProperty('--lvl', clamp((T - 18) / 22).toFixed(3));
      steps.style.setProperty('--mc', `rgb(${mix(255, 21, p)},${mix(138, 144, p)},${mix(31, 214, p)})`);
      const deg = Math.round(T) + '°';
      const bd = $('#bigDeg'); if (bd) bd.textContent = deg;
      const tb = $('#tbarNum'); if (tb) tb.textContent = deg;
      if (pinOk) {
        const s = p * 4;
        let act = clamp(Math.floor(s), 0, 3);
        stepEls.forEach((el, i) => {
          const local = s - i;
          const enter = i === 0 ? 1 : clamp(local / 0.2);
          const exit = i === 3 ? 1 : clamp((1 - local) / 0.2);
          const o = local < 0 || local > 1.0001 && i !== 3 ? 0 : Math.min(enter, exit);
          el.style.setProperty('--co', (i === 3 && local >= 0 ? enter : o).toFixed(3));
          el.style.setProperty('--cy', ((1 - enter) * 40 - (1 - exit) * 40).toFixed(1));
          el.style.setProperty('--cb', ((1 - Math.min(enter, exit)) * 8).toFixed(1));
          el.classList.toggle('act', i === act);
        });
        const sn = $('#stepNum'); if (sn) sn.textContent = `0${act + 1}/04`;
        $$('.dotp').forEach((d, i) => d.classList.toggle('on', i === act));
      } else {
        stepEls.forEach((el) => { el.style.removeProperty('--co'); el.style.removeProperty('--cy'); el.style.removeProperty('--cb'); });
      }
    }

    // equipos (carrusel pineado)
    if (hs && pinOk && hsTrack) {
      const p = progPin(hs);
      const travel = Math.max(0, hsTrack.scrollWidth - vw);
      hsTrack.style.setProperty('--tx', (-p * travel).toFixed(1) + 'px');
      hs.style.setProperty('--hp2', p.toFixed(4));
      const n = $('#hsNum'); if (n) n.textContent = `0${clamp(Math.round(p * 2) + 1, 1, 3)}/03`;
      panels.forEach((pn) => {
        const r = pn.getBoundingClientRect();
        const c = ((r.left + r.width / 2) - vw / 2) / vw;
        pn.style.setProperty('--par', (-c * 60).toFixed(1) + 'px');
      });
    } else if (panels.length) {
      panels.forEach((pn) => pn.style.removeProperty('--par'));
    }

    // promociones: el flyer que crece
    if (promoPin) {
      let fp;
      if (pinOk) {
        const p = progPin(promoPin);
        fp = clamp(p / 0.7);
        if (notes) {
          if (p > 0.62) notes.classList.add('on'); else if (p < 0.5) notes.classList.remove('on');
        }
      } else {
        const r = (promoStage || promoPin).getBoundingClientRect();
        fp = clamp((vh * 0.95 - r.top) / (vh * 0.55));
      }
      promoPin.style.setProperty('--fp', fp.toFixed(3));
    }

    // parallax collage + camioneta + 22°
    parEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const c = clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1);
      el.style.setProperty('--py', (c * +el.dataset.par).toFixed(1) + 'px');
    });
    if (truckImg) {
      const r = truckImg.parentElement.getBoundingClientRect();
      const c = clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1);
      truckImg.style.setProperty('--py2', (-5 + c * -5).toFixed(2) + '%');
    }
    if (finalSec && giant) {
      const r = finalSec.getBoundingClientRect();
      giant.style.setProperty('--gy', (clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1) * 90).toFixed(1) + 'px');
    }

    // cinta reactiva
    if (marquee && !reduced && !mqRun && Math.abs(v) > 0.5) { mqRun = true; requestAnimationFrame(mqLoop); }
    sweepReveal();
  }
  function mqLoop() {
    sv += (v - sv) * 0.12; v *= 0.8;
    const a = mqTrack && mqTrack.getAnimations ? mqTrack.getAnimations()[0] : null;
    if (a) a.playbackRate = 1 + Math.min(5, Math.abs(sv) * 0.3);
    marquee.style.setProperty('--sk', clamp(-sv * 0.3, -6, 6).toFixed(2) + 'deg');
    if (Math.abs(sv) > 0.05 || Math.abs(v) > 0.05) requestAnimationFrame(mqLoop);
    else { mqRun = false; if (a) a.playbackRate = 1; marquee.style.setProperty('--sk', '0deg'); }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { setupPin(); onScroll(); }, { passive: true });
  addEventListener('load', () => { setupPin(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setupPin);
  setupPin();

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (open) {
      menu.hidden = false; void menu.offsetWidth; menu.classList.add('open'); root.classList.add('lock');
    } else {
      menu.classList.remove('open'); root.classList.remove('lock');
      setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 380);
    }
  }
  if (burger) burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  if (menu) menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Botón flotante: burbuja ---------- */
  const bubble = $('#waBubble');
  if (bubble && WHATSAPP_NUMBER) {
    setTimeout(() => bubble.classList.add('show'), 6000);
    setTimeout(() => bubble.classList.remove('show'), 13000);
  }

  /* ---------- Puntero: botones magnéticos, tilt 3D, luz fría ---------- */
  if (fine && !reduced) {
    $$('[data-mag]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--bx', clamp((e.clientX - r.left - r.width / 2) * 0.2, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--by', clamp((e.clientY - r.top - r.height / 2) * 0.3, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    $$('[data-tilt]').forEach((el) => {
      if (el.closest('.wall') === el) return; // la escena del hero se inclina con todo el hero
      const amp = +el.dataset.tilt || 6;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (nx * amp * 2).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-ny * amp * 2).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
    });
    const wall = $('.wall');
    if (wall && hero) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        wall.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
        wall.style.setProperty('--rx', (-ny * 16).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', () => { wall.style.removeProperty('--rx'); wall.style.removeProperty('--ry'); });
    }
    $$('.dark').forEach((s) => {
      s.addEventListener('pointermove', (e) => {
        const r = s.getBoundingClientRect();
        s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        s.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Canvas de nieve / aire frío ---------- */
  function fitCanvas(cv) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, W: r.width, H: r.height };
  }
  function flake(c, x, y, r, rot, color, lw) {
    c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); }
    c.stroke(); c.restore();
  }

  // --- Hero: aire frío
  const cvAire = $('#aire');
  let air = 0, airStart = 0, heroVisible = true, heroRaf = 0;
  let A = null, strands = [], flakes = [];
  function airSetup() {
    if (!cvAire || !cvAire.getContext) return;
    A = fitCanvas(cvAire);
    const n = innerWidth < 700 ? 40 : 90;
    if (strands.length !== n) strands = Array.from({ length: n }, () => ({ life: 1e9, max: 1, pts: [], on: false }));
    const nf = innerWidth < 700 ? 16 : 28;
    if (flakes.length !== nf) flakes = Array.from({ length: nf }, () => ({
      x: rand(0, A.W), y: rand(0, A.H), r: rand(2, 5), rot: rand(0, 6.28), vr: rand(-0.01, 0.01), vy: rand(0.15, 0.5), vx: rand(-0.12, 0.12)
    }));
  }
  function origin() {
    const slot = $('#slot');
    const hr = cvAire.getBoundingClientRect();
    if (!slot) return { x: hr.width * 0.7, y: hr.height * 0.4, w: 60 };
    const r = slot.getBoundingClientRect();
    return { x: r.left - hr.left, y: r.top - hr.top + r.height * 0.75, w: r.width };
  }
  function spawn(s, o) {
    s.x = o.x + rand(0.05, 0.95) * o.w; s.y = o.y + rand(-2, 4);
    s.vx = -rand(0.3, 1.2); s.vy = rand(1.0, 2.4);
    s.life = 0; s.max = rand(120, 240); s.w = rand(1, 2.5); s.spark = Math.random() < 0.18; s.pts = []; s.on = true;
  }
  function airStep(t, dt) {
    const o = origin();
    strands.forEach((s) => {
      if (!s.on || s.life >= s.max) {
        s.on = false;
        if (air > 0 && Math.random() < 0.06 * air) spawn(s, o);
        else return;
      }
      s.vx += Math.sin(s.y * 0.012 + t * 0.002) * 0.025 * dt;
      s.vy *= 0.997;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life += dt;
      s.pts.push(s.x, s.y); if (s.pts.length > 28) s.pts.splice(0, 2);
    });
    flakes.forEach((f) => {
      f.x += f.vx * dt + Math.sin((f.y + t * 0.05) * 0.02) * 0.1; f.y += f.vy * dt; f.rot += f.vr * dt;
      if (f.y > A.H + 10) { f.y = -10; f.x = rand(0, A.W); }
      if (f.x < -10) f.x = A.W + 10; if (f.x > A.W + 10) f.x = -10;
    });
  }
  function airDraw() {
    const c = A.c; c.clearRect(0, 0, A.W, A.H);
    c.lineCap = 'round'; c.lineJoin = 'round';
    strands.forEach((s) => {
      if (!s.on || s.pts.length < 4) return;
      const k = s.life / s.max, fade = Math.sin(clamp(k) * Math.PI);
      const n = s.pts.length / 2;
      for (let i = 1; i < n; i++) {
        const a = (i / n) * fade;
        c.strokeStyle = s.spark ? `rgba(255,255,255,${(a * 0.9).toFixed(3)})` : `rgba(21,144,214,${(a * 0.55).toFixed(3)})`;
        c.lineWidth = s.w * (0.4 + i / n);
        c.beginPath(); c.moveTo(s.pts[(i - 1) * 2], s.pts[(i - 1) * 2 + 1]); c.lineTo(s.pts[i * 2], s.pts[i * 2 + 1]); c.stroke();
      }
    });
    flakes.forEach((f) => flake(c, f.x, f.y, f.r, f.rot, 'rgba(150,210,245,.9)', 1.2));
  }
  let lastT = 0;
  function heroLoop(t) {
    heroRaf = 0;
    if (!heroVisible || document.hidden) return;
    const dt = clamp((t - (lastT || t)) / 16.67, 0, 3); lastT = t;
    if (airStart) air = clamp((t - airStart) / 2400);
    airStep(t, dt || 1); airDraw();
    heroRaf = requestAnimationFrame(heroLoop);
  }
  function heroPlay() { if (!heroRaf && cvAire && A) { lastT = 0; heroRaf = requestAnimationFrame(heroLoop); } }
  if (cvAire && cvAire.getContext) {
    airSetup();
    if (reduced) {
      air = 1; for (let i = 0; i < 90; i++) airStep(i * 16, 1); airDraw();
    } else {
      heroPlay();
      if ('IntersectionObserver' in window) new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; if (heroVisible) heroPlay(); }).observe(hero);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) heroPlay(); });
      if ('ResizeObserver' in window) new ResizeObserver(() => { airSetup(); }).observe(hero);
    }
  }

  // --- Secuencia del hero: 38° → 22°
  const heroTemp = $('#heroTemp');
  if (heroTemp) heroTemp.textContent = '38°';
  function startHero() {
    root.classList.add('cool');
    airStart = performance.now();
    if (reduced) { if (heroTemp) heroTemp.textContent = '22°'; return; }
    const t0 = performance.now();
    (function f(t) {
      const k = clamp((t - t0) / 2400);
      if (heroTemp) heroTemp.textContent = Math.round(38 - 16 * (1 - Math.pow(1 - k, 3))) + '°';
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  // --- Nieve del cierre
  const cvN = $('#nieve');
  if (cvN && cvN.getContext && !reduced) {
    let N = fitCanvas(cvN), fl = [], vis = false, raf = 0;
    const mk = () => { fl = Array.from({ length: 24 }, () => ({ x: rand(0, N.W), y: rand(0, N.H), r: rand(2, 6), rot: rand(0, 6), vr: rand(-0.01, 0.01), vy: rand(0.2, 0.6), vx: rand(-0.15, 0.15) })); };
    mk();
    const loop = () => {
      raf = 0; if (!vis || document.hidden) return;
      N.c.clearRect(0, 0, N.W, N.H);
      fl.forEach((f) => {
        f.x += f.vx; f.y += f.vy; f.rot += f.vr;
        if (f.y > N.H + 10) { f.y = -10; f.x = rand(0, N.W); }
        flake(N.c, f.x, f.y, f.r, f.rot, 'rgba(255,255,255,.75)', 1.2);
      });
      raf = requestAnimationFrame(loop);
    };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(cvN);
    if ('ResizeObserver' in window) new ResizeObserver(() => { N = fitCanvas(cvN); mk(); }).observe(cvN);
  }

  /* ---------- Configurador ---------- */
  const radios = $$('#confForm input[name="eq"]');
  const strips = $$('#odo .strip');
  const hud = $('.hud'), hudName = $('#hudName'), confWa = $('#confWa');
  function applyEq(r) {
    const price = String(r.dataset.price).padStart(3, '0');
    strips.forEach((s, i) => s.style.setProperty('--d', price[i]));
    const odo = $('#odo'); if (odo) odo.setAttribute('aria-label', 'Desde ' + r.dataset.price + ' pesos al mes');
    if (hudName) hudName.textContent = r.dataset.name;
    $$('.hill').forEach((h) => h.classList.toggle('on', h.dataset.k === r.dataset.ico));
    if (hud) { hud.classList.remove('go'); void hud.offsetWidth; hud.classList.add('go'); }
    if (confWa) {
      confWa.dataset.wa = `Hola, quiero informes del ${r.dataset.name} (desde $${r.dataset.price} al mes). ¿Qué necesito para empezar?`;
      if (WHATSAPP_NUMBER) confWa.href = waHref(confWa.dataset.wa);
    }
  }
  radios.forEach((r) => r.addEventListener('change', () => r.checked && applyEq(r)));
  const first = radios.find((r) => r.checked) || radios[0];
  if (first) applyEq(first);
  if (hud && 'IntersectionObserver' in window) {
    hud.classList.remove('go');
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { hud.classList.add('go'); o.disconnect(); } }, { threshold: 0.2 }).observe(hud);
    setTimeout(() => hud.classList.add('go'), 5000);
  }

  /* ---------- FAQ con animación de altura ---------- */
  $$('.qa').forEach((qa) => {
    const sum = $('summary', qa);
    const close = () => { qa.classList.remove('op'); setTimeout(() => { if (!qa.classList.contains('op')) qa.open = false; }, 460); };
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (qa.open && qa.classList.contains('op')) close();
      else {
        qa.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => qa.classList.add('op')));
      }
    });
  });

  /* ---------- Lightbox de promociones ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg');
  let lbOpener = null;
  $$('.fcard').forEach((b) => b.addEventListener('click', () => {
    const src = b.dataset.light;
    if (!lb || typeof lb.showModal !== 'function') { window.open(src, '_blank', 'noopener'); return; }
    lbOpener = b;
    lbImg.src = src; lbImg.alt = b.dataset.alt || '';
    const r = b.getBoundingClientRect();
    lb.style.setProperty('--lx', (r.left + r.width / 2 - innerWidth / 2) + 'px');
    lb.style.setProperty('--ly', (r.top + r.height / 2 - innerHeight / 2) + 'px');
    lb.showModal();
  }));
  if (lb) {
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-x')) lb.close(); });
    lb.addEventListener('close', () => { if (lbOpener) lbOpener.focus(); });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#contactForm');
  if (form) {
    const fields = [
      { id: 'f-nombre', err: 'e-nombre', ok: (v) => v.trim().length >= 2, msg: 'Escribe tu nombre.' },
      { id: 'f-zona', err: 'e-zona', ok: (v) => !!v, msg: 'Elige tu zona.' },
      { id: 'f-equipo', err: 'e-equipo', ok: (v) => !!v, msg: 'Elige el equipo que te interesa.' }
    ];
    const check = (f) => {
      const el = $('#' + f.id), er = $('#' + f.err), good = f.ok(el.value);
      er.textContent = good ? '' : f.msg;
      el.setAttribute('aria-invalid', good ? 'false' : 'true');
      el.parentElement.classList.toggle('bad', !good);
      return good;
    };
    fields.forEach((f) => { const el = $('#' + f.id); el.addEventListener('blur', () => check(f)); el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(f); }); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const res = fields.map(check);
      if (res.includes(false)) { $('#' + fields[res.indexOf(false)].id).focus(); return; }
      const nombre = $('#f-nombre').value.trim(), zona = $('#f-zona').value, equipo = $('#f-equipo').value, extra = $('#f-msg').value.trim();
      const msg = `Hola, soy ${nombre} de ${zona}. Quiero informes de ${equipo}.${extra ? ' ' + extra : ''}`;
      const btn = $('#sendBtn');
      btn.classList.add('sent');
      const w = window.open(waHref(msg), '_blank', 'noopener');
      if (!w) location.href = waHref(msg);
      setTimeout(() => btn.classList.remove('sent'), 3500);
    });
  }

  /* ---------- Arranque ---------- */
  update();
})();
