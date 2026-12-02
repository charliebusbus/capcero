// Prepara out/subida.mp4: el mismo vídeo, por debajo de 9,5 MB, para subirlo a Buffer desde Chrome
// (la extensión de Claude solo deja subir archivos de menos de 10 MB).
// Uso: node herramientas/para-subir.mjs videos/<nombre>
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const carpeta = process.argv[2];
if (!carpeta) { console.error('Uso: node herramientas/para-subir.mjs videos/<nombre>'); process.exit(1); }
const entrada = resolve(carpeta, 'out', 'video.mp4');
const salida = resolve(carpeta, 'out', 'subida.mp4');
if (!existsSync(entrada)) { console.error(`No encuentro ${entrada}. Primero hay que montar el vídeo (render).`); process.exit(1); }

const LIMITE = 9.5 * 1024 * 1024; // bytes
const AUDIO = 128_000; // bit/s

const mb = (b) => (b / 1024 / 1024).toFixed(1);
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', entrada]).toString());

if (statSync(entrada).size <= LIMITE) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, '-c', 'copy', '-movflags', '+faststart', salida]);
} else {
  // Bitrate de vídeo para que todo quepa, con un 4 % de margen por el contenedor.
  const video = Math.floor((LIMITE * 8 * 0.96) / dur - AUDIO);
  const log = join(tmpdir(), `para-subir-${process.pid}`);
  const comun = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', String(video), '-pix_fmt', 'yuv420p', '-passlogfile', log];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, ...comun, '-pass', '1', '-an', '-f', 'mp4', process.platform === 'win32' ? 'NUL' : '/dev/null'], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', entrada, ...comun, '-pass', '2', '-c:a', 'aac', '-b:a', String(AUDIO), '-movflags', '+faststart', salida], { stdio: 'inherit' });
  for (const ext of ['-0.log', '-0.log.mbtree']) rmSync(log + ext, { force: true });
}

const tam = statSync(salida).size;
if (tam > 10 * 1024 * 1024) { console.error(`FALLA: subida.mp4 pesa ${mb(tam)} MB (más de 10).`); process.exit(1); }
console.log(`Listo: ${salida} (${mb(tam)} MB, ${dur.toFixed(1)} s)`);
