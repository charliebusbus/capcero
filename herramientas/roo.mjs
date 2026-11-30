// Ejecuta el motor de vídeo con los programas de este ordenador ya localizados.
// Uso: node herramientas/roo.mjs <orden> [videos/<nombre>] [opciones]
// Órdenes que se usan: doctor --fetch, voice, check, sheet, still, render, verify, icons <palabra>, voices --language es
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { MOTOR, entornoMotor } from './comun.mjs';

if (!fs.existsSync(path.join(MOTOR, 'node_modules'))) {
  console.error('El motor aún no está instalado. Ejecuta primero el instalador (instalar.ps1 en Windows, instalar.sh en Mac).');
  process.exit(1);
}
const p = spawn(process.execPath, [path.join(MOTOR, 'bin', 'explainroo.js'), ...process.argv.slice(2)], { stdio: 'inherit', env: entornoMotor() });
p.on('exit', (c) => process.exit(c ?? 1));
