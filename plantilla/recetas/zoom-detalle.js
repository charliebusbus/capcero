// RECETA: zoom al detalle con foco.
// Para qué: cuando lo importante es una parte pequeña (un número de la factura, una palabra del chat, un
// botón). La cámara se acerca, todo lo demás se oscurece y un aro late sobre el detalle con un clic. En los
// reels analizados, «oscurecer el resto e iluminar lo importante» es lo que más se repite para destacar.
//
// Uso (dentro de una escena que ya dibuja algo en x 540, y 1000; general() y vista() son de comun.js):
//   const cam = s.planos([general(0), ...zoomDetalle(s, { x: 540, y: 1000, r: 120, at: '#ojo', out: '#suelta' })]);
//   ...dibuja la escena...
//   foco(s, { x: 540, y: 1000, r: 120, at: '#ojo', out: '#suelta' });   // AL FINAL, para que quede encima
//
// zoomDetalle devuelve los planos (acercar en `at`, volver en `out`) para meterlos en s.planos; foco dibuja
// la sombra y el aro. Se usan juntos o por separado.
import { vista, general as plano } from './comun.js';

// Planos para s.planos: acercar al detalle en `at` y, si hay `out`, volver al plano general.
// o: { x, y, at, out, zoom (1,8), general: el plano al que vuelve (por defecto, el de partida sin zoom) }
export function zoomDetalle(s, o) {
  const { x, y, at, out, zoom = 1.8, general } = o;
  const lista = [vista(at, x, y, zoom)];
  if (out !== undefined) lista.push(general ? { ...general, at: out } : plano(out)); // plano(): el de partida
  return lista;
}

// o: { x, y, r (radio del hueco), at, out, color ('accent'), oscuridad (0,72), sonido ('clic' | false) }
export function foco(s, o) {
  const { x, y, r = 120, at, out, color = 'accent', oscuridad = 0.72, sonido = 'clic' } = o;
  s.draw({ at, out, sfx: false }, (ctx) => {
    const k = s.p(at, 0.35) * (out === undefined ? 1 : 1 - s.p(out, 0.3));
    if (k <= 0) return;
    // sombra con un agujero redondo (regla par-impar): el detalle queda en su luz
    ctx.save();
    ctx.fillStyle = `rgba(4,4,8,${oscuridad * k})`;
    ctx.beginPath(); ctx.rect(x - 3000, y - 4000, 6000, 8000); ctx.arc(x, y, r * (1.6 - 0.6 * k), 0, Math.PI * 2, true); ctx.fill('evenodd');
    // aro que late
    const late = 1 + 0.06 * Math.sin(s.since(at) * 6);
    ctx.strokeStyle = s.color(color); ctx.lineWidth = 8; ctx.shadowColor = s.color(color); ctx.shadowBlur = 30;
    ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(x, y, r * late, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });
  if (sonido) s.sonido(sonido, at, { gain: 0.05 });
}
