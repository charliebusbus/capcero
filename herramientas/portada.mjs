// Portada de un vídeo: un fotograma del vídeo final con el título grande encima, en los colores de la marca.
// Un fotograma suelto no es portada: en el perfil se ve pequeño y recortado. Esta deja el título dentro
// de la franja que enseña la cuadrícula (recorte 3:4 y 4:5) y con letra que se lee en miniatura.
//
// Uso: node herramientas/portada.mjs videos/<nombre> "Título con *palabra* clave" [--segundo 2.5] [--arriba]
//   La palabra entre asteriscos sale en el color fuerte de la marca. Dos líneas como mucho (unas 8 palabras).
// Resultado: videos/<nombre>/out/portada.jpg (1080×1920).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { RAIZ, MOTOR, programa } from './comun.mjs';

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const sueltos = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--segundo');
const proyecto = path.resolve(sueltos[0] || '');
const titulo = (sueltos[1] || '').trim();
const video = path.join(proyecto, 'out', 'video.mp4');
if (!titulo) { console.error('Uso: node herramientas/portada.mjs videos/<nombre> "Título con *palabra* clave" [--segundo 2.5] [--arriba]'); process.exit(2); }
if (!fs.existsSync(video)) { console.error(`No hay ${path.relative(RAIZ, video)}: primero hay que hacer el render.`); process.exit(2); }
const palabras = titulo.replace(/\*/g, '').split(/\s+/).length;
if (palabras > 9) console.warn(`Aviso: ${palabras} palabras. En miniatura se leen bien unas 8 como mucho.`);

// ---- colores y letra de la marca ----
const cfg = JSON.parse(fs.readFileSync(path.join(proyecto, 'video.json'), 'utf8'));
const fTema = cfg.theme ? path.resolve(proyecto, cfg.theme) : null;
const tema = fTema && fs.existsSync(fTema) ? JSON.parse(fs.readFileSync(fTema, 'utf8')) : {};
const color = (c, def) => (!c ? def : c.startsWith('#') ? c : (tema.colors || {})[c] || def);
const fuerte = color(tema.caption?.active, null) || color(tema.accent, '#ffc94a');
const tinta = color(tema.ink, '#ffffff');
const familia = tema.fonts?.display?.family || 'Space Grotesk';
// Marca de fondo claro (p. ej. «cuaderno»): velo claro, letra oscura y la palabra clave con borde negro.
const claro = (() => {
  const m = /^#([0-9a-f]{6})$/i.exec(tema.bg || '');
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140;
})();

// Las letras que trae el motor, cargadas desde el disco (sin internet).
const fuentes = JSON.parse(fs.readFileSync(path.join(MOTOR, 'fonts', 'fonts.json'), 'utf8'));
const deFamilia = fuentes.filter((f) => f.family === familia && !f.style?.includes('italic'));
const usadas = deFamilia.length ? deFamilia : fuentes.filter((f) => f.family === 'Space Grotesk');
const css = usadas.map((f) => `@font-face{font-family:"T";src:url("${pathToFileURL(path.join(MOTOR, 'fonts', f.file)).href}");font-weight:${f.weight};${f.unicodeRange ? `unicode-range:${f.unicodeRange};` : ''}}`).join('\n');
const peso = Math.max(...usadas.map((f) => f.weight));

// ---- fotograma ----
const FF = programa('ffmpeg');
if (!FF) { console.error('Falta ffmpeg. Ejecuta node herramientas/comprobar.mjs'); process.exit(2); }
const segundo = Number(opcion('--segundo') || 1.5);
const fotograma = path.join(proyecto, 'out', 'portada-fondo.jpg');
const r = spawnSync(FF, ['-y', '-v', 'error', '-ss', String(segundo), '-i', video, '-frames:v', '1', '-q:v', '2', fotograma], { encoding: 'utf8' });
if (r.status !== 0 || !fs.existsSync(fotograma)) { console.error('No pude sacar el fotograma: ' + (r.stderr || '').slice(0, 300)); process.exit(1); }

// ---- composición ----
// La cuadrícula del perfil enseña la parte central (más o menos de y 240 a y 1680). El título va dentro,
// en el tercio de arriba de esa franja (o arriba del todo de ella con --arriba), con sombra para leerse
// sobre cualquier fondo.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = esc(titulo).replace(/\*([^*]+)\*/g, '<b>$1</b>');
const y = args.includes('--arriba') ? 300 : 430;
const pagina = `<!doctype html><html><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}
.f{position:absolute;inset:0;background:url("${pathToFileURL(fotograma).href}") center/cover}
${claro
  ? `.v{position:absolute;inset:0;background:linear-gradient(180deg,${tema.bg}fa 0%,${tema.bg}f0 ${Math.round((y + 240) / 19.2)}%,${tema.bg}00 ${Math.round((y + 360) / 19.2)}%)}
.t{position:absolute;left:80px;right:80px;top:${y}px;font-family:"T",system-ui,sans-serif;font-weight:${peso};
font-size:124px;line-height:1.08;letter-spacing:-.02em;color:${tinta};text-align:center;text-wrap:balance}
.t b{color:${fuerte};font-weight:inherit;-webkit-text-stroke:18px ${tinta};paint-order:stroke fill}`
  : `.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.72) 0%,rgba(0,0,0,.45) 38%,rgba(0,0,0,0) 62%)}
.t{position:absolute;left:80px;right:80px;top:${y}px;font-family:"T",system-ui,sans-serif;font-weight:${peso};
font-size:124px;line-height:1.02;letter-spacing:-.02em;color:${tinta};text-align:center;text-wrap:balance;
text-shadow:0 6px 28px rgba(0,0,0,.65)}
.t b{color:${fuerte};font-weight:inherit}`}
</style></head><body><div class="f"></div><div class="v"></div><div class="t" id="t">${html}</div></body></html>`;
const fHtml = path.join(proyecto, 'build', 'portada.html');
fs.mkdirSync(path.dirname(fHtml), { recursive: true });
fs.writeFileSync(fHtml, pagina);

const { launch } = await import(pathToFileURL(path.join(MOTOR, 'src', 'browser.js')).href);
const navegador = await launch();
try {
  const p = await navegador.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(pathToFileURL(fHtml).href);
  await p.evaluate(() => document.fonts.ready);
  // Si no cabe en 2 líneas dentro de la franja, se reduce la letra hasta que quepa.
  const medida = await p.evaluate(() => {
    const t = document.getElementById('t');
    let size = 124;
    const alto = () => t.getBoundingClientRect().height;
    while ((alto() > size * 1.02 * 2.2 || t.getBoundingClientRect().bottom > 1100) && size > 72) { size -= 4; t.style.fontSize = size + 'px'; }
    const b = t.getBoundingClientRect();
    return { size, top: Math.round(b.top), bottom: Math.round(b.bottom) };
  });
  const salida = path.join(proyecto, 'out', 'portada.jpg');
  await p.screenshot({ path: salida, type: 'jpeg', quality: 92 });
  const dentro = medida.top >= 240 && medida.bottom <= 1680;
  console.log(`Portada: ${path.relative(RAIZ, salida)} (letra ${medida.size} px, título de y ${medida.top} a ${medida.bottom}${dentro ? ', dentro del recorte del perfil' : ', OJO: se sale del recorte del perfil'}).`);
  if (medida.size <= 72) console.warn('Aviso: el título es largo y ha quedado pequeño. Quita palabras.');
} finally {
  await navegador.close();
  fs.rmSync(fotograma, { force: true });
}
