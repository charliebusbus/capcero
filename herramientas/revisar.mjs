// Control de calidad de un vídeo ANTES de publicarlo. Mide el vídeo final y da OK / AVISO / FALLA por punto.
// Con una sola FALLA no se publica: se arregla y se vuelve a pasar.
// Los umbrales salen de medir reels que funcionan (voz casi sola, un cambio grande de imagen cada 1-2 s,
// la voz desde el primer instante, volumen de redes sociales).
// Uso: node herramientas/revisar.mjs videos/<nombre>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { programa, ffprobe } from './comun.mjs';

const proyecto = path.resolve(process.argv[2] || '');
const video = path.join(proyecto, 'out', 'video.mp4');
if (!fs.existsSync(video)) { console.error(`No hay ${video}: primero hay que hacer el render.`); process.exit(2); }
const FF = programa('ffmpeg');
const FP = ffprobe();
if (!FF || !FP) { console.error('Falta ffmpeg. Ejecuta node herramientas/comprobar.mjs'); process.exit(2); }
const config = JSON.parse(fs.readFileSync(path.join(proyecto, 'video.json'), 'utf8'));
const vertical = !['youtube', '16:9', 'wide'].includes(String(config.size || 'reels'));

const filas = [];
const apunta = (punto, estado, valor, objetivo) => filas.push({ punto, estado, valor, objetivo });
const nivel = (v, ok, aviso, mayor = true) => (mayor ? (v >= ok ? 'OK' : v >= aviso ? 'AVISO' : 'FALLA') : (v <= ok ? 'OK' : v <= aviso ? 'AVISO' : 'FALLA'));
const corre = (bin, args) => spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const coma = (n, d = 1) => n.toFixed(d).replace('.', ',');

