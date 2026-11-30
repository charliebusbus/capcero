// RECETA: pieza copiable.
// Para qué: la frase, el paso o la cifra que el que mira querrá guardar. En grande, en una tarjeta con brillo
// de su color, 2 s o más en pantalla, para que le haga captura. Se repite tal cual en el texto del post.
// En los vídeos analizados, lo que se lleva algo para aplicar se guarda muchas más veces que la curiosidad.
//
// Uso:
//   piezaCopiable(s, { texto: 'Antes de responder,\npregúntame 3 cosas', at: '#pieza' });
//   piezaCopiable(s, { texto: 'Ajustes > Privacidad > Historial', at: 2, etiqueta: 'LA RUTA', mono: true });
// El texto es un s.text del motor: `check` lo revisa (que quepa y no lo tapen los subtítulos).
import { rgba } from './comun.js';

// o: { texto, at, out, y (900), size (78), etiqueta ('GUÁRDATELO' | false), color ('accent'), mono (false),
//      sonido ('pop' | false) }
export function piezaCopiable(s, o) {
  const { texto, at = 0, out, y = 900, size = 78, etiqueta = 'GUÁRDATELO', color = 'accent', mono = false, sonido = 'pop' } = o;
  const caja = s.text(texto, {
    y, size, font: mono ? 'mono' : 'display', color: 'ink', maxWidth: 900, bg: 'surface', border: color, padding: 46,
    radius: 34, at, out, enter: at === 0 ? 'none' : 'pop',
  });
  // brillo de su color detrás de la tarjeta
  s.draw({ at, out, sfx: false }, (ctx) => {
    const k = s.p(at, 0.4) * (out === undefined ? 1 : 1 - s.p(out, 0.3));
    const g = ctx.createRadialGradient(s.cx, y, 50, s.cx, y, 620);
    g.addColorStop(0, rgba(s, color, 0.28 * k)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(s.cx - 700, y - 700, 1400, 1400); ctx.restore();
  });
  if (etiqueta) s.text(etiqueta, { y: (caja?.top ?? y - 150) - 50, size: 46, font: 'display', color, at, out, enter: at === 0 ? 'none' : 'rise' });
  if (sonido) s.sonido(sonido, at, { gain: 0.05 });
}
