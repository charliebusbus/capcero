// Crea la carpeta de un vídeo nuevo a partir de la plantilla, con tu marca y los efectos de sonido.
// Uso: node herramientas/nuevo-video.mjs <nombre-sin-espacios> ["Título del vídeo"]
// Resultado: videos/<nombre>/ con video.json, script.md, scenes.js y assets/sfx/.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './comun.mjs';

const nombre = (process.argv[2] || '').trim();
if (!/^[a-z0-9][a-z0-9-]*$/.test(nombre)) {
  console.error('Pon un nombre en minúsculas, sin espacios ni tildes, por ejemplo: 2026-11-20-mi-tema');
  process.exit(1);
}
const destino = path.join(RAIZ, 'videos', nombre);
if (fs.existsSync(destino)) {
  console.error(`Ya existe ${path.relative(RAIZ, destino)}. Elige otro nombre o trabaja en esa carpeta.`);
  process.exit(1);
}
fs.cpSync(path.join(RAIZ, 'plantilla'), destino, { recursive: true });
fs.mkdirSync(path.join(destino, 'assets', 'sfx'), { recursive: true });
for (const f of fs.readdirSync(path.join(RAIZ, 'sonidos'))) {
  if (f.endsWith('.mp3')) fs.copyFileSync(path.join(RAIZ, 'sonidos', f), path.join(destino, 'assets', 'sfx', f));
}

const vj = path.join(destino, 'video.json');
const cfg = JSON.parse(fs.readFileSync(vj, 'utf8'));
const marca = path.join(RAIZ, 'mi-marca', 'marca.json');
cfg.theme = fs.existsSync(marca) ? '../../mi-marca/marca.json' : '../../plantilla/marca-ejemplo.json';
if (process.argv[3]) cfg.title = process.argv[3];
// La voz elegida en el arranque (mi-marca/voz.json), si existe.
const voz = path.join(RAIZ, 'mi-marca', 'voz.json');
let elevenlabs = false;
if (fs.existsSync(voz)) {
  const elegida = JSON.parse(fs.readFileSync(voz, 'utf8'));
  // Con ElevenLabs la voz la pide herramientas/voz-elevenlabs.mjs (44,1 kHz), no el motor (24 kHz).
  // Voz IA propia (Qwen3-TTS): la genera herramientas/voz-ia.mjs como grabación por escenas.
  if (elegida && elegida.provider === 'qwen') { cfg.voice = { provider: 'recording', src: 'assets/narracion/' }; cfg._vozia = true; if (cfg._voz) delete cfg._voz.calida; }
  else if (elegida && elegida.provider === 'elevenlabs') { elevenlabs = true; cfg._elevenlabs = { id: elegida.id, model: elegida.model, ...(elegida.speed ? { speed: elegida.speed } : {}) }; }
  else cfg.voice = elegida;
}
fs.writeFileSync(vj, JSON.stringify(cfg, null, 2) + '\n');
fs.rmSync(path.join(destino, 'marca-ejemplo.json'), { force: true });

console.log(`Creado videos/${nombre} (marca: ${cfg.theme}, voz: ${elevenlabs ? 'ElevenLabs' : cfg._vozia ? 'voz IA propia' : JSON.stringify(cfg.voice)}).`);
if (cfg._vozia) console.log(`Siguiente: escribe script.md y scenes.js; con el OK al guion,  node herramientas/voz-ia.mjs videos/${nombre}  y luego  roo.mjs voice  y  check.`);
else console.log(elevenlabs
  ? `Siguiente: escribe script.md y scenes.js; con el OK al guion,  node herramientas/voz-elevenlabs.mjs videos/${nombre}  y luego  check.`
  : 'Siguiente: escribe script.md y scenes.js; luego  node herramientas/roo.mjs check videos/' + nombre);
