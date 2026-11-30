// RECETA: chat en el móvil.
// Para qué: cuando el tema pasa en una conversación (WhatsApp, un cliente, una IA). Un móvil grande con
// burbujas que van llegando, con «escribiendo…» antes de cada respuesta. Lo reconoce cualquiera al instante.
// Es la «presencia humana» cuando no hay cara: alguien escribe.
//
// Uso:
//   chatMovil(s, {
//     contacto: 'Cliente',
//     mensajes: [
//       { texto: '¿Cuánto me cobras por la web?', de: 'otro', at: '#pregunta' },
//       { texto: 'Depende, ¿qué necesitas?', de: 'yo', at: '#respuesta' },
//     ],
//   });
// Con cámara: un plano con zoom 1,4-1,8 sobre la última burbuja enseña el detalle (vista() de comun.js).
// Ojo: el texto de las burbujas lo dibuja la receta, así que `check` no lo ve. Míralo en la hoja de `sheet`.
import { rr, fuente, lineas, entra, sale, esClaro } from './comun.js';

// o: { x (s.cx), y (860: centro del móvil), escala (0,8), contacto, mensajes: [{ texto, de: 'yo'|'otro', at }],
//      at (0), out, colorYo ('accent'), sonido (true), escribiendo (true) }
export function chatMovil(s, o) {
  const { x = s.cx, y = 860, escala = 0.8, contacto = 'Chat', mensajes = [], at = 0, out, colorYo = 'accent',
    sonido = true, escribiendo = true } = o;
  const PW = 600, PH = 960; // el móvil, sin escalar (con escala 0,8 cabe en la zona segura)
  s.draw({ at, out, sfx: false }, (ctx) => {
    const k = at === 0 ? 1 : entra(s, at, 0.35);
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = sale(s, out); ctx.translate(x, y); ctx.scale(escala * k, escala * k);
    // cuerpo y sombra
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, PH / 2 + 34, PW * 0.55, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b2228'; rr(ctx, -PW / 2, -PH / 2, PW, PH, 76); ctx.fill();
    ctx.strokeStyle = '#3a4650'; ctx.lineWidth = 6; ctx.stroke();
    // pantalla
    const sx = -PW / 2 + 24, sy = -PH / 2 + 24, sw = PW - 48, sh = PH - 48;
    ctx.save(); rr(ctx, sx, sy, sw, sh, 56); ctx.clip();
    ctx.fillStyle = esClaro(s) ? '#eef0f3' : '#111418'; ctx.fillRect(sx, sy, sw, sh);
    // cabecera con el contacto
    ctx.fillStyle = esClaro(s) ? '#ffffff' : '#1c2127'; ctx.fillRect(sx, sy, sw, 150);
    ctx.fillStyle = '#8a96a3'; ctx.beginPath(); ctx.arc(sx + 70, sy + 95, 34, 0, Math.PI * 2); ctx.fill();
    ctx.font = fuente(s, 'body', 42, 700); ctx.fillStyle = s.color('ink'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(contacto, sx + 122, sy + 95);
    // burbujas: se apilan desde arriba; cuando no caben, suben (como en un chat de verdad)
    ctx.font = fuente(s, 'body', 44, 500); // en el móvil se lee a unos 35 px: el mínimo
    const maxW = sw - 110, lh = 56;
    const visibles = mensajes.filter((m) => s.t >= s.time(m.at) - (m.de === 'otro' && escribiendo ? 0.7 : 0));
    const altos = visibles.map((m) => lineas(ctx, m.texto, maxW).length * lh + 36);
    const total = altos.reduce((a, b) => a + b + 22, 0);
    let cy = sy + 180 - Math.max(0, total - (sh - 220));
    visibles.forEach((m, i) => {
      const yo = m.de === 'yo', ls = lineas(ctx, m.texto, maxW), h = altos[i];
      const tm = s.time(m.at), llega = s.t >= tm;
      const bw = llega ? Math.max(...ls.map((l) => ctx.measureText(l).width)) + 44 : 120;
      const bx = yo ? sx + sw - 28 - bw : sx + 28;
      const kb = llega ? entra(s, tm, 0.25) : 1;
      ctx.save(); ctx.translate(bx + (yo ? bw : 0), cy); ctx.scale(kb, kb); ctx.translate(-(bx + (yo ? bw : 0)), -cy);
      ctx.fillStyle = yo ? s.color(colorYo) : (esClaro(s) ? '#ffffff' : '#262d35');
      rr(ctx, bx, cy, bw, llega ? h : 76, 30); ctx.fill();
      if (llega) {
        ctx.fillStyle = yo ? '#111111' : s.color('ink');
        ls.forEach((l, j) => ctx.fillText(l, bx + 22, cy + 18 + lh / 2 + j * lh));
      } else {
        // «escribiendo…»: tres puntos que laten
        for (let j = 0; j < 3; j++) {
          ctx.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(s.t * 9 - j * 0.9));
          ctx.fillStyle = '#9aa5b1'; ctx.beginPath(); ctx.arc(bx + 34 + j * 26, cy + 35, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      cy += (llega ? h : 76) + 22;
    });
    ctx.restore(); // fin de la pantalla
    ctx.fillStyle = '#000'; rr(ctx, -64, -PH / 2 + 40, 128, 34, 17); ctx.fill(); // la isla de la cámara
    ctx.restore();
  });
  if (sonido) for (const m of mensajes) s.sonido(m.de === 'yo' ? 'enviar' : 'notificacion', m.at, { gain: 0.04 });
}