// ---- técnico ----
const st = JSON.parse(corre(FP, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,pix_fmt,color_range', '-show_entries', 'format=duration', '-of', 'json', video]).stdout);
const v = st.streams[0];
const dur = Number(st.format.duration);
const [a, b] = v.r_frame_rate.split('/').map(Number);
const fps = a / (b || 1);
const formato = vertical ? [1080, 1920] : [1920, 1080];
apunta('Formato', v.width === formato[0] && v.height === formato[1] ? 'OK' : 'FALLA', `${v.width}×${v.height}`, formato.join('×'));
apunta('Fluidez', nivel(fps, 59, 29), `${Math.round(fps)} fps`, '60 fps');
apunta('Color', v.pix_fmt === 'yuv420p' ? 'OK' : 'FALLA', `${v.pix_fmt} / ${v.color_range}`, 'yuv420p');
const cabeza = Buffer.alloc(4096);
const fd = fs.openSync(video, 'r'); fs.readSync(fd, cabeza, 0, 4096, 0); fs.closeSync(fd);
apunta('Arranca rápido en el móvil', cabeza.includes('moov') ? 'OK' : 'FALLA', cabeza.includes('moov') ? 'sí' : 'no', 'índice (moov) al principio');
if (vertical) apunta('Duración', dur >= 25 && dur <= 90 ? 'OK' : 'AVISO', `${coma(dur)} s`, '25-90 s (lo ideal, 45-60)');

const r = corre(FF, ['-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
const lufs = Number([...r.matchAll(/I:\s*(-?[\d.]+) LUFS/g)].pop()?.[1]);
const pico = Number([...r.matchAll(/Peak:\s*(-?[\d.]+) dBFS/g)].pop()?.[1]);
apunta('Volumen', Math.abs(lufs + 14) <= 1.5 && pico <= -0.9 ? 'OK' : 'FALLA', `${coma(lufs)} LUFS, pico ${coma(pico)}`, '-14 ±1,5 LUFS, pico ≤ -1');

// ---- voz: con los tiempos de palabra que guarda el motor (build/timeline.json) ----
const tl = path.join(proyecto, 'build', 'timeline.json');
if (fs.existsSync(tl)) {
  const t = JSON.parse(fs.readFileSync(tl, 'utf8'));
  const palabras = t.scenes.flatMap((s) => (s.words || []).map((w) => ({ s: s.start + w.start, e: s.start + w.end })));
  if (palabras.length > 3) {
    const habla = palabras.at(-1).e - palabras[0].s;
    const pps = palabras.length / habla;
    const pausas = palabras.slice(1).map((w, i) => w.s - palabras[i].e).filter((p) => p > 0.25);
    const media = pausas.length ? pausas.reduce((x, y) => x + y, 0) / pausas.length : 0;
    // Un respiro de 0,2 s antes de la primera palabra: sin él, en el móvil se come el arranque.
    const p0 = palabras[0].s;
    apunta('Gancho: primera palabra', p0 >= 0.12 && p0 <= 0.35 ? 'OK' : p0 <= 0.6 ? 'AVISO' : 'FALLA', `${coma(p0, 2)} s`, '0,15-0,35 s ({lead=0.2} en el gancho)');
    apunta('Velocidad de la voz', pps >= 2.7 && pps <= 3.8 ? 'OK' : pps >= 2.4 && pps <= 4.1 ? 'AVISO' : 'FALLA', `${coma(pps, 2)} palabras/s`, '2,7-3,8');
    apunta('Pausas entre frases', nivel(media, 0.45, 0.6, false), `${coma(media, 2)} s`, '≤ 0,45 s');
  }
} else apunta('Tiempos de la voz', 'AVISO', 'sin build/timeline.json', 'renderizar con el motor');

// Silencios de verdad en el vídeo final (lo que oye la gente, no lo que dice el guion).
// Un vídeo con ritmo tiene un 12-13 % de silencio y casi ningún hueco de más de 0,4 s.
const sd = corre(FF, ['-hide_banner', '-i', video, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-']).stderr;
const huecos = [...sd.matchAll(/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((x) => ({ s: Math.max(0, Number(x[1])), e: Number(x[2]) }));
const finVoz = dur - 1.2; // el silencio del final no cuenta
const dentro = huecos.filter((h) => h.s > 0.05 && h.e < finVoz);
const callado = dentro.reduce((t, h) => t + (h.e - h.s), 0);
const pct = (callado / dur) * 100;
const largos = dentro.filter((h) => h.e - h.s > 0.4);
const peor = dentro.reduce((m, h) => (h.e - h.s > m.e - m.s ? h : m), { s: 0, e: 0 });
apunta('Silencio total', nivel(pct, 15, 20, false), `${coma(pct)} %`, '≤ 15 % (lo bueno, 12-13 %)');
apunta('Huecos de más de 0,4 s', largos.length <= 3 ? 'OK' : 'AVISO', `${largos.length}`, '≤ 3');
apunta('Pausa más larga', nivel(peor.e - peor.s, 0.5, 0.8, false), `${coma(peor.e - peor.s, 2)} s (en ${coma(peor.s)} s)`, '≤ 0,5 s');

// Esperas que pone el guion: un {hold} largo es silencio puro. Lo que pida un cartel, que lo diga la voz.
const guion = fs.existsSync(path.join(proyecto, 'script.md')) ? fs.readFileSync(path.join(proyecto, 'script.md'), 'utf8') : '';
const holds = [...guion.matchAll(/^##\s+(\S+)[^\n]*\{[^}]*hold=([\d.]+)/gm)].filter((x) => Number(x[2]) > 0.3).map((x) => `${x[1]} (${x[2]})`);
apunta('Esperas del guion ({hold})', holds.length ? 'AVISO' : 'OK', holds.length ? holds.slice(0, 3).join(', ') : 'ninguna > 0,3', 'hold ≤ 0,3 s');

// ---- imagen: cambios grandes (cortes, barridos, cambios de plano) ----
const rv = corre(FF, ['-v', 'error', '-i', video, '-an', '-vf', "fps=30,scale=270:480,select='gte(scene,0)',metadata=print:file=-", '-f', 'null', '-']).stdout;
const ts = [...rv.matchAll(/pts_time:([\d.]+)/g)].map((x) => Number(x[1]));
const sc = [...rv.matchAll(/scene_score=([\d.]+)/g)].map((x) => Number(x[1]));
const n = Math.min(ts.length, sc.length);
const cambios = [];
for (let i = 1; i < n - 1; i++) {
  if (sc[i] >= 0.015 && sc[i] >= sc[i - 1] && sc[i] >= sc[i + 1] && (!cambios.length || ts[i] - cambios.at(-1) >= 0.3)) cambios.push(ts[i]);
}
const fin = Math.max(0, dur - 2.5); // el cierre puede quedarse quieto
const puntos = [0, ...cambios.filter((c) => c < fin), fin];
let hueco = 0, desde = 0;
for (let i = 1; i < puntos.length; i++) if (puntos[i] - puntos[i - 1] > hueco) { hueco = puntos[i] - puntos[i - 1]; desde = puntos[i - 1]; }
apunta('Cambios grandes de imagen', nivel(cambios.length / dur, 0.5, 0.3), `${coma(cambios.length / dur, 2)}/s`, '≥ 0,5 por segundo');
apunta('Lo más largo sin cambio grande', nivel(hueco, 4, 6, false), `${coma(hueco)} s (desde ${coma(desde)} s)`, '≤ 4 s');

// ---- sonido: pocos efectos ----
const sj = path.join(proyecto, 'build', 'sonidos.json');
const sonidos = fs.existsSync(sj) ? JSON.parse(fs.readFileSync(sj, 'utf8')) : [];
const cada10 = (sonidos.length / dur) * 10;
apunta('Efectos de sonido, pocos', cada10 <= 4 ? 'OK' : cada10 <= 7 ? 'AVISO' : 'FALLA', `${sonidos.length} (${coma(cada10)} cada 10 s)`, '≤ 4 cada 10 s');
const fuertes = sonidos.filter((s) => (s.gain ?? 1) > 0.12).length;
apunta('Efectos por debajo de la voz', fuertes ? 'AVISO' : 'OK', `${fuertes} con gain > 0,12`, 'gain 0,03-0,08');
apunta('Sin música de fondo', config.music === false ? 'OK' : 'AVISO', String(config.music), '"music": false');

// ---- estilo ----
if (vertical) {
  const sub = config._subtitulos || {};
  apunta('Subtítulos arriba con palabras clave', sub.estilo === 'arriba' && (sub.claves || []).length ? 'OK' : 'FALLA', sub.estilo ? `${sub.estilo}, ${(sub.claves || []).length} claves` : 'no', '_subtitulos.estilo = arriba + claves');
}
apunta('Sin barrido entre escenas', config._sonido?.transiciones === false ? 'OK' : 'AVISO', String(config._sonido?.transiciones ?? 'sí'), '_sonido.transiciones = false');

const fallas = filas.filter((f) => f.estado === 'FALLA');
const avisos = filas.filter((f) => f.estado === 'AVISO');
const ancho = Math.max(...filas.map((f) => f.punto.length));
for (const f of filas) console.log(`${f.estado.padEnd(6)} ${f.punto.padEnd(ancho)}  ${String(f.valor).padStart(24)}   objetivo: ${f.objetivo}`);
console.log(`\n${fallas.length ? 'NO SE PUBLICA' : 'LISTO PARA PUBLICAR'}: ${fallas.length} falla(s), ${avisos.length} aviso(s)`);
fs.writeFileSync(path.join(proyecto, 'build', 'revision.json'), JSON.stringify(filas, null, 1));
process.exit(fallas.length ? 1 : 0);
