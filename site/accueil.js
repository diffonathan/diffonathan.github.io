/* L'avatar de l'accueil : il travaille, remarque le visiteur, réagit, puis reprend.
   - la souris bouge : sa tête la suit en direct, à gauche comme à droite ;
   - la souris se pose sur lui : il enlève son casque, salue, montre la suite, et reste
     tourné vers le visiteur tant qu'elle est là ;
   - la souris s'arrête ou s'en va : il se remet au travail ;
   - écran tactile : le salut se joue une fois, puis à chaque toucher ;
   - pendant l'intro (intro.js) il travaille ; quand la lumière s'allume, il salue ;
   - animations réduites ou économie de données : une image fixe.
   Clips et planche du regard produits par portfolio-hero/web.py. */
(() => {
  const section = document.querySelector('.accueil'), scene = section.querySelector('.scene');

  const BASE = (document.documentElement.lang === 'en' ? '../' : '') + 'assets/accueil/';


  const bulles = [...scene.querySelectorAll('.bulle')];
  const dire = (clip) => bulles.forEach((b) => b.classList.toggle('visible', b.dataset.pour === clip));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) {
    scene.querySelector('img').src = BASE + 'bonjour.webp';
    scene.dataset.etat = 'fixe';
    dire('centre');
    return;
  }
  section.classList.add('vivant');

  const FONDU = 180, PAUSE_TACTILE = 2600;
  const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const image = scene.querySelector('.image'), videos = {};
  for (const clip of ['travail', 'centre', 'retour']) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
    v.setAttribute('aria-hidden', 'true');
    v.dataset.clip = clip;
    image.append(v);
    videos[clip] = v;
  }
  const dansLeNoir = () => document.documentElement.classList.contains('intro');
  let pret = false, salut = false; // salut : celui de l'intro, joué jusqu'au bout
  let actuel = null, affichee = null, couche = 1, visible = true;

  function montrer(v) {
    const avant = affichee;
    affichee = v;
    v.style.zIndex = ++couche;
    v.style.opacity = 1;
    // l'ancienne reste pleine dessous le temps du fondu
    if (avant && avant !== v) setTimeout(() => {
      if (affichee === avant) return;
      avant.style.opacity = 0;
      avant.pause();
    }, FONDU + 40);
  }
  function jouer(clip, debut = 0) {
    const v = videos[clip];
    actuel = clip;
    scene.dataset.etat = clip;
    v.currentTime = debut;
    v.play().then(() => {
      if (actuel !== clip) return;
      montrer(v);
      toile.style.opacity = 0;
    }).catch(() => {}); // lecture automatique refusée : l'image reste
    dire(clip);
  }

  /* Le regard : 34 images de la tête, de tout à gauche (0) à tout à droite (33).
     Au milieu il cligne des yeux ; il ne s'y arrête donc jamais, il ne fait qu'y passer. */
  const TETE = 0.505, MILIEU = 14.5, GAUCHE = 10, DROITE = 17, DERNIERE = 33, L = 580, H = 570;
  const toile = document.createElement('canvas'), pinceau = toile.getContext('2d'), planche = new Image();
  toile.width = L; toile.height = H; toile.setAttribute('aria-hidden', 'true');
  image.append(toile);
  let pose = MILIEU, peinte = -1, cote = 0, part = -1, surLui = false, dessus = 0, bouge = 0, raf = 0, avantT = 0, x = -1, y = -1;

  const peindre = () => {
    const n = Math.round(pose);
    if (n === peinte) return;
    peinte = n;
    pinceau.drawImage(planche, (n % 6) * L, Math.floor(n / 6) * H, L, H, 0, 0, L, H);
  };
  function regarder() {
    if (!planche.naturalWidth || actuel === 'regard') return;
    actuel = 'regard';
    scene.dataset.etat = 'regard';
    pose = MILIEU; peinte = -1; cote = 0;
    peindre();
    toile.style.opacity = 1;
    videos.travail.pause();
    dire('regard');
    setTimeout(() => { if (actuel === 'regard') dire(null); }, 2200);
    avantT = performance.now();
    raf ||= requestAnimationFrame(boucle);
  }
  function boucle(t) {
    raf = 0;
    if (actuel !== 'regard') return;
    const pas = Math.min(50, t - avantT) / 16.7;
    avantT = t;
    const saluer = surLui && t - dessus > 450, reprendre = part < 0 || (!surLui && t - bouge > 4000);
    const d = part - TETE;
    if (!cote || Math.abs(d) > 0.012) cote = d < 0 ? -1 : 1;
    const loin = Math.min(1, Math.abs(d) / 0.22);
    const but = saluer || reprendre ? MILIEU : cote < 0 ? GAUCHE * (1 - loin) : DROITE + (DERNIERE - DROITE) * loin;
    const e = but - pose, vite = Math.max(0.35, Math.min(2, Math.abs(e) * 0.2)) * pas;
    pose = Math.abs(e) <= vite ? but : pose + Math.sign(e) * vite;
    peindre();
    scene.dataset.pose = Math.round(pose);
    if (pose === MILIEU && saluer) return jouer('centre');
    if (pose === MILIEU && reprendre) return jouer('travail');
    raf = requestAnimationFrame(boucle);
  }
  // Il remet son casque : le même salut à l'envers, repris là où il en était
  function remettre() {
    const c = videos.centre;
    jouer('retour', Math.max(0, (c.duration - c.currentTime) / 2 || 0));
  }

  if (souris) {
    planche.src = BASE + 'regard.webp';
    section.addEventListener('pointermove', (e) => {
      // un pointeur immobile émet aussi des évènements quand la page défile
      if (e.pointerType !== 'mouse' || (e.clientX === x && e.clientY === y)) return;
      x = e.clientX; y = e.clientY;
      if (salut || dansLeNoir()) return;
      const r = scene.getBoundingClientRect(), t = performance.now();
      part = (x - r.left) / r.width;
      bouge = t;
      // une fois qu'il salue, la zone s'élargit : un petit geste ne le fait pas repartir
      const large = actuel === 'centre';
      const sur = part > (large ? 0.34 : 0.41) && part < (large ? 0.74 : 0.62) && y > r.top + r.height * 0.08;
      if (sur && !surLui) dessus = t;
      surLui = sur;
      if (actuel === 'travail') regarder();
      else if (actuel === 'centre' && !sur) remettre();
    });
    section.addEventListener('pointerleave', () => {
      part = -1; surLui = false;
      if (salut) return;
      if (actuel === 'centre') remettre();
    });
  } else scene.addEventListener('click', () => { if (actuel === 'travail') jouer('centre'); });

  videos.centre.addEventListener('ended', () => {
    if (!souris || salut) setTimeout(() => { if (actuel === 'centre' && !surLui) remettre(); }, PAUSE_TACTILE);
    salut = false;
  });
  document.addEventListener('lumiere', () => { salut = true; if (pret) jouer('centre'); });
  videos.retour.addEventListener('ended', () => {
    if (actuel !== 'retour') return;
    if (part >= 0 && performance.now() - bouge < 4000) { dessus = performance.now(); montrer(videos.travail); videos.travail.currentTime = 0; regarder(); } else jouer('travail');
  });
  videos.travail.loop = true;

  // Après le chargement de la page : l'image fixe suffit au premier affichage
  function demarrer() {
    for (const [clip, v] of Object.entries(videos)) v.src = BASE + clip + '.mp4';
    pret = true;
    if (salut) return jouer('centre');
    jouer('travail');
    if (!souris && !dansLeNoir()) setTimeout(() => { if (actuel === 'travail') jouer('centre'); }, 1200);
  }
  if (document.readyState === 'complete') demarrer(); else addEventListener('load', demarrer, { once: true });

  // Hors écran, rien ne tourne
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible = e.isIntersecting;
    const v = videos[actuel];
    if (!v) return;
    if (!visible) v.pause(); else if (!v.ended) v.play().catch(() => {});
  }).observe(scene);
})();
