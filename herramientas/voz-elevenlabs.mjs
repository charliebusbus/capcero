// Voz con TU cuenta de ElevenLabs, a calidad de redes (44,1 kHz), un archivo por escena.
// Por qué no el proveedor «elevenlabs» del motor: pide el audio a 24 kHz y se pierden los agudos.
// Aquí se pide en mp3 a 44,1 kHz, se recorta el silencio de cada punta (los huecos los ponen
// `lead` y `hold`) y el vídeo usa esas pistas como grabación. Cada escena se pide con la frase de
// antes y la de después, para que la entonación siga el hilo.
//
// La clave se lee de ELEVENLABS_API_KEY o del archivo .env de la raíz (o del vídeo). Nunca se imprime.
// Solo se piden las escenas cuyo texto ha cambiado desde la última vez: así no se gastan créditos de más.
//
// Uso:
//   node herramientas/voz-elevenlabs.mjs videos/<nombre> --contar          (solo cuenta caracteres, no gasta)
//   node herramientas/voz-elevenlabs.mjs videos/<nombre> [--voz <id>] [--modelo <id>] [--velocidad 1.0]
// La voz por defecto sale de mi-marca/voz.json: { "provider": "elevenlabs", "id": "<id>", "model": "..." }.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { RAIZ, MOTOR, programa } from './comun.mjs';

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const proyecto = path.resolve(args.find((a) => !a.startsWith('--') && !['--voz', '--modelo', '--velocidad'].includes(args[args.indexOf(a) - 1])) || '');
const solo = args.includes('--contar');
if (!fs.existsSync(path.join(proyecto, 'script.md'))) { console.error('Uso: node herramientas/voz-elevenlabs.mjs videos/<nombre> [--contar]'); process.exit(2); }

const vj = path.join(proyecto, 'video.json');
const cfg = JSON.parse(fs.readFileSync(vj, 'utf8'));
const fVoz = path.join(RAIZ, 'mi-marca', 'voz.json');
const elegida = fs.existsSync(fVoz) ? JSON.parse(fs.readFileSync(fVoz, 'utf8')) : {};
const previa = cfg._elevenlabs || (elegida.provider === 'elevenlabs' ? elegida : {});
const voz = opcion('--voz') || previa.id;
const modelo = opcion('--modelo') || previa.model || 'eleven_multilingual_v2';
const velocidad = Number(opcion('--velocidad') || previa.speed || 0) || null;

const { parseScript } = await import(new URL('file:///' + path.join(MOTOR, 'src', 'script.js').replace(/\\/g, '/')));
const guion = parseScript(fs.readFileSync(path.join(proyecto, 'script.md'), 'utf8'), { language: cfg.language || 'es' });
const escenas = guion.scenes.filter((s) => s.spoken.trim());
const total = escenas.reduce((n, s) => n + s.spoken.length, 0);

const carpeta = path.join(proyecto, 'assets', 'narracion');
const fHuellas = path.join(carpeta, 'huellas.json');
const huellas = fs.existsSync(fHuellas) ? JSON.parse(fs.readFileSync(fHuellas, 'utf8')) : {};
const huella = (s, i) => crypto.createHash('sha1').update(JSON.stringify([voz, modelo, velocidad, escenas[i - 1]?.spoken || '', s.spoken, escenas[i + 1]?.spoken || ''])).digest('hex').slice(0, 16);
const pendientes = escenas.map((s, i) => ({ s, i, h: huella(s, i) })).filter(({ s, h }) => huellas[s.id] !== h || !fs.existsSync(path.join(carpeta, `${s.id}.mp3`)));
const gasto = pendientes.reduce((n, p) => n + p.s.spoken.length, 0);

console.log(`Guion: ${escenas.length} escenas, ${total} caracteres. Por pedir ahora: ${pendientes.length} escenas, ${gasto} caracteres (aprox. ${gasto} créditos).`);
if (solo) process.exit(0);
if (!voz) { console.error('Falta la voz: pon su id en mi-marca/voz.json ({ "provider": "elevenlabs", "id": "<id>" }) o usa --voz <id>.'); process.exit(2); }

