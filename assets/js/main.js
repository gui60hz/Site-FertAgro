(() => {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  /* ---------- Header e menu mobile ---------- */
  const header = $('#header');
  const nav = $('#nav');
  const toggle = $('#navToggle');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 30);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeMenu));

  /* Link ativo conforme a seção visível */
  const navLinks = $$('.nav a[href^="#"]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Animações de entrada, contadores e barras ---------- */
  const animateCount = el => {
    const target = Number(el.dataset.count);
    const duration = 1400;
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('is-visible');
      $$('[data-count]', el).forEach(animateCount);
      $$('[data-width]', el).forEach(b => { b.style.width = b.dataset.width + '%'; });
      revealer.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    revealer.observe(el);
  });

  /* ---------- Vídeo principal (carrega o YouTube só ao clicar) ---------- */
  const yt = $('#ytPlayer');
  if (yt) {
    yt.addEventListener('click', () => {
      const id = yt.dataset.id;
      yt.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Vídeo institucional Fert Agro" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }, { once: true });
  }

  /* ---------- Filtros (produtos e galeria) ---------- */
  const setupFilter = (buttons, items, attr) => {
    buttons.forEach(btn => btn.addEventListener('click', () => {
      const value = btn.dataset[attr];
      buttons.forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      items.forEach(it => it.classList.toggle('is-hidden', value !== 'all' && it.dataset.cat !== value));
    }));
  };
  setupFilter($$('[data-filter]'), $$('#productsGrid .product'), 'filter');
  setupFilter($$('[data-gallery]'), $$('#gallery .gallery__item'), 'gallery');

  /* ---------- Lightbox para fotos e vídeos ---------- */
  const lb = $('#lightbox');
  const stage = $('#lbStage');
  const caption = $('#lbCaption');
  let list = [];
  let index = 0;
  let lastFocus = null;

  const render = () => {
    const item = list[index];
    stage.innerHTML = '';
    let media;
    if (item.type === 'video') {
      media = document.createElement('video');
      media.src = item.src;
      media.controls = true;
      media.autoplay = true;
      media.playsInline = true;
    } else {
      media = document.createElement('img');
      media.src = item.src;
      media.alt = item.caption || '';
    }
    stage.appendChild(media);
    caption.textContent = item.caption || '';
    const multi = list.length > 1;
    $('#lbPrev').hidden = !multi;
    $('#lbNext').hidden = !multi;
  };

  const open = (items, i) => {
    list = items;
    index = i;
    lastFocus = document.activeElement;
    render();
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  };

  const close = () => {
    lb.classList.remove('is-open');
    stage.innerHTML = '';
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus();
  };

  const go = d => { index = (index + d + list.length) % list.length; render(); };

  $('#gallery').addEventListener('click', e => {
    const a = e.target.closest('.gallery__item');
    if (!a) return;
    e.preventDefault();
    const visible = $$('#gallery .gallery__item:not(.is-hidden)');
    const items = visible.map(el => ({ type: 'image', src: el.getAttribute('href'), caption: el.dataset.caption }));
    open(items, visible.indexOf(a));
  });

  const videoCards = $$('.video-card');
  videoCards.forEach((card, i) => card.addEventListener('click', () => {
    const items = videoCards.map(c => ({ type: 'video', src: c.dataset.video, caption: c.dataset.caption }));
    open(items, i);
  }));

  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => go(-1));
  $('#lbNext').addEventListener('click', () => go(1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && list.length > 1) go(-1);
    if (e.key === 'ArrowRight' && list.length > 1) go(1);
  });

  /* ---------- Ano no rodapé ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
