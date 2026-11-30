// RECETA: ranking en pirámide (niveles, top 5).
// Para qué: «los 5 niveles de…», «de peor a mejor», «en qué nivel estás tú». Una pirámide de franjas que se
// encienden de una en una; las que no han llegado se ven apagadas con su número, así el que mira sabe
// cuántas faltan y se queda a ver la de arriba. Que el que mira se busque en ella engancha.
//
// Uso (el nivel 1 es la base; el último, la punta):
//   ranking(s, { niveles: [
//     { texto: 'Lo copia', at: '#n1' },
//     { texto: 'Lo adapta', at: '#n2' },
//     { texto: 'Lo crea', at: '#n3' },
//   ] });
// Para acercarte a un nivel: s.planos([vista('#n3', s.cx, posNivel(3, 3).y, 1.6)]), con vista() de comun.js.
// Ojo: el texto de las franjas lo dibuja la receta, así que `check` no lo ve. Míralo en la hoja de `sheet`.
import { fuente, ajusta, rgba } from './comun.js';

const COLORES = ['blue', 'teal', 'green', 'yellow', 'orange', 'red', 'purple', 'pink'];
const BASE = 1240, ALTO = 700; // la base de la pirámide y su alto total

// Dónde cae el nivel n (1 = base) de una pirámide de `total` niveles: { y, w }.
export function posNivel(n, total, { base = BASE, alto = ALTO } = {}) {
  const h = alto / total, i = n - 1;
  return { y: base - i * h - h / 2, w: 980 - (i + 0.5) * (620 / total), h };
}

// o: { niveles: [{ texto, at, color }], base (1240), alto (700), sonido (true) }
export function ranking(s, o) {
  const { niveles, base = BASE, alto = ALTO, sonido = true } = o;
  const n = niveles.length, h = alto / n;
  const ancho = (i) => 980 - i * (620 / n); // ancho de la franja a la altura del borde i (0 = base)
  // El último nivel encendido brilla más; los anteriores se quedan encendidos pero más tranquilos.
  const encendido = niveles.map((nv) => s.p(nv.at, 0.35));
  let ultimo = -1;
  encendido.forEach((u, i) => { if (u > 0) ultimo = i; });
  s.draw({ at: -1, sfx: false }, (ctx) => {
    niveles.forEach((nv, i) => {
      const yb = base - i * h - 4, yt = base - (i + 1) * h + 4, wb = ancho(i), wt = ancho(i + 1), yc = (yb + yt) / 2;
      const col = nv.color || COLORES[i % COLORES.length], u = encendido[i];
      ctx.save();
      ctx.beginPath(); ctx.moveTo(s.cx - wb / 2, yb); ctx.lineTo(s.cx + wb / 2, yb); ctx.lineTo(s.cx + wt / 2, yt); ctx.lineTo(s.cx - wt / 2, yt); ctx.closePath();
      if (u > 0) { ctx.shadowColor = s.color(col); ctx.shadowBlur = i === ultimo ? 70 : 20; }
      ctx.fillStyle = u > 0 ? rgba(s, col, 0.25 + 0.75 * u) : 'rgba(128,128,128,0.18)';
      ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ctx.stroke();
      // número en un círculo; con el texto cuando el nivel está encendido
      const r = Math.min(46, h * 0.32);
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      if (u > 0.3) {
        ctx.globalAlpha = Math.min(1, (u - 0.3) / 0.5);
        const sz = ajusta(ctx, s, nv.texto, wt - r * 2 - 90, Math.min(64, h * 0.42), 'display', 800);
        const tw = ctx.measureText(nv.texto).width, x0 = s.cx - (tw + r * 2 + 24) / 2;
        ctx.fillStyle = '#16131c'; ctx.beginPath(); ctx.arc(x0 + r, yc, r, 0, Math.PI * 2); ctx.fill();
        ctx.font = fuente(s, 'display', r * 1.2, 800); ctx.fillStyle = s.color(col); ctx.fillText(String(i + 1), x0 + r, yc + 2);
        ctx.font = fuente(s, 'display', sz, 800); ctx.fillStyle = '#16131c'; ctx.textAlign = 'left';
        ctx.fillText(nv.texto, x0 + r * 2 + 24, yc + 2);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.arc(s.cx, yc, r, 0, Math.PI * 2); ctx.fill();
        ctx.font = fuente(s, 'display', r * 1.2, 800); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillText(String(i + 1), s.cx, yc + 2);
      }
      ctx.restore();
    });
  });
  if (sonido) niveles.forEach((nv, i) => s.sonido(i === n - 1 ? 'subida' : 'pop', nv.at, { gain: i === n - 1 ? 0.05 : 0.04 }));
}
