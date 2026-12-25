(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (p, a, b) => borne((p - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const doux = (t) => t * t * (3 - 2 * t);

  // La version anglaise vit dans en/ : mêmes fichiers, un dossier plus haut
  const EN = document.documentElement.lang === 'en', BASE = EN ? '../' : '';

  /* Copier l'e-mail : utile même sans animations */
  $('#copier').addEventListener('click', async (e) => {
    const mail = 'diffoprincer@gmail.com';
    let ok = true;
    try { await navigator.clipboard.writeText(mail); } catch { ok = false; }
    const msg = ok ? (EN ? 'Email copied' : 'E-mail copié') : mail;
    e.target.textContent = msg;
    $('#copie-etat').textContent = msg;
    setTimeout(() => { e.target.textContent = EN ? 'Copy my email' : 'Copier mon e-mail'; }, 2600);
  });

  /* Sites concept : agrandir une capture, passer d'un site à l'autre */
  const boite = $('.visionneuse'), sites = $$('.mur button');
  let siteVu = 0;
  function montrer(i) {
    siteVu = (i + sites.length) % sites.length;
    const b = sites[siteVu], nom = $('strong', b).textContent, f = BASE + 'assets/concepts/' + b.dataset.site;
    $('.vue-bureau').src = f + '.webp';
    $('.vue-tel').src = f + '-mobile.webp';
    $('.vue-bureau').alt = EN ? nom + ' home page on desktop' : 'Page d\'accueil de ' + nom + ' sur ordinateur';
    $('.vue-tel').alt = EN ? nom + ' home page on mobile' : 'Page d\'accueil de ' + nom + ' sur téléphone';
    $('#vue-lien').href = BASE + 'vitrines/' + b.dataset.site + (EN ? '/en/' : '/fr/');
    $('#vue-titre').textContent = nom;
    $('#vue-role').textContent = $('.metier', b).textContent + (EN ? ': ' : ' : ') + $('.fonction', b).textContent.replace(/^./, (c) => c.toLowerCase());
  }
  sites.forEach((b, i) => b.addEventListener('click', () => { montrer(i); boite.showModal(); boite.dispatchEvent(new Event('ouverte')); }));
  $$('[data-pas]', boite).forEach((b) => b.addEventListener('click', () => montrer(siteVu + +b.dataset.pas)));
  $('[data-fermer]', boite).addEventListener('click', () => boite.close());
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
  boite.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') montrer(siteVu + 1); if (e.key === 'ArrowLeft') montrer(siteVu - 1); });

  /* Discuter : le texte suit le visiteur, le message part déjà rédigé. Rien n'est enregistré. */
  const disc = $('.discuter');
  const TEXTES = EN ? {
    recrute: ['Let’s talk about the role', 'The team, the stack, the way I work: fifteen minutes to see if we are a match.', 'The role or the company (optional)', 'I am hiring and would like to talk with you about a role.'],
    projet: ['Tell me your idea', 'Even if it is still rough. In fifteen minutes, we see what is possible and where to start.', 'Your idea in one sentence (optional)', 'I would like to talk with you about a project.'],
  } : {
    recrute: ['Parlons du poste', 'L’équipe, les outils, ma façon de travailler : quinze minutes pour voir si on se correspond.', 'Le poste ou l’entreprise (facultatif)', 'Je recrute et j’aimerais échanger avec vous au sujet d’un poste.'],
    projet: ['Racontez-moi votre idée', 'Même si elle est encore floue. En quinze minutes, on voit ce qui est possible et par où commencer.', 'Votre idée en une phrase (facultatif)', 'J’aimerais échanger avec vous au sujet d’un projet.'],
  };
  const valeur = (n) => $(`input[name=${n}]:checked`, disc).value;
  function jours() {
    const d = new Date(), l = [];
    while (l.length < 5) {
      d.setDate(d.getDate() + 1);
      const ferie = d.getDate() === 1 && d.getMonth() === 0;
      if (d.getDay() % 6 && !ferie) l.push(['long', 'short'].map((f) => d.toLocaleDateString(EN ? 'en-GB' : 'fr-FR', { weekday: f, day: 'numeric', month: f }).replace(/ 1 /, EN ? ' 1 ' : ' 1er ')));
    }
    $('#disc-jours').innerHTML = l.map(([j, court], i) => `<label><input type="radio" name="jour" value="${j}" aria-label="${j}"${i ? '' : ' checked'}><span>${court.replace(/^./, (c) => c.toUpperCase())}</span></label>`).join('');
  }
  function message() {
    const t = TEXTES[valeur('qui')], nom = $('#disc-nom').value.trim(), mot = $('#disc-mot').value.trim();
    $('#disc-titre').textContent = t[0]; $('#disc-texte').textContent = t[1]; $('#disc-sujet').textContent = t[2];
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const quand = EN ? `I am available on ${valeur('jour')}, ${valeur('moment')}` : `Je suis disponible ${valeur('jour')}, ${valeur('moment')}`;
    const m = [EN ? 'Hello Nathan,' : 'Bonjour Nathan,', t[3], mot, quand + (zone ? ` (${zone.replace(/_/g, ' ')}).` : '.'), nom].filter(Boolean).join('\n\n');
    $('#disc-wa').href = 'https://wa.me/212660179871?text=' + encodeURIComponent(m);
    $('#disc-mail').href = 'mailto:diffoprincer@gmail.com?subject=' + encodeURIComponent(t[0]) + '&body=' + encodeURIComponent(m);
  }
  $$('[data-discuter]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.discuter) $(`input[value=${b.dataset.discuter}]`, disc).checked = true;
    jours(); message(); disc.showModal(); disc.scrollTop = 0; disc.dispatchEvent(new Event('ouverte'));
  }));
  disc.addEventListener('input', message);
  disc.addEventListener('submit', (e) => e.preventDefault());
  disc.addEventListener('click', (e) => { if (e.target === disc || e.target.closest('[data-quitter]')) disc.close(); });

  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calme || !window.gsap || !window.ScrollTrigger) return;

  /* ---------------- Version animée ---------------- */
  document.documentElement.classList.add('anim');
  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    [boite, disc].forEach((d) => { d.addEventListener('ouverte', () => lenis.stop()); d.addEventListener('close', () => lenis.start()); });
  }
  const aller = (y) => (lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }));
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const cible = $(a.getAttribute('href'));
    if (!cible) return;
    e.preventDefault();
    aller(cible.id === 'top' ? 0 : cible.getBoundingClientRect().top + scrollY);
    history.replaceState(null, '', a.getAttribute('href'));
    cible.tabIndex = -1;
    cible.focus({ preventScroll: true });
  }));

  // Découpe un titre en mots, sans toucher aux <em>
  function decouper(el, masque) {
    const mots = [];
    const visiter = (n) => [...n.childNodes].forEach((c) => {
      if (c.nodeType === 1) return visiter(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((m) => {
        if (!m.trim()) return f.append(m);
        const s = document.createElement('span');
        s.textContent = m;
        mots.push(s);
        if (masque) { const l = document.createElement('span'); l.className = 'l'; l.append(s); f.append(l); } else { s.className = 'm'; f.append(s); }
      });
      c.replaceWith(f);
    });
    visiter(el);
    return mots;
  }

  /* Souris */
  const souris = { x: 0, y: 0, dx: 0, dy: 0 };
  const halo = $('.halo');
  addEventListener('pointermove', (e) => {
    souris.dx = (e.clientX / innerWidth) * 2 - 1;
    souris.dy = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  /* Progression des scènes */
  const p = { hero: 0, tunnel: 0, projets: 0 };
  const vu = {};
  $$('[data-scene]').forEach((s) => {
    const n = s.dataset.scene;
    ScrollTrigger.create({
      trigger: s,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (t) => { p[n] = t.progress; },
      onRefresh: (t) => { p[n] = t.progress; },
    });
    new IntersectionObserver(([e]) => { vu[n] = e.isIntersecting; }).observe(s);
  });

  /* Ouverture */
  const texte = $('.hero-texte'), mots = $$('.mots span'), defile = $('.defile');
  const film = $('.film'), voile = $('.voile'), toile = $('canvas', film), pinceau = toile.getContext('2d'), video = document.createElement('video'), vitrines = $$('.vitrines img');
  const paysage = () => innerWidth >= 900 || innerWidth >= innerHeight * 0.8;
  // La vidéo est chargée en entier, puis le défilement choisit l'image affichée
  // et la peint sur une toile : l'image précédente reste visible tant que la suivante n'est pas prête.
  let pret = false, image = 0, vue = -1;
  const IPS = 24;
  video.muted = true; video.playsInline = true; video.preload = 'auto';
  const peindre = () => { if (video.readyState >= 2) pinceau.drawImage(video, 0, 0, toile.width, toile.height); };
  video.addEventListener('seeked', () => { if (pret) peindre(); });
  fetch(BASE + (paysage() ? 'assets/avatar.mp4' : 'assets/avatar-mobile.mp4'))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => {
      video.src = URL.createObjectURL(b);
      video.addEventListener('loadeddata', () => { toile.width = video.videoWidth; toile.height = video.videoHeight; pret = true; }, { once: true });
      video.load();
      // iOS n'affiche les images qu'après une première lecture
      return video.play().then(() => { video.pause(); vue = -1; });
    })
    .catch(() => {}); // l'image fixe reste en place
  function hero() {
    const q = p.hero, large = paysage();
    const sortie = part(q, 0.03, 0.15);
    texte.style.opacity = 1 - sortie;
    texte.style.transform = `translateY(${-sortie * 90}px)`;
    texte.style.visibility = sortie >= 1 ? 'hidden' : '';
    defile.style.opacity = 1 - part(q, 0, 0.06);
    const centre = doux(part(q, 0.03, 0.22)), fin = doux(part(q, 0.86, 1));
    image += (part(q, 0, 0.9) - image) * 0.16;
    if (pret && !video.seeking) {
      const n = Math.round(image * (video.duration - 0.05) * IPS);
      if (n !== vue) { vue = n; video.currentTime = (n + 0.5) / IPS; }
    }
    const dx = large ? mix(17, 0, centre) - souris.x : 0, dy = large ? -souris.y * 0.8 : -15 * centre;
    film.style.transform = `translate3d(${dx}vw,${dy}svh,0) scale(${(large ? 1.04 : mix(1, 1.12, centre)) + fin * 2.4})`;
    film.style.opacity = 1 - part(q, 0.94, 1);
    voile.style.opacity = large ? mix(1, 0.25, centre) : 1;
    mots.forEach((m, i) => {
      const a = 0.17 + i * 0.235, k = part(q, a, a + 0.235), o = k <= 0 || k >= 1 ? 0 : Math.min(1, k * 5, (1 - k) * 5);
      m.style.opacity = o;
      m.style.transform = `translateX(${mix(9, -9, k)}vw) scale(${mix(0.94, 1.04, k)})`;
      const cote = i % 2 ? -1 : 1, v = vitrines[i];
      v.style.opacity = o;
      v.style.transform = `translate3d(${mix(-7, 5, k)}vw,0px,${mix(-260, 90, k)}px) rotateY(${cote * mix(38, 14, k) + souris.x * 6}deg) rotateX(${-souris.y * 4}deg)`;
    });
  }

  /* Traversée de l'écran */
  const couloir = $('.couloir'), titreTunnel = $('.tunnel-titre'), flash = $('.flash');
  const PAS = 760, photos = ['artisans', 'mizan', 'factura', 'rdv-sante', 'hopetraders', 'tasswiya-regle'];
  const portes = Array.from({ length: 9 }, (_, i) => {
    const d = document.createElement('div');
    d.className = 'porte';
    if (i > 1 && i < 8) d.innerHTML = `<img src="${BASE}assets/projets/petit/${photos[i - 2]}.webp" alt="" decoding="sync" style="${i % 2 ? 'left:3%' : 'right:3%'};${i % 3 ? 'top:14%' : 'bottom:9%'}">`;
    couloir.append(d);
    return d;
  });
  function tunnel() {
    const q = p.tunnel, avance = doux(q) * PAS * 9;
    couloir.style.perspectiveOrigin = `${50 + souris.x * 7}% ${50 + souris.y * 7}%`;
    portes.forEach((d, i) => {
      const z = avance - i * PAS - 260;
      d.style.transform = `translate3d(0,0,${Math.min(z, 860)}px) rotate(${(z / PAS) * 2.2}deg)`;
      d.style.opacity = z > 840 ? 0 : borne((z + 4200) / 3400) * borne((860 - z) / 380);
    });
    const k = part(q, 0.02, 0.42);
    titreTunnel.style.transform = `scale(${mix(0.85, 3.2, k * k)})`;
    titreTunnel.style.opacity = 1 - part(k, 0.5, 0.95);
    flash.style.opacity = doux(part(q, 0.76, 0.98));
  }

  /* Projets */
  const projets = $$('.projet'), reperes = $('.reperes'), section = $('.projets');
  const large = matchMedia('(min-width:900px)');
  let actif = -1;
  const boutons = projets.map((pr, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', $('h3', pr).textContent);
    b.addEventListener('click', () => {
      const course = section.offsetHeight - innerHeight;
      aller(section.getBoundingClientRect().top + scrollY + course * positionDe(i));
    });
    reperes.append(b);
    return b;
  });
  // chaque projet garde l'avant-scène un moment avant de laisser sa place
  const N = projets.length;
  const positionDe = (i) => (i + 0.5) / N;
  function curseurProjet(q) {
    const x = borne(q * N, 0, N - 0.001), i = Math.floor(x), f = x - i;
    return i + doux(part(f, 0.72, 1)) * 0.5 - (1 - doux(part(f, 0, 0.28))) * 0.5;
  }
  function galerie() {
    if (!large.matches) return;
    const c = Math.max(0, Math.min(N - 1, curseurProjet(p.projets)));
    const a = Math.round(c);
    if (a !== actif) {
      actif = a;
      projets.forEach((pr, i) => { pr.classList.toggle('actif', i === a); $('.infos', pr).inert = i !== a; });
      boutons.forEach((b, i) => (i === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    }
    projets.forEach((pr, i) => {
      const d = i - c, e = pr.firstElementChild, avant = d < 0;
      const x = avant ? d * 85 : d * 13, z = avant ? -d * 260 : -d * 620;
      const ry = avant ? -d * 48 : -9 - borne(d) * 9;
      e.style.transform = `translate3d(${x}vw,calc(-54% - ${avant ? 0 : d * 5}vh),${z}px) rotateY(${ry + souris.x * 6}deg) rotateX(${-souris.y * 5}deg)`;
      e.style.opacity = avant ? 1 - part(-d, 0.45, 0.95) : borne(1 - d * 0.3) * (d > 3.2 ? 0 : 1);
      e.style.setProperty('--ombre', borne(d) * 0.6);
      e.style.setProperty('--rx', `${50 - souris.x * 40}%`);
      e.style.setProperty('--ry', `${20 - souris.y * 40}%`);
      pr.style.zIndex = N - i; // ordre fixe : le projet qui part reste devant
    });
  }
  large.addEventListener('change', () => {
    actif = -1;
    projets.forEach((pr) => { pr.firstElementChild.removeAttribute('style'); $('.infos', pr).inert = false; });
    ScrollTrigger.refresh();
  });

  /* Boucle unique */
  gsap.ticker.add(() => {
    souris.x += (souris.dx - souris.x) * 0.06;
    souris.y += (souris.dy - souris.y) * 0.06;
    halo.style.transform = `translate3d(${(souris.x + 1) * innerWidth / 2}px,${(souris.y + 1) * innerHeight / 2}px,0)`;
    if (vu.hero) hero();
    if (vu.tunnel) tunnel();
    if (vu.projets) galerie();
  });

  /* Textes */
  const h1 = decouper($('h1'), true);
  gsap.from(h1, { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.05, delay: 0.15 });
  gsap.from('.hero-texte > :not(h1)', { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.55 });
  $$('.decoupe').forEach((el) => gsap.from(decouper(el, true), { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 85%' } }));
  const eclaire = $('.eclaire');
  gsap.to(decouper(eclaire, false), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: eclaire, start: 'top 78%', end: 'bottom 48%', scrub: true } });
  $$('.monte, .parcours li').forEach((el) => gsap.from(el, { opacity: 0, y: 60, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
  $$('[data-compte]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.compte, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = Math.round(o.v) + el.dataset.suffixe; } });
  });
  gsap.fromTo('.parcours ol', { '--avance': 0 }, { '--avance': 1, ease: 'none', scrollTrigger: { trigger: '.parcours ol', start: 'top 65%', end: 'bottom 65%', scrub: true } });
  $$('.methode li').forEach((el, i) => gsap.fromTo(el, { xPercent: i % 2 ? 18 : -10, opacity: 0.12 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 50%', scrub: true } }));

  const mm = gsap.matchMedia();
  mm.add('(min-width:900px)', () => {
    // le mur se redresse, chaque colonne arrive avec son propre retard
    $$('.mur li').forEach((el, i) => gsap.from(el, { y: 90 + (i % 4) * 50, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.mur', start: `top+=${Math.floor(i / 4) * 300} 98%`, end: `top+=${Math.floor(i / 4) * 300} 42%`, scrub: true } }));
    $$('.pilier').forEach((el, i, tous) => {
      if (i < tous.length - 1) gsap.to(el, { scale: 0.92, '--ombre': 0.55, ease: 'none', scrollTrigger: { trigger: tous[i + 1], start: 'top 85%', end: 'top 14%', scrub: true } });
    });
  });
  mm.add('(max-width:899px)', () => {
    $$('.projet .ecran').forEach((el) => gsap.from(el, { rotateX: 28, y: 60, scale: 0.92, ease: 'none', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 55%', scrub: true } }));
  });

  /* Navigation qui s'efface en descendant */
  const nav = $('.nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => nav.classList.toggle('cache', s.direction === 1 && s.scroll() > 200) });

  /* Boutons légèrement magnétiques */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.45)' }));
  });

  // Toutes les images sont prêtes avant qu'on arrive dessus : aucune n'apparaît d'un coup
  const charger = () => $$('img[loading=lazy]').forEach((im) => { im.loading = 'eager'; });
  if (document.readyState === 'complete') charger(); else addEventListener('load', charger);

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
