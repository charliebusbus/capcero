// RECETA: antes y después (así no / así sí).
// Para qué: enseñar lo que hace el que mira contra lo que funciona (el peldaño 4 de GANCHOS.md). Dos tarjetas
// una encima de otra (en vertical no caben dos columnas legibles): arriba la mala, en rojo y con cruz; abajo
// la buena, en verde y con tick. Cuando llega la buena, la mala se apaga: el ojo va solo a la buena.
//
// Uso:
//   antesDespues(s, {
//     mal:  { etiqueta: 'ASÍ NO', texto: 'Escríbeme un post sobre ventas', at: '#mal' },
//     bien: { etiqueta: 'ASÍ SÍ', texto: 'Post de 5 líneas para dueños de taller que no venden en enero', at: '#bien' },
//   });
// Los textos son s.text del motor: `check` los revisa. Que quepan en 2 líneas (unas 40 letras).
import { rr, rgba, fuente, entra, sale, equis, visto, esClaro } from './comun.js';

function tarjeta(s, { etiqueta, texto, at, out }, { y, h, color, bueno, apagar }) {
  const W = 920, x = s.cx;
  s.draw({ at, out, sfx: false }, (ctx) => {
    const k = entra(s, at), a = sale(s, out) * (1 - 0.6 * apagar);
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = rgba(s, color, 0.6); ctx.shadowBlur = bueno ? 50 : 20;
    ctx.fillStyle = s.color('surface'); rr(ctx, -W / 2, -h / 2, W, h, 34); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 6; ctx.strokeStyle = s.color(color); ctx.stroke();
    // etiqueta en píldora, pegada al borde de arriba
    ctx.font = fuente(s, 'display', 40, 800);
    const ew = ctx.measureText(etiqueta).width + 48;
    ctx.fillStyle = s.color(color); rr(ctx, -W / 2 + 40, -h / 2 - 30, ew, 60, 30); ctx.fill();
    ctx.fillStyle = esClaro(s) ? '#ffffff' : '#111111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(etiqueta, -W / 2 + 40 + ew / 2, -h / 2 + 2);
    // cruz o tick a la derecha, que se dibuja al entrar
    const p = s.p(s.time(at) + 0.15, 0.4);
    if (bueno) visto(ctx, W / 2 - 80, 0, 90, s.color(color), p); else equis(ctx, W / 2 - 80, 0, 34, s.color(color), p);
    ctx.restore();
  });
  s.text(texto, {
    x: x - 70, y, size: 52, maxWidth: W - 230, font: 'body', color: 'ink', at, out, enter: 'rise',
    opacity: 1 - 0.6 * apagar,
  });
}

// o: { mal: { etiqueta, texto, at, out }, bien: { … }, y (900: centro del par), alto (240), sonido (true) }
export function antesDespues(s, o) {
  const { mal, bien, y = 900, alto = 240, sonido = true } = o;
  const atBien = s.time(bien.at);
  const apagar = s.p(atBien, 0.4);
  tarjeta(s, { etiqueta: 'ASÍ NO', ...mal }, { y: y - alto / 2 - 50, h: alto, color: 'red', bueno: false, apagar });
  tarjeta(s, { etiqueta: 'ASÍ SÍ', ...bien }, { y: y + alto / 2 + 50, h: alto, color: 'green', bueno: true, apagar: 0 });
  if (sonido) {
    s.sonido('error', s.time(mal.at) + 0.15, { gain: 0.05 });
    s.sonido('acierto', atBien + 0.15, { gain: 0.05 });
  }
}