function leeClave() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  for (const f of [path.join(proyecto, '.env'), path.join(RAIZ, '.env')]) {
    if (!fs.existsSync(f)) continue;
    for (const linea of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = /^\s*(?:export\s+)?ELEVENLABS_API_KEY\s*=\s*(.*?)\s*$/.exec(linea);
      if (m && m[1]) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  return null;
}
const clave = leeClave();
if (!clave) { console.error('No encuentro la clave. Crea un archivo .env en la carpeta del sistema con la línea ELEVENLABS_API_KEY= y tu clave pegada detrás del igual (la clave la sacas en elevenlabs.io > Developers > API Keys).'); process.exit(2); }

const FF = programa('ffmpeg');
if (!FF) { console.error('Falta ffmpeg. Ejecuta node herramientas/comprobar.mjs'); process.exit(2); }
fs.mkdirSync(carpeta, { recursive: true });
const conContexto = /multilingual|turbo|flash/.test(modelo);

for (const { s, i, h } of pendientes) {
  const cuerpo = { text: s.spoken, model_id: modelo };
  if (conContexto) {
    if (escenas[i - 1]) cuerpo.previous_text = escenas[i - 1].spoken;
    if (escenas[i + 1]) cuerpo.next_text = escenas[i + 1].spoken;
  }
  if (velocidad) cuerpo.voice_settings = { speed: Math.min(1.2, Math.max(0.7, velocidad)) };
  let res;
  for (let intento = 1; intento <= 3; intento++) {
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voz)}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': clave, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify(cuerpo),
    });
    if (res.ok || ![429, 500, 502, 503].includes(res.status)) break;
    await new Promise((r) => setTimeout(r, 2000 * intento));
  }
  if (!res.ok) {
    const detalle = (await res.text()).replace(/[A-Za-z0-9_-]{32,}/g, '…').slice(0, 300);
    console.error(`ElevenLabs respondió ${res.status} en la escena «${s.id}»: ${detalle}`);
    if (res.status === 401) console.error('La clave no vale o no tiene permiso de «Text to Speech». Revísala en elevenlabs.io.');
    process.exit(1);
  }
  const bruto = path.join(carpeta, `${s.id}.bruto.mp3`);
  fs.writeFileSync(bruto, Buffer.from(await res.arrayBuffer()));
  // Fuera el silencio de las dos puntas (deja 40 ms): las pausas entre escenas las ponen lead y hold.
  const recorte = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse';
  const r = spawnSync(FF, ['-y', '-v', 'error', '-i', bruto, '-af', recorte, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', path.join(carpeta, `${s.id}.mp3`)], { encoding: 'utf8' });
  if (r.status !== 0) { console.error(`ffmpeg no pudo recortar «${s.id}»: ${r.stderr.slice(0, 300)}`); process.exit(1); }
  fs.rmSync(bruto, { force: true });
  huellas[s.id] = h;
  fs.writeFileSync(fHuellas, JSON.stringify(huellas, null, 1));
  console.log(`  ${s.id}: listo (${s.spoken.length} caracteres)`);
}
// Las escenas que ya no están en el guion sobran: el motor se quejaría.
for (const f of fs.readdirSync(carpeta)) {
  const id = f.replace(/\.mp3$/, '');
  if (f.endsWith('.mp3') && !escenas.some((s) => s.id === id)) { fs.rmSync(path.join(carpeta, f)); delete huellas[id]; }
}
fs.writeFileSync(fHuellas, JSON.stringify(huellas, null, 1));

cfg.voice = { provider: 'recording', src: 'assets/narracion/' };
cfg._elevenlabs = { id: voz, model: modelo, ...(velocidad ? { speed: velocidad } : {}) };
fs.writeFileSync(vj, JSON.stringify(cfg, null, 2) + '\n');
console.log('Voz lista en assets/narracion/. video.json ya usa esas pistas. Siguiente: node herramientas/roo.mjs check ' + path.relative(RAIZ, proyecto).replace(/\\/g, '/'));
