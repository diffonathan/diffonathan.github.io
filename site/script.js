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
    $('#vue-titre').textContent = nom;
    $('#vue-role').textContent = $('.metier', b).textContent + (EN ? ': ' : ' : ') + $('.fonction', b).textContent.replace(/^./, (c) => c.toLowerCase());
  }
  sites.forEach((b, i) => b.addEventListener('click', () => { montrer(i); boite.showModal(); boite.dispatchEvent(new Event('ouverte')); }));
  $$('[data-pas]', boite).forEach((b) => b.addEventListener('click', () => montrer(siteVu + +b.dataset.pas)));
  $('[data-fermer]', boite).addEventListener('click', () => boite.close());
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
  boite.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') montrer(siteVu + 1); if (e.key === 'ArrowLeft') montrer(siteVu - 1); });

  /* Écrans de verre autour de Nathan (scène de contact) */
  const code = (t) => `<pre>${t}</pre>`;
  const ecran = (n) => `<img src="${BASE}assets/projets/${n}.webp" alt="">`;
  const VITRES = [
    ecran('artisans'),
    code("<b>const</b> equipe = await\n  comprendre(besoin)\n\n<b>return</b> outil\n  .simple()\n  .enLigne()"),
    ecran('factura'),
    ecran('hopetraders'),
    code("Route::<b>post</b>(\n  '/factures',\n  [Facture::class,\n   'valider']\n)-><b>name</b>('ok');"),
    ecran('mizan'),
    ecran('rdv-sante'),
  ];
  const anneaux = {};
  $$('.anneau').forEach((el) => {
    const vitres = VITRES.map((html) => {
      const d = document.createElement('div');
      d.className = 'vitre';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = html;
      el.append(d);
      return d;
    });
    anneaux[el.dataset.anneau] = { perso: $('.perso', el), vitres };
  });
  function tourner(a, angle, temps, voileGauche) {
    const large = innerWidth >= 900;
    const R = large ? Math.min(innerWidth * 0.33, 620) : innerWidth * 0.5;
    a.vitres.forEach((v, i) => {
      const t = angle + (i / a.vitres.length) * Math.PI * 2;
      const s = Math.sin(t), c = Math.cos(t);
      // orbite inclinée : l'écran passe bas devant, haut derrière, jamais sur le visage
      const y = c * innerHeight * (large ? 0.25 : 0.13) + (large ? 0 : innerHeight * 0.19) + Math.sin(temps * 0.8 + i * 2) * 9;
      v.style.transform = `translate3d(${s * R}px,${y}px,${c * R * 0.85}px) rotateY(${-s * 42}deg) rotateX(${c * 7}deg)`;
      let o = mix(0.4, 0.94, (c + 1) / 2);
      if (large && s < -0.1) o *= mix(1, 0.12, voileGauche * borne(-s * 2));
      v.style.opacity = o;
    });
  }
  // position de départ, aussi utilisée quand les animations sont réduites
  Object.values(anneaux).forEach((a) => tourner(a, 0.75, 0, 1));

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
    boite.addEventListener('ouverte', () => lenis.stop());
    boite.addEventListener('close', () => lenis.start());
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
  const p = { hero: 0, tunnel: 0, projets: 0, contact: 0 };
  const vu = {};
  $$('[data-scene]').forEach((s) => {
    const n = s.dataset.scene;
    ScrollTrigger.create({
      trigger: s,
      start: n === 'contact' ? 'top bottom' : 'top top',
      end: 'bottom bottom',
      onUpdate: (t) => { p[n] = t.progress; },
      onRefresh: (t) => { p[n] = t.progress; },
    });
    new IntersectionObserver(([e]) => { vu[n] = e.isIntersecting; }).observe(s);
  });

  /* Ouverture */
  const texte = $('.hero-texte'), mots = $$('.mots span'), defile = $('.defile');
  const film = $('.film'), voile = $('.voile'), video = $('video', film), vitrines = $$('.vitrines img');
  const paysage = () => innerWidth >= 900 || innerWidth >= innerHeight * 0.8;
  // La vidéo est chargée en entier, puis le défilement choisit l'image affichée
  let pret = false, image = 0;
  fetch(BASE + (paysage() ? 'assets/avatar.mp4' : 'assets/avatar-mobile.mp4'))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => {
      video.src = URL.createObjectURL(b);
      video.addEventListener('loadeddata', () => { pret = true; }, { once: true });
      video.load();
      // iOS n'affiche les images qu'après une première lecture
      return video.play().then(() => video.pause());
    })
    .catch(() => {}); // l'image fixe reste en place
  function hero(t) {
    const q = p.hero, large = paysage();
    const sortie = part(q, 0.03, 0.15);
    texte.style.opacity = 1 - sortie;
    texte.style.transform = `translateY(${-sortie * 90}px)`;
    texte.style.visibility = sortie >= 1 ? 'hidden' : '';
    defile.style.opacity = 1 - part(q, 0, 0.06);
    const centre = doux(part(q, 0.03, 0.22)), fin = doux(part(q, 0.86, 1));
    image += (part(q, 0, 0.9) - image) * 0.16;
    if (pret && !video.seeking) {
      const cible = image * (video.duration - 0.05);
      if (Math.abs(video.currentTime - cible) > 0.02) video.currentTime = cible;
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
      v.style.transform = `translate3d(${mix(-7, 5, k)}vw,${Math.sin(t * 0.8 + i) * 8}px,${mix(-260, 90, k)}px) rotateY(${cote * mix(38, 14, k) + souris.x * 6}deg) rotateX(${-souris.y * 4}deg)`;
    });
  }

  /* Traversée de l'écran */
  const couloir = $('.couloir'), titreTunnel = $('.tunnel-titre'), flash = $('.flash');
  const PAS = 760, photos = ['artisans', 'mizan', 'factura', 'rdv-sante', 'hopetraders', 'tasswiya-regle'];
  const portes = Array.from({ length: 9 }, (_, i) => {
    const d = document.createElement('div');
    d.className = 'porte';
    if (i > 1 && i < 8) d.innerHTML = `<img src="${BASE}assets/projets/${photos[i - 2]}.webp" alt="" style="${i % 2 ? 'left:3%' : 'right:3%'};${i % 3 ? 'top:14%' : 'bottom:9%'}">`;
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
    flash.style.opacity = part(q, 0.8, 0.93) * (1 - part(q, 0.94, 1));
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
      e.style.filter = d > 0.05 ? `brightness(${mix(1, 0.4, borne(d))})` : '';
      e.style.setProperty('--rx', `${50 - souris.x * 40}%`);
      e.style.setProperty('--ry', `${20 - souris.y * 40}%`);
      pr.style.zIndex = Math.round(50 - Math.abs(d) * 10);
    });
  }
  large.addEventListener('change', () => {
    actif = -1;
    projets.forEach((pr) => { pr.firstElementChild.removeAttribute('style'); $('.infos', pr).inert = false; });
    ScrollTrigger.refresh();
  });

  /* Poussière lumineuse en profondeur */
  const toile = $('#poussiere'), ctx = toile.getContext('2d');
  let points = [], W, H;
  const taille = () => {
    const r = Math.min(devicePixelRatio, 1.5);
    W = toile.width = innerWidth * r; H = toile.height = innerHeight * r;
    points = Array.from({ length: innerWidth < 900 ? 70 : 170 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random(), Math.random() < 0.12]);
  };
  taille();
  let dernierL = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== dernierL) { dernierL = innerWidth; taille(); } });
  function poussiere() {
    const v = 0.0006 + Math.min(0.03, Math.abs(lenis ? lenis.velocity : 0) * 0.00025);
    ctx.clearRect(0, 0, W, H);
    points.forEach((q) => {
      q[2] -= v; if (q[2] <= 0.04) q[2] = 1;
      const x = W / 2 + ((q[0] - souris.x * 0.04) / q[2]) * W * 0.4, y = H / 2 + ((q[1] - souris.y * 0.04) / q[2]) * H * 0.4;
      if (x < 0 || x > W || y < 0 || y > H) return;
      ctx.globalAlpha = (1 - q[2]) * 0.65;
      ctx.fillStyle = q[3] ? '#f9a825' : '#6db6ff';
      const r = (1 - q[2]) * 2.1 + 0.4;
      ctx.fillRect(x, y, r, r + v * 900);
    });
  }

  /* Boucle unique */
  gsap.ticker.add((t) => {
    souris.x += (souris.dx - souris.x) * 0.06;
    souris.y += (souris.dy - souris.y) * 0.06;
    halo.style.transform = `translate3d(${(souris.x + 1) * innerWidth / 2}px,${(souris.y + 1) * innerHeight / 2}px,0)`;
    poussiere();
    if (vu.hero) hero(t);
    if (vu.tunnel) tunnel();
    if (vu.projets) galerie();
    if (vu.contact) {
      const el = $('[data-anneau=contact]');
      el.style.transform = `rotateY(${souris.x * 5}deg) rotateX(${-souris.y * 3}deg)`;
      tourner(anneaux.contact, p.contact * Math.PI * 1.4 + t * 0.06, t, 1);
    }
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
    $$('.mur li').forEach((el, i) => gsap.from(el, { y: 130 + (i % 4) * 70, rotateX: -32, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.mur', start: `top+=${Math.floor(i / 4) * 300} 98%`, end: `top+=${Math.floor(i / 4) * 300} 42%`, scrub: true } }));
    $$('.pilier').forEach((el, i, tous) => {
      if (i < tous.length - 1) gsap.to(el, { scale: 0.92, filter: 'brightness(.45)', ease: 'none', scrollTrigger: { trigger: tous[i + 1], start: 'top 85%', end: 'top 14%', scrub: true } });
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

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
