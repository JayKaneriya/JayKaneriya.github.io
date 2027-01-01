(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !reduce && window.gsap && window.ScrollTrigger;

  $('#footerYear').textContent = new Date().getFullYear();

  /* ---------- Nav: takes the tone of the section underneath it ---------- */
  const nav = $('#nav');
  const skies = $$('[data-sky]:not(.logbold)');
  const themeMeta = $('meta[name="theme-color"]');
  let ticking = false;
  const paintNav = () => {
    ticking = false;
    const probe = Math.max(40, Math.round(nav.getBoundingClientRect().height * 0.6));
    const under = skies.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; }).pop();
    if (under) nav.classList.toggle('on-day', under.dataset.sky === 'day');
    // See-through only while the dawn scene is held still.
    const held = under && under.id === 'dawn' && Math.abs(under.getBoundingClientRect().top) < 2;
    nav.classList.toggle('clear', Boolean(held) && !document.body.classList.contains('nav-open'));
    nav.classList.toggle('solid', scrollY > 16 && !held);
    if (themeMeta) {
      const dayNav = nav.classList.contains('on-day') && (nav.classList.contains('solid') || document.body.classList.contains('nav-open'));
      themeMeta.content = dayNav ? '#edf2f7' : '#0b1730';
    }
  };
  const queueNav = () => { if (!ticking) { ticking = true; requestAnimationFrame(paintNav); } };
  addEventListener('scroll', queueNav, { passive: true });
  addEventListener('resize', queueNav, { passive: true });
  paintNav();

  const toggle = $('#menuToggle');
  const setMenu = (open) => {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    $('.menu-word', toggle).textContent = open ? 'Close' : 'Menu';
    paintNav();
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  $$('#navLinks a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

  /* ---------- Micro interactions ---------- */
  addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn || reduce) return;
    const r = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.width = dot.style.height = `${r.width * 2.2}px`;
    dot.style.left = `${e.clientX - r.left}px`;
    dot.style.top = `${e.clientY - r.top}px`;
    dot.addEventListener('animationend', () => dot.remove());
    btn.append(dot);
  });

  const toast = $('#toast');
  let toastTimer;
  const say = (text) => {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.classList.add('done');
      say('Email address copied');
      setTimeout(() => b.classList.remove('done'), 2400);
    } catch {
      location.href = `mailto:${b.dataset.copy}`;
    }
  }));
  $$('a[download]').forEach((a) => a.addEventListener('click', () => say('Downloading CV')));
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- Local time in the hero ---------- */
  const local = $('#localTime');
  if (local) {
    const tick = () => {
      const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date());
      local.textContent = `. It’s ${t} in Rajkot.`;
    };
    tick();
    setInterval(tick, 15000);
  }

  /* ---------- Contact form ---------- */
  const form = $('#contactForm');
  if (form) {
    const type = $('#project-type');
    const hint = $('#message-hint');
    const params = new URLSearchParams(location.search);
    const map = {
      fulltime: 'Full-time remote role',
      retainer: 'Contract role',
      freelance: 'Contract role',
      project: 'New website, app or product',
      existing: 'Existing software',
      api: 'Integration or automation',
      mobile: 'Mobile app',
    };
    const syncHint = () => {
      hint.textContent = /role$/.test(type.value)
        ? 'Useful to include: the role, team, stack and start date.'
        : type.value === 'Existing software'
          ? 'Useful to include: a link to it, what is wrong or missing, and your target date.'
          : 'Useful to include: what it should do, who will use it, and your target date.';
    };
    if (map[params.get('type')]) type.value = map[params.get('type')];
    type.addEventListener('change', syncHint);
    syncHint();

    const check = (el) => {
      const field = el.closest('.field');
      const ok = el.validity.valid && el.value.trim() !== '';
      let msg = $('.error', field);
      field.classList.toggle('bad', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      if (ok) { if (msg) msg.remove(); return true; }
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'error';
        msg.id = `${el.id}-error`;
        el.after(msg);
        el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), msg.id].filter(Boolean).join(' '));
      }
      msg.textContent = el.dataset.error;
      return false;
    };
    const fields = $$('[data-error]', form);
    const send = $('.send', form);
    $('[data-js]', form).hidden = false;
    // An error appearing on blur moves the button, so a press on Send must not trigger it.
    let pressing = false;
    send.addEventListener('pointerdown', () => { pressing = true; });
    addEventListener('pointerup', () => { pressing = false; });
    addEventListener('pointercancel', () => { pressing = false; });
    form.noValidate = true;
    fields.forEach((el) => {
      el.addEventListener('blur', () => { if (el.value && !pressing) check(el); });
      el.addEventListener('input', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
    });
    // No form service: the visitor's own email app or WhatsApp sends the message.
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = fields.filter((el) => !check(el));
      if (bad.length) { bad[0].focus(); return; }
      const val = (id) => $(`#${id}`).value.trim();
      // WhatsApp shows *text* as bold; email stays plain.
      const compose = (bold) => {
        const details = [['Name', val('name')], ['Email', val('email')], ['Phone', val('phone')]]
          .filter(([, v]) => v)
          .map(([k, v]) => `${bold(`${k}:`)} ${v}`);
        return ['Hello Jay,', `${bold('About:')} ${type.value}`, val('message'), details.join('\n'), `Sent from ${location.hostname || 'jay.logbold.com'}`].join('\n\n');
      };
      const status = $('#formStatus');
      const viaWhatsApp = e.submitter && e.submitter.value === 'whatsapp';
      if (viaWhatsApp) {
        window.open(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(compose((s) => `*${s}*`))}`, '_blank', 'noopener');
      } else {
        const body = encodeURIComponent(compose((s) => s).replace(/\r?\n/g, '\r\n'));
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(`${type.value} - ${val('name')}`)}&body=${body}`;
      }
      status.textContent = viaWhatsApp
        ? 'WhatsApp should now be open with your message. Press send there.'
        : `Your email app should now be open with your message. Press send there. Nothing opened? Write to ${form.dataset.email}.`;
      status.hidden = false;
    });
  }

  /* ---------- Case study contents list ---------- */
  const toc = $$('.toc a');
  if (toc.length) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) toc.forEach((a) => a.classList.toggle('here', a.hash === `#${e.target.id}`));
    }), { rootMargin: '-20% 0px -70% 0px' });
    toc.forEach((a) => { const t = $(a.hash); if (t) io.observe(t); });
  }

  /* ---------- Scroll motion. Without it every page is complete and still. ---------- */
  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);

  if ($('.hero-copy')) {
    gsap.from('.hero-copy > *', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'all' });
  }

  // Night to morning: the scene is held while the sun comes up.
  const dawn = $('#dawn');
  if (dawn) {
    dawn.classList.add('live');
    const ist = $('#clockIst');
    const perth = $('#clockPerth');
    const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const setTime = (p) => {
      const m = 270 + Math.round(p * 36) * 5; // 04:30 to 07:30 in Rajkot
      ist.textContent = fmt(m);
      perth.textContent = fmt(m + 150);
    };
    // Text and sky swap tone together, quickly, so scrolling can never stop on unreadable text.
    const setDay = (day) => {
      if ((dawn.dataset.sky === 'day') === day) return;
      dawn.classList.toggle('is-day', day);
      dawn.dataset.sky = day ? 'day' : 'night';
      paintNav();
    };
    setTime(0);
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: dawn, start: 'top top', end: '+=140%', pin: true, scrub: 0.5, anticipatePin: 1,
        onUpdate: (st) => { setTime(st.progress); setDay(st.progress > 0.6); },
        onRefresh: (st) => { setTime(st.progress); setDay(st.progress > 0.6); },
      },
    })
      .fromTo('.sky-dawn', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
      .to('.dawn .stars', { opacity: 0, duration: 0.45 }, 0.05)
      .fromTo('.dawn-sun', { y: () => innerHeight * 0.4 }, { y: () => -innerHeight * (innerWidth < 768 ? 0.16 : 0.3), duration: 0.9 }, 0.1);
  }

  if ($('.timeline-fill')) {
    gsap.fromTo('.timeline-fill', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '#timeline', start: 'top 60%', end: 'bottom 60%', scrub: 0.3 },
    });
  }
  // Content below the fold rises in once. Created after the dawn pin so positions include it.
  const rise = $$('.proof div, .feature, .areas article, .jobs article, .recs figure, .doors article, .steps li')
    .filter((el) => el.getBoundingClientRect().top > innerHeight);
  if (rise.length) {
    gsap.set(rise, { opacity: 0, y: 32 });
    ScrollTrigger.batch(rise, {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'opacity,transform' }),
    });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
