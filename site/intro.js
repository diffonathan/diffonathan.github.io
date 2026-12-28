/* L'intro : la pièce est dans le noir, l'avatar travaille à la lueur de son écran.
   Une lampe descend et se balance ; on tire la chaînette (sinon elle se tire seule),
   la lumière le découvre, il salue, puis elle gagne toute la page.
   - une fois par visite ; ?intro dans l'adresse pour la revoir ;
   - molette, balayage, Échap ou « Passer » : on entre tout de suite ;
   - jamais avec animations réduites, économie de données ou lien direct vers une section.
   La classe « intro » est posée dans <head>. Lampe fabriquée par portfolio-hero/lampe.mjs. */
(() => {
  const html = document.documentElement;
  const EN = html.lang === 'en', A = (EN ? '../' : '') + 'assets/accueil/', image = document.querySelector('.scene .image');
  if (!html.classList.contains('intro')) return;
  // Écran trop bas (téléphone couché) : l'avatar serait hors champ, on entre directement
  const cadre = image.getBoundingClientRect();
  if (cadre.top + cadre.height * 0.42 > innerHeight) return html.classList.remove('intro');
  const fond = [...document.querySelectorAll('body>.skip,body>header,body>main,body>footer')];
  fond.forEach((e) => { e.inert = true; });
  try { sessionStorage.introVue = 1; } catch { /* navigation privée stricte */ }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const intro = document.createElement('div');
  intro.className = 'scene-intro';
  intro.innerHTML = `<div class="nuit"></div><div class="faisceau"></div>
    <div class="suspension"><i class="fil"></i><img class="lampe" src="${A}lampe.webp" alt="" width="930" height="630"><img class="lampe allumee" src="${A}lampe-allumee.webp" alt="" width="930" height="630">
    <button type="button" class="chaine" aria-label="${EN ? 'Pull the chain to turn on the light' : 'Tirer la chaînette pour allumer la lumière'}"><i></i><span class="invite">${EN ? 'Pull' : 'Tirez'}</span></button></div>
    <p class="mono signature">Nathan Princer Diffo<br>Portfolio, 2026</p>
    <button type="button" class="passer">${EN ? 'Skip' : 'Passer'}</button>`;
  document.body.append(intro);
  const $ = (s) => intro.querySelector(s), susp = $('.suspension'), chaine = $('.chaine'), st = intro.style;

  // Tout se cale sur l'avatar, là où la page l'affichera
  let cx, cy, haut, large;
  function placer() {
    const r = image.getBoundingClientRect();
    cx = r.left + r.width * 0.505; cy = r.top + r.height * 0.4; large = r.width;
    const l = Math.max(150, Math.min(270, r.width * 0.21));
    haut = Math.max(l * 0.62, r.top + r.height * 0.015); // bas de la lampe
    st.setProperty('--l', l + 'px');
    st.setProperty('--fil', Math.max(0, haut - l * 0.556) + 'px');
    st.setProperty('--cx', cx + 'px');
  }
  placer();
  addEventListener('resize', placer);
  addEventListener('load', placer, { once: true });
  document.fonts?.ready.then(() => { if (!fini) placer(); }); // les polices déplacent la scène sur téléphone

  const doux = (t) => t * t * (3 - 2 * t), borne = (t) => Math.min(1, Math.max(0, t));
  let angle = 0.34, va = 0, angleC = 0, vc = 0, descente = -1, vd = 0, tire = 0, vt = 0, tenue = null;
  let allume = 0, sortie = 0, duree = 1150, avant = performance.now(), debut = avant, fini = false, px = null;

  function pas(dt, t) {
    // pendule amorti ; la chaînette suit la lampe avec du retard
    va += (-26 * angle - 1.15 * va) * dt; angle += va * dt;
    vc += (-60 * (angleC + angle * 0.8) - 2.6 * vc) * dt; angleC += vc * dt;
    // la lampe descend, dépasse un peu, puis se pose ; elle remonte à la sortie
    const but = sortie ? -1.25 : 0;
    vd += ((but - descente) * (sortie ? 14 : 38) - 8.4 * vd) * dt; descente += vd * dt;
    if (tenue === null) { vt += (-420 * tire - 22 * vt) * dt; tire += vt * dt; }
  }
  function image1(t) {
    const total = Math.min(60, t - avant) / 1000; avant = t;
    for (let i = 0; i < 4; i++) pas(total / 4, t);
    susp.style.transform = `translate3d(${cx}px,${descente * (haut + 60)}px,0) rotate(${angle}rad)`;
    chaine.style.transform = `translateY(${tire}px) rotate(${angleC}rad)`;
    // avant : la lueur de l'écran, qui tremble à peine ; après : le rond de lumière, qui suit la lampe
    const s = sortie ? borne((t - sortie) / duree) : 0, e = s * s * (3 - 2 * s);
    const feu = allume ? eclat(t - allume) : 0, lueur = 0.7 + 0.015 * Math.sin(t / 170) + 0.012 * Math.sin(t / 61);
    const x = cx - Math.sin(angle) * haut * 0.5 * feu, r0 = large * (0.2 + 0.2 * feu);
    st.setProperty('--x', x + 'px'); st.setProperty('--y', cy + 'px');
    st.setProperty('--r', r0 + e * 3 * Math.hypot(innerWidth, innerHeight) + 'px');
    st.setProperty('--centre', (lueur * (1 - feu)).toFixed(3));
    st.setProperty('--feu', feu.toFixed(3));
    st.setProperty('--bord', (1 - borne((s - 0.55) / 0.45)).toFixed(3));
    st.setProperty('--cone', (feu * (1 - borne(s * 2.2))).toFixed(3));
    st.setProperty('--penche', angle + 'rad');
    if (s >= 1) return terminer();
    if (!allume && tenue === null && t - debut > 3100) allumer(true);
    if (allume && !sortie && t - allume > 1500) sortir(1150);
    requestAnimationFrame(image1);
  }
  // Deux hésitations, puis la lumière tient
  const eclat = (d) => d < 55 ? 0.75 : d < 120 ? 0.08 : d < 175 ? 0.9 : d < 235 ? 0.3 : 0.86 + 0.14 * doux(borne((d - 235) / 240));

  function allumer(seule) {
    if (allume) return;
    if (seule) vt = 420;
    va += 0.55;
    allume = performance.now();
    intro.classList.add('jour');
    document.dispatchEvent(new Event('lumiere'));
  }
  function sortir(ms) {
    if (sortie) return;
    allumer(false);
    duree = ms; sortie = performance.now();
    html.classList.add('eveil');
  }
  function terminer() {
    if (fini) return;
    fini = true;
    html.classList.remove('intro');
    fond.forEach((e) => { e.inert = false; });
    intro.remove();
    removeEventListener('resize', placer);
    ['wheel', 'touchmove', 'keydown'].forEach((n) => removeEventListener(n, presse));
    setTimeout(() => html.classList.remove('eveil'), 1500);
  }
  const presse = (e) => {
    if (e.type === 'keydown' && !['Escape', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) return;
    if (e.type === 'touchmove' && tenue !== null) return;
    sortir(650);
  };
  ['wheel', 'touchmove', 'keydown'].forEach((n) => addEventListener(n, presse, { passive: true }));
  $('.passer').addEventListener('click', () => sortir(650));

  // La chaînette se tire à la main ; un simple clic suffit
  chaine.addEventListener('pointerdown', (e) => { tenue = e.clientY; chaine.setPointerCapture(e.pointerId); intro.classList.add('tenue'); });
  chaine.addEventListener('pointermove', (e) => { if (tenue !== null) tire = Math.max(0, Math.min(46, (e.clientY - tenue) * 0.8)); });
  const lacher = () => { if (tenue === null) return; tenue = null; vt = 0; intro.classList.remove('tenue'); };
  chaine.addEventListener('pointerup', () => { const assez = tire > 12; lacher(); if (assez) allumer(false); });
  chaine.addEventListener('pointercancel', lacher);
  chaine.addEventListener('click', () => allumer(true));
  // Passer la souris près de la lampe la pousse
  intro.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && px !== null && Math.abs(e.clientX - cx) < large * 0.2 && e.clientY < haut + 90) va -= Math.max(-0.5, Math.min(0.5, (e.clientX - px) * 0.012));
    px = e.clientX;
  });
  html.classList.add('intro-prete');
  requestAnimationFrame((t) => { avant = debut = t; image1(t); });
})();
