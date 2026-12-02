// Ejecuta el motor de vídeo con los programas de este ordenador ya localizados.
// Uso: node herramientas/roo.mjs <orden> [videos/<nombre>] [opciones]
// Órdenes que se usan: doctor --fetch, voice, check, sheet, still, render, verify, icons <palabra>, voices --language es
// Después de `voice`, si video.json pide "_voz": { "calida": true }, pasa la voz por voz-calida.mjs.
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { MOTOR, RAIZ, entornoMotor } from './comun.mjs';
import { vozCalida } from './voz-calida.mjs';

if (!fs.existsSync(path.join(MOTOR, 'node_modules'))) {
  console.error('El motor aún no está instalado. Ejecuta primero el instalador (instalar.ps1 en Windows, instalar.sh en Mac).');
  process.exit(1);
}
const args = process.argv.slice(2);
const p = spawn(process.execPath, [path.join(MOTOR, 'bin', 'explainroo.js'), ...args], { stdio: 'inherit', env: entornoMotor() });
p.on('exit', (c) => {
  if (c === 0 && args[0] === 'voice' && args[1]) {
    try {
      const cfg = JSON.parse(fs.readFileSync(path.join(path.resolve(RAIZ, args[1]), 'video.json'), 'utf8'));
      if (cfg._voz?.calida) process.exit(vozCalida(args[1]));
    } catch (e) { console.error(`Voz cálida: ${e.message}`); process.exit(1); }
  }
  process.exit(c ?? 1);
});
