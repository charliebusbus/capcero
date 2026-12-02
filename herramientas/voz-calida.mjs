// Da a la voz gratis un sonido más cálido y menos metálico (graves suaves, menos agudos
// chillones y un poco de sala). Trabaja sobre build/voice/*.wav de un vídeo, sin cambiar
// la duración, así que los tiempos de las palabras siguen valiendo.
// Uso: node herramientas/voz-calida.mjs videos/<nombre>
// Se lanza sola después de `roo.mjs voice` si video.json tiene "_voz": { "calida": true }.
// Solo toca cada pista una vez (lo apunta en build/voice/.calida.json).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RAIZ, programa } from './comun.mjs';

export const FILTRO = [
  'highpass=f=70',
  'equalizer=f=180:t=q:w=1:g=2.5',
  'equalizer=f=3500:t=q:w=1.2:g=-2',
  'equalizer=f=7000:t=q:w=1:g=-3',
  'aecho=0.85:0.5:18|32:0.12|0.07',
].join(',');

export function vozCalida(carpetaVideo) {
  const dir = path.join(path.resolve(RAIZ, carpetaVideo), 'build', 'voice');
  if (!fs.existsSync(dir)) { console.error(`No hay voz en ${dir}. Primero: roo.mjs voice`); return 1; }
  const FF = programa('ffmpeg');
  if (!FF) { console.error('Falta ffmpeg. Ejecuta node herramientas/comprobar.mjs'); return 2; }
  const marcaF = path.join(dir, '.calida.json');
  let hechas = {};
  try { hechas = JSON.parse(fs.readFileSync(marcaF, 'utf8')); } catch {}
  const firma = (f) => { const s = fs.statSync(f); return `${s.size}:${Math.round(s.mtimeMs)}`; };
  let n = 0;
  for (const nombre of fs.readdirSync(dir).filter((f) => f.endsWith('.wav'))) {
    const f = path.join(dir, nombre);
    if (hechas[nombre] === firma(f)) continue;
    const tmp = f.replace(/\.wav$/, '.tmp.wav');
    const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', '-i', f, '-af', FILTRO,
      '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', tmp], { stdio: 'inherit' });
    if (r.status !== 0) { console.error(`No se pudo procesar ${nombre}`); return 1; }
    fs.renameSync(tmp, f);
    hechas[nombre] = firma(f);
    n++;
  }
  fs.writeFileSync(marcaF, JSON.stringify(hechas, null, 2));
  console.log(n ? `Voz cálida aplicada a ${n} pista(s).` : 'La voz ya era cálida; nada que hacer.');
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const v = process.argv[2];
  if (!v) { console.error('Uso: node herramientas/voz-calida.mjs videos/<nombre>'); process.exit(1); }
  process.exit(vozCalida(v));
}
