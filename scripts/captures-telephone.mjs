// Captures des projets pour téléphone : cadrées de près et déjà à la palette du site.
// Usage : node scripts/captures-telephone.mjs   (Chrome installé, puppeteer-core du projet)
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const D = 'site/assets/projets/';
// nom : [x, y, largeur] dans la capture de 1360 × 850 ; cadre 16:10.
const cadres = { artisans: [125, 318, 580], factura: [140, 75, 805], mizan: [50, 12, 720], 'rdv-sante': [170, 150, 930], hopetraders: [125, 130, 1110], 'tasswiya-regle': [30, 12, 800] };
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage();
for (const [n, [x, y, w]] of Object.entries(cadres)) {
  const src = 'data:image/webp;base64,' + fs.readFileSync(`${D}${n}.webp`, 'base64');
  const url = await p.evaluate(async (src, x, y, w, filtre) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement('canvas'); c.width = 760; c.height = 475;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = filtre;
    g.drawImage(i, x, y, w, w * 0.625, 0, 0, 760, 475);
    return c.toDataURL('image/webp', 0.8);
  }, src, x, y, w, n.startsWith('tasswiya') ? 'sepia(.45) brightness(.93)' : 'sepia(.85) saturate(1.15) hue-rotate(-12deg)');
  fs.writeFileSync(`${D}tel/${n}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  console.log(n, fs.statSync(`${D}tel/${n}.webp`).size);
}
await b.close();
