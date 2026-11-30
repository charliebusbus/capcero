// Lo que comparten las herramientas: dónde está cada programa en este ordenador.
// Busca ffmpeg, ffprobe y espeak-ng en el PATH y en los sitios donde los dejan los instaladores
// de Windows (winget) y de Mac (Homebrew), para que funcione aunque la ventana no se haya reiniciado.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MOTOR = path.join(RAIZ, 'motor', 'explainroo');
const WIN = process.platform === 'win32';

function enPath(nombre) {
  try {
    const out = execFileSync(WIN ? 'where' : 'which', [nombre], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().split(/\r?\n/).find(Boolean);
    return out && fs.existsSync(out.trim()) ? out.trim() : null;
  } catch { return null; }
}

function buscaEn(carpeta, archivo, hondo = 4) {
  if (!carpeta || !fs.existsSync(carpeta) || hondo < 0) return null;
  let entradas = [];
  try { entradas = fs.readdirSync(carpeta, { withFileTypes: true }); } catch { return null; }
  for (const e of entradas) if (e.isFile() && e.name.toLowerCase() === archivo.toLowerCase()) return path.join(carpeta, e.name);
  for (const e of entradas) if (e.isDirectory()) { const r = buscaEn(path.join(carpeta, e.name), archivo, hondo - 1); if (r) return r; }
  return null;
}

export function programa(nombre) {
  const exe = WIN ? `${nombre}.exe` : nombre;
  const env = { ffmpeg: 'EXPLAINROO_FFMPEG', 'espeak-ng': 'EXPLAINROO_ESPEAK' }[nombre];
  if (env && process.env[env] && fs.existsSync(process.env[env])) return process.env[env];
  const p = enPath(nombre);
  if (p) return p;
  const sitios = WIN
    ? [
        path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links'),
        path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages'),
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'eSpeak NG'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'eSpeak NG'),
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'ffmpeg'),
        path.join(RAIZ, 'herramientas', 'bin'),
      ]
    : ['/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', path.join(RAIZ, 'herramientas', 'bin')];
  for (const s of sitios) {
    const r = buscaEn(s, exe, s.endsWith('Packages') ? 5 : 2);
    if (r) return r;
  }
  return null;
}

export function ffprobe() {
  const ff = programa('ffmpeg');
  if (ff) {
    const junto = path.join(path.dirname(ff), WIN ? 'ffprobe.exe' : 'ffprobe');
    if (fs.existsSync(junto)) return junto;
  }
  return programa('ffprobe');
}

// Variables que necesita el motor. La caché (voz y Whisper, unos 400 MB) va en la carpeta del usuario.
export function entornoMotor() {
  const env = { ...process.env, DO_NOT_TRACK: '1' };
  const ff = programa('ffmpeg');
  const es = programa('espeak-ng');
  if (ff) {
    env.EXPLAINROO_FFMPEG = ff;
    // El motor llama a «ffprobe» por su nombre (voz grabada o de ElevenLabs): su carpeta va delante en el
    // PATH, por si ffmpeg se acaba de instalar y esta ventana aún no lo ve (pasó en la prueba del 30-11-2026).
    const clave = Object.keys(env).find((k) => k.toLowerCase() === 'path') || 'PATH';
    env[clave] = path.dirname(ff) + path.delimiter + (env[clave] || '');
  }
  if (es) {
    env.EXPLAINROO_ESPEAK = es;
    const datos = path.join(path.dirname(es), 'espeak-ng-data');
    if (WIN && fs.existsSync(datos)) env.ESPEAK_DATA_PATH = path.dirname(es);
  }
  if (!env.EXPLAINROO_CACHE) env.EXPLAINROO_CACHE = path.join(os.homedir(), '.cache', 'explainroo');
  return env;
}
