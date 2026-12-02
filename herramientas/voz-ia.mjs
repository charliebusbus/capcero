// Voz propia hecha con IA en este ordenador (Qwen3-TTS, gratis, usa la tarjeta gráfica).
// La voz es una inventada y guardada en mi-marca/voz-ia/ (referencia.wav + referencia.txt); se crean más
// con herramientas/voz-ia/disenar.py. Genera un archivo por escena en assets/narracion/ y el vídeo los usa
// como grabación (el motor sincroniza subtítulos y dibujos con las palabras).
// Solo rehace las escenas cuyo texto ha cambiado.
//
// Uso: node herramientas/voz-ia.mjs videos/<nombre>      (después: node herramientas/roo.mjs voice videos/<nombre>)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { RAIZ, MOTOR, programa } from './comun.mjs';

const proyecto = path.resolve(process.argv[2] || '');
if (!fs.existsSync(path.join(proyecto, 'script.md'))) { console.error('Uso: node herramientas/voz-ia.mjs videos/<nombre>'); process.exit(2); }

const PY = process.env.CAPCERO_VOZ_PY || path.join(process.env.LOCALAPPDATA || os.homedir(), 'capcero-voz', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
if (!fs.existsSync(PY)) { console.error(`No encuentro el entorno de la voz IA (${PY}). Hay que instalarlo (ver herramientas/voz-ia/LEEME.md).`); process.exit(2); }
const dirVoz = path.join(RAIZ, 'mi-marca', 'voz-ia');
const ref = path.join(dirVoz, 'referencia.wav');
const refTexto = path.join(dirVoz, 'referencia.txt');
if (!fs.existsSync(ref) || !fs.existsSync(refTexto)) { console.error('Falta la voz guardada en mi-marca/voz-ia/ (referencia.wav y referencia.txt).'); process.exit(2); }

const vj = path.join(proyecto, 'video.json');
const cfg = JSON.parse(fs.readFileSync(vj, 'utf8'));
const { parseScript } = await import(new URL('file:///' + path.join(MOTOR, 'src', 'script.js').replace(/\\/g, '/')));
const guion = parseScript(fs.readFileSync(path.join(proyecto, 'script.md'), 'utf8'), { language: cfg.language || 'es' });
const escenas = guion.scenes.filter((s) => s.spoken.trim());

const carpeta = path.join(proyecto, 'assets', 'narracion');
fs.mkdirSync(carpeta, { recursive: true });
const fHuellas = path.join(carpeta, 'huellas.json');
const huellas = fs.existsSync(fHuellas) ? JSON.parse(fs.readFileSync(fHuellas, 'utf8')) : {};
const firmaVoz = crypto.createHash('sha1').update(fs.readFileSync(ref)).digest('hex').slice(0, 10);
const huella = (s) => crypto.createHash('sha1').update(JSON.stringify(['qwen', firmaVoz, s.spoken])).digest('hex').slice(0, 16);
const pendientes = escenas.filter((s) => huellas[s.id] !== huella(s) || !fs.existsSync(path.join(carpeta, `${s.id}.wav`)));
console.log(`Guion: ${escenas.length} escenas. Por generar ahora: ${pendientes.length}.`);

if (pendientes.length) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voz-ia-'));
  const trabajo = {
    ref_audio: ref, ref_text: fs.readFileSync(refTexto, 'utf8').trim(),
    items: pendientes.map((s) => ({ text: s.spoken.trim(), out: path.join(tmp, `${s.id}.wav`) })),
  };
  const fTrabajo = path.join(tmp, 'trabajo.json');
  fs.writeFileSync(fTrabajo, JSON.stringify(trabajo));
  const r = spawnSync(PY, [path.join(RAIZ, 'herramientas', 'voz-ia', 'hablar.py'), fTrabajo], {
    stdio: ['ignore', 'inherit', 'pipe'], encoding: 'utf8',
    env: { ...process.env, PYTHONIOENCODING: 'utf-8', HF_HUB_DISABLE_SYMLINKS_WARNING: '1', TRANSFORMERS_VERBOSITY: 'error' },
  });
  if (r.status !== 0) { console.error('La voz IA falló:\n' + (r.stderr || '').split(/\r?\n/).filter((l) => !/sox|SoX|flash-attn/i.test(l)).slice(-15).join('\n')); process.exit(1); }

  const FF = programa('ffmpeg');
  // Fuera el silencio de las puntas (deja 40 ms): las pausas entre escenas las ponen lead y hold.
  const recorte = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse';
  for (const s of pendientes) {
    const r2 = spawnSync(FF, ['-y', '-v', 'error', '-i', path.join(tmp, `${s.id}.wav`), '-af', recorte, '-ac', '1', '-c:a', 'pcm_s16le', path.join(carpeta, `${s.id}.wav`)], { encoding: 'utf8' });
    if (r2.status !== 0) { console.error(`ffmpeg no pudo recortar «${s.id}»: ${r2.stderr.slice(0, 300)}`); process.exit(1); }
    huellas[s.id] = huella(s);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
// Lo que ya no está en el guion sobra (el motor se quejaría).
for (const f of fs.readdirSync(carpeta)) {
  const id = f.replace(/\.(wav|mp3)$/, '');
  if (/\.(wav|mp3)$/.test(f) && !escenas.some((s) => s.id === id && f.endsWith('.wav'))) { fs.rmSync(path.join(carpeta, f)); delete huellas[id]; }
}
fs.writeFileSync(fHuellas, JSON.stringify(huellas, null, 1));

cfg.voice = { provider: 'recording', src: 'assets/narracion/' };
if (cfg._voz) delete cfg._voz.calida; // el filtro de voz cálida era para Alex; esta voz ya suena natural
cfg._vozia = true;
fs.writeFileSync(vj, JSON.stringify(cfg, null, 2) + '\n');
console.log('Voz IA lista en assets/narracion/. Siguiente: node herramientas/roo.mjs voice ' + path.relative(RAIZ, proyecto).replace(/\\/g, '/'));
