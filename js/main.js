(function () {
  'use strict';

  // Lien de téléchargement centralisé : à modifier ici uniquement.
  var DOWNLOAD_URL = 'https://github.com/shanlight01/wtj2-site/releases/latest/download/WatchTogether-J2-Setup-1.0.0.exe';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Utilitaires ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtMS(s) { s = Math.max(0, Math.floor(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function fmtHMS(s) { s = Math.max(0, Math.floor(s)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // Boucle à délai variable : fn() renvoie le délai avant le prochain appel.
  function Loop(fn) {
    var timer = null, on = false;
    function tick() { timer = null; var d = fn(); if (on) timer = setTimeout(tick, d); }
    return {
      start: function () { if (on) return; on = true; timer = setTimeout(tick, 300); },
      stop: function () { on = false; clearTimeout(timer); timer = null; }
    };
  }

  // Appelle on() quand l'élément est visible et l'onglet actif, sinon off().
  function watch(el, on, off) {
    if (!el) return;
    var inView = !hasIO;
    function upd() { if (inView && !document.hidden) on(); else off(); }
    if (hasIO) {
      new IntersectionObserver(function (es) {
        inView = es[es.length - 1].isIntersecting;
        upd();
      }, { rootMargin: '80px' }).observe(el);
    }
    document.addEventListener('visibilitychange', upd);
    upd();
  }

  function animate(el, frames, opts) {
    if (!reduce && el && el.animate) el.animate(frames, opts);
  }

  /* ---------- Téléchargement et système ---------- */
  function initDownload() {
    document.querySelectorAll('[data-download]').forEach(function (a) {
      a.setAttribute('href', DOWNLOAD_URL);
    });
    var platform = '';
    if (navigator.userAgentData && navigator.userAgentData.platform) {
      platform = navigator.userAgentData.platform;
    } else {
      platform = navigator.userAgent || '';
    }
    if (platform && !/win/i.test(platform)) {
      var note = document.getElementById('os-note');
      if (note) note.hidden = false;
    }
  }

  /* ---------- Menu burger ---------- */
  function initMenu() {
    var burger = document.getElementById('burger');
    var menu = document.getElementById('menu');
    if (!burger || !menu) return;
    function setMenu(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.classList.toggle('is-open', open);
    }
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------- Défilement : barre de progression, nav, ligne des étapes ---------- */
  function initScroll() {
    var nav = document.getElementById('nav');
    var bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var list = document.querySelector('.steps__list');
    var drawLine = !!list && !reduce;
    var lastP = -1, ticking = false;
    if (drawLine) list.style.setProperty('--p', '0');

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var max = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
      if (nav) nav.classList.toggle('is-scrolled', y > 8);
      if (drawLine) {
        var r = list.getBoundingClientRect();
        var p = Math.round(clamp((window.innerHeight * 0.8 - r.top) / Math.max(r.height, 200), 0, 1) * 200) / 200;
        if (p !== lastP) { lastP = p; list.style.setProperty('--p', String(p)); }
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* ---------- Apparitions décalées ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!hasIO || reduce || !items.length) return;
    root.classList.add('js');
    [['.cards', 3], ['.steps__list', 3], ['.grid', 4], ['.install__list', 3]].forEach(function (g) {
      var box = document.querySelector(g[0]);
      if (!box) return;
      Array.prototype.forEach.call(box.children, function (el, i) {
        if (el.classList.contains('reveal')) el.style.setProperty('--i', String(i % g[1]));
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        var i = parseInt(el.style.getPropertyValue('--i'), 10) || 0;
        setTimeout(function () { el.classList.add('is-done'); }, 800 + i * 90 + 60);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Inclinaison 3D des cartes (souris seulement) ---------- */
  function initTilt() {
    var cards = document.querySelectorAll('.cards .card');
    if (!cards.length || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        if (root.classList.contains('js') && !card.classList.contains('is-done')) return;
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 8).toFixed(2) + 'deg) rotateY(' + (x * 8).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  /* ---------- FAQ : ouverture et fermeture animées ---------- */
  function initFaq() {
    if (reduce) return;
    document.querySelectorAll('.faq details').forEach(function (d) {
      var s = d.querySelector('summary');
      if (!s) return;
      s.addEventListener('click', function (e) {
        if (!d.open) return; // l'ouverture est animée en CSS
        e.preventDefault();
        if (d.classList.contains('is-closing')) return;
        d.classList.add('is-closing');
        setTimeout(function () {
          d.classList.remove('is-closing');
          d.open = false;
        }, 200);
      });
    });
  }

  /* ---------- Affiche du hero ---------- */
  function initHero() {
    var hero = document.getElementById('accueil');
    var clock = document.querySelector('[data-clock]');
    var count = document.querySelector('[data-count]');
    if (!hero) return;
    watch(hero, function () { hero.classList.remove('is-off'); }, function () { hero.classList.add('is-off'); });
    if (reduce || !clock) return;

    var base = 42 * 60 + 17, t0 = Date.now(), n = 0;
    function setCount(k) {
      if (!count) return;
      count.textContent = '👥 ' + k + '/8';
      animate(count, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' });
    }
    function render() { clock.textContent = fmtHMS(base + Math.floor((Date.now() - t0) / 1000)); }
    var loop = Loop(function () {
      render();
      n++;
      var m = n % 14;
      if (m === 7) setCount(4);
      else if (m === 0) setCount(3);
      return 1000 - ((Date.now() - t0) % 1000) + 5;
    });
    watch(hero, function () { render(); loop.start(); }, function () { loop.stop(); });
  }

  /* ---------- Maquette de l'application ---------- */
  function initApp() {
    var cinema = document.querySelector('.cinema');
    var app = document.querySelector('.app');
    if (!cinema || !app) return;
    watch(cinema, function () { cinema.classList.remove('is-off'); }, function () { cinema.classList.add('is-off'); });

    // Onglets
    var tabs = Array.prototype.slice.call(app.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(app.querySelectorAll('.vsrc'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle('tab--on', on);
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) { p.classList.toggle('is-on', p.id === t.getAttribute('aria-controls')); });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var j = -1;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j >= 0) { e.preventDefault(); select(tabs[j], true); }
      });
    });

    if (reduce) return;

    // Chat : messages un par un, en boucle
    var msgs = Array.prototype.slice.call(app.querySelectorAll('.app__chat .msg'));
    var step = 0;
    msgs.forEach(function (m) { m.classList.add('msg--wait'); });
    var chat = Loop(function () {
      var n = msgs.length;
      if (step < 2 * n) {
        var m = msgs[step >> 1];
        if (step % 2 === 0) {
          m.classList.remove('msg--wait');
          m.classList.add('msg--typing');
          step++;
          return 1100;
        }
        m.classList.remove('msg--typing');
        step++;
        return step === 2 * n ? 4000 : 1400;
      }
      msgs.forEach(function (x) { x.classList.add('msg--wait'); });
      step = 0;
      return 900;
    });

    // Bandeau « Sam charge la vidéo… »
    var alertEl = app.querySelector('.app__alert');
    var alertOn = false;
    if (alertEl) alertEl.classList.add('is-off');
    var banner = Loop(function () {
      alertOn = !alertOn;
      alertEl.classList.toggle('is-off', !alertOn);
      return alertOn ? 4200 : 6500;
    });

    watch(cinema, function () { chat.start(); if (alertEl) banner.start(); }, function () { chat.stop(); banner.stop(); });
  }

  /* ---------- Démo « Essayez la synchro » ---------- */
  function initDemo() {
    var demo = document.getElementById('demo');
    if (!demo) return;
    var FILM = 6120, LAG = 150;
    var RATES = [1, 1.25, 1.5, 2];
    var ri = 0, offline = false, vis = false, raf = 0, last = 0;
    var statusEl = demo.querySelector('[data-status]');
    var outBtn = demo.querySelector('[data-outage]');
    var rateBtn = demo.querySelector('[data-rate]');
    var rateV = demo.querySelector('[data-rate-v]');
    var P = {};

    function rateLabel(r) { return String(r).replace('.', ',') + '×'; }

    ['me', 'lea'].forEach(function (k) {
      var el = demo.querySelector('[data-player="' + k + '"]');
      P[k] = {
        k: k, el: el, t: 2300, playing: false, rate: 1, w: 0, lastS: -1,
        time: el.querySelector('[data-time]'),
        fill: el.querySelector('[data-fill]'),
        thumb: el.querySelector('[data-thumb]'),
        bar: el.querySelector('[data-bar]'),
        rail: el.querySelector('.mp__rail'),
        play: el.querySelector('[data-play]'),
        icon: el.querySelector('[data-icon]'),
        badge: el.querySelector('[data-badge]'),
        prate: el.querySelector('[data-prate]'),
        flash: el.querySelector('.mp__flash'),
        who: el.querySelector('.mp__who').textContent
      };
    });

    function measure(p) { p.w = p.rail.offsetWidth; }
    function render(p) {
      var s = Math.floor(p.t);
      if (s !== p.lastS) {
        p.lastS = s;
        var txt = fmtMS(s);
        p.time.textContent = txt;
        p.bar.setAttribute('aria-valuenow', String(s));
        p.bar.setAttribute('aria-valuetext', txt + ' sur ' + fmtMS(FILM));
      }
      var f = clamp(p.t / FILM, 0, 1);
      p.fill.style.transform = 'scaleX(' + f.toFixed(5) + ')';
      p.thumb.style.transform = 'translateX(' + (f * Math.max(0, p.w - 12)).toFixed(1) + 'px)';
    }
    function playUi(p) {
      p.el.classList.toggle('is-playing', p.playing);
      p.icon.setAttribute('d', p.playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z');
      p.play.setAttribute('aria-label', (p.playing ? 'Pause' : 'Lecture') + ', lecteur ' + p.who);
    }
    function frame(now) {
      raf = 0;
      var dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      var any = false;
      Object.keys(P).forEach(function (k) {
        var p = P[k];
        if (!p.playing) return;
        p.t += dt * p.rate;
        if (p.t >= FILM) { p.t = FILM; p.playing = false; playUi(p); } else any = true;
        render(p);
      });
      if (any && vis) raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (raf || !vis || !(P.me.playing || P.lea.playing)) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function apply(k, patch) {
      var p = P[k];
      if ('t' in patch) p.t = clamp(patch.t, 0, FILM);
      if ('rate' in patch) { p.rate = patch.rate; p.prate.textContent = rateLabel(p.rate); }
      if ('playing' in patch) { p.playing = patch.playing; playUi(p); }
      render(p);
      kick();
    }
    function pulse(p) {
      animate(p.badge, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
    }
    function flash(p) {
      animate(p.flash, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    }
    // Commande émise par src : appliquée tout de suite, puis chez l'autre après ~150 ms.
    function command(src, patch) {
      if (src === 'lea' && offline) return;
      var other = src === 'me' ? 'lea' : 'me';
      apply(src, patch);
      if (offline) return;
      setTimeout(function () {
        if (offline) return;
        apply(other, patch);
        flash(P[other]);
        pulse(P.me);
        pulse(P.lea);
      }, LAG);
    }

    var statusTimer = null, clearTimer = null, outTimer = null;
    function setStatus(text, kind) {
      clearTimeout(statusTimer); clearTimeout(clearTimer);
      statusEl.textContent = text;
      statusEl.className = 'demo__msg is-show ' + kind;
    }
    function clearStatus() {
      statusEl.classList.remove('is-show');
      clearTimer = setTimeout(function () { statusEl.textContent = ''; statusEl.className = 'demo__msg'; }, 320);
    }
    function setBadges(me, lea, off) {
      P.me.badge.textContent = me;
      P.lea.badge.textContent = lea;
      P.me.el.classList.toggle('mp--wait', off);
      P.lea.el.classList.toggle('mp--off', off);
      P.lea.bar.setAttribute('aria-disabled', String(off));
      P.lea.play.setAttribute('aria-disabled', String(off));
    }

    Object.keys(P).forEach(function (k) {
      var p = P[k];
      p.play.addEventListener('click', function () {
        if (k === 'lea' && offline) return;
        var go = !p.playing;
        command(k, { playing: go, t: go && p.t >= FILM - 1 ? 0 : p.t });
      });
      p.bar.addEventListener('click', function (e) {
        if (k === 'lea' && offline) return;
        if (!e.clientX && !e.detail) return;
        var r = p.rail.getBoundingClientRect();
        if (r.width) command(k, { t: clamp((e.clientX - r.left) / r.width, 0, 1) * FILM });
      });
      p.bar.addEventListener('keydown', function (e) {
        var t = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') t = p.t + 10;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') t = p.t - 10;
        else if (e.key === 'Home') t = 0;
        else if (e.key === 'End') t = FILM;
        if (t === null) return;
        e.preventDefault();
        if (k === 'lea' && offline) return;
        command(k, { t: t });
      });
    });

    rateBtn.addEventListener('click', function () {
      ri = (ri + 1) % RATES.length;
      var l = rateLabel(RATES[ri]);
      rateV.textContent = l;
      rateBtn.setAttribute('aria-label', 'Changer la vitesse, actuellement ' + l);
      command('me', { rate: RATES[ri] });
    });

    outBtn.addEventListener('click', function () {
      if (offline) return;
      offline = true;
      outBtn.setAttribute('aria-disabled', 'true');
      apply('me', { playing: false });
      apply('lea', { playing: false });
      setBadges('En attente de Léa', 'Hors ligne', true);
      setStatus('Connexion perdue avec Léa. Lecture mise en pause.', 'is-warn');
      clearTimeout(outTimer);
      outTimer = setTimeout(function () {
        offline = false;
        outBtn.setAttribute('aria-disabled', 'false');
        apply('lea', { t: P.me.t, rate: P.me.rate, playing: false });
        setBadges('✓ Synchronisé', '✓ Synchronisé', false);
        pulse(P.me); pulse(P.lea);
        setStatus('Léa est de retour.', 'is-ok');
        statusTimer = setTimeout(clearStatus, 3500);
      }, 2500);
    });

    // Mesures et rendu initial
    Object.keys(P).forEach(function (k) { measure(P[k]); render(P[k]); });
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { Object.keys(P).forEach(function (k) { measure(P[k]); render(P[k]); }); });
      ro.observe(P.me.rail); ro.observe(P.lea.rail);
    } else {
      window.addEventListener('resize', function () { Object.keys(P).forEach(function (k) { measure(P[k]); render(P[k]); }); });
    }

    watch(demo, function () {
      vis = true; demo.classList.remove('is-off');
      Object.keys(P).forEach(function (k) { measure(P[k]); render(P[k]); });
      kick();
    }, function () {
      vis = false; demo.classList.add('is-off');
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
  }

  initDownload();
  initMenu();
  initScroll();
  initReveal();
  initTilt();
  initFaq();
  initHero();
  initApp();
  initDemo();
})();
