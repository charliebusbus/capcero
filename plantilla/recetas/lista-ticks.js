// RECETA: lista con ticks.
// Para qué: pasos o comprobaciones («3 cosas antes de publicar»). Cada punto llega como tarjeta pendiente
// (borde a trazos) y se marca en verde con su tick cuando se dice. Máximo 3-4 puntos: en los reels
// analizados, las listas largas dentro del vídeo hunden la retención; el resto va al texto del post.
//
// Uso:
//   listaTicks(s, { puntos: [
//     { texto: 'Gancho en el segundo 0', at: '#uno' },
//     { texto: 'Un cambio cada 2 s', at: '#dos', ok: '#dos2' },  // ok: cuándo sale el tick (si no, 0,5 s después)
//   ] });
// Los textos son s.text del motor: `check` los revisa.
import { rr, entra, visto, conEscala } from './comun.js';

// o: { puntos: [{ texto, at, ok, out }], y (640: el primero), separacion (200), ancho (900), sonido (true) }
export function listaTicks(s, o) {
  const { puntos, y = 640, separacion = 200, ancho = 900, sonido = true } = o;
  const W = ancho, H = 170, x = s.cx;
  puntos.forEach((pt, i) => {
    const py = y + i * separacion;
    // Nunca después del final de la escena: con una voz rápida (ElevenLabs) el último tick se salía y
    // `check` daba ERROR (prueba del 30-11-2026).
    const tOk = Math.min(pt.ok !== undefined ? s.time(pt.ok) : s.time(pt.at) + 0.5, s.dur - 0.15);
    s.draw({ at: pt.at, out: pt.out, sfx: false }, (ctx) => {
      const k = entra(s, pt.at), ok = s.p(tOk, 0.3, 'outBack');
      ctx.save(); ctx.translate(x, py); ctx.scale(k, k);
      ctx.fillStyle = s.color('surface'); rr(ctx, -W / 2, -H / 2, W, H, 30); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = ok > 0 ? s.color('green') : s.color('muted');
      if (ok <= 0) ctx.setLineDash([16, 12]);
      rr(ctx, -W / 2, -H / 2, W, H, 30); ctx.stroke(); ctx.setLineDash([]);
      conEscala(ctx, Math.min(1.15, ok), W / 2 - 80, 0, () => {
        ctx.fillStyle = s.color('green'); ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
        visto(ctx, 0, 2, 50, '#ffffff');
      });
      ctx.restore();
    });
    s.text(pt.texto, { x: x - W / 2 + 50, y: py, size: 54, align: 'left', maxWidth: W - 200, font: 'body', color: 'ink', at: pt.at, out: pt.out, enter: 'rise' });
    if (sonido) s.sonido('acierto', tOk, { gain: 0.04 });
  });
}
