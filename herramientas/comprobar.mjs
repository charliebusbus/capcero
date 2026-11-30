// Comprueba que está todo lo necesario y dice, en sencillo, qué falta.
// Uso: node herramientas/comprobar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, MOTOR, programa } from './comun.mjs';

const filas = [];
const pon = (que, ok, detalle) => filas.push({ que, ok, detalle });

const [maj, min] = process.versions.node.split('.').map(Number);
pon('Node.js 20.11 o más nuevo', maj > 20 || (maj === 20 && min >= 11), `tienes ${process.versions.node}`);
pon('ffmpeg (monta el vídeo)', !!programa('ffmpeg'), programa('ffmpeg') || 'no encontrado');
pon('eSpeak NG (voz en español)', !!programa('espeak-ng'), programa('espeak-ng') || 'no encontrado');

const chromes = process.platform === 'win32'
  ? [
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google/Chrome/Application/chrome.exe'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google/Chrome/Application/chrome.exe'),
      path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft/Edge/Application/msedge.exe'),
    ]
  : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const chrome = chromes.find((c) => fs.existsSync(c));
pon('Chrome o Edge (dibuja las escenas)', !!chrome, chrome || 'no encontrado');
pon('Motor instalado', fs.existsSync(path.join(MOTOR, 'node_modules')), fs.existsSync(path.join(MOTOR, 'node_modules')) ? 'sí' : 'falta: ejecuta el instalador');
pon('Tu estilo guardado', fs.existsSync(path.join(RAIZ, 'mi-marca', 'ESTILO.md')), fs.existsSync(path.join(RAIZ, 'mi-marca', 'ESTILO.md')) ? 'sí' : 'aún no (lo crea la primera conversación)');

for (const f of filas) console.log(`${f.ok ? 'OK   ' : 'FALTA'} ${f.que}: ${f.detalle}`);
const faltan = filas.filter((f) => !f.ok && !f.que.startsWith('Tu estilo'));
console.log(faltan.length ? `\nFaltan ${faltan.length} cosa(s).` : '\nTodo listo para hacer vídeos.');
process.exit(faltan.length ? 1 : 0);
