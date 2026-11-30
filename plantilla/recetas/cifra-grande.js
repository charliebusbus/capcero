// RECETA: cifra grande que cuenta.
// Para qué: cuando el dato es un número. Enorme, en el centro, contando hasta su valor, con una línea que dice
// qué es y, si se puede, comparado con algo que se conoce («como 3 campos de fútbol»). En los reels
// analizados, las cifras sueltas se olvidan; comparadas con algo de casa, se entienden.
//
// Uso:
//   cifraGrande(s, { valor: 87000, at: '#cifra', sufijo: ' €', texto: 'al año', compara: 'lo que cuesta un piso' });
//   Gancho con la cifra ya puesta en el primer fotograma: { at: 0, desde: 87000 } (sin contar).
//
// El número es un s.number del motor, así que `check` lo revisa (que no se salga ni lo tapen los subtítulos).
import { destello } from './fondo-pelicula.js';

// o: { valor, desde (0), at, out, dur (1,4 s contando), prefijo, sufijo, decimales, y (820), size (230),
//      color ('accent'), texto (qué es la cifra), compara (con qué se compara), sonido ('pitido-marcador' | false) }
export function cifraGrande(s, o) {
  const { valor, desde = 0, at = 0, out, dur = 1.4, prefijo = '', sufijo = '', decimales = 0, y = 820, size = 230,
    color = 'accent', texto, compara, sonido = 'pitido-marcador' } = o;
  const quieto = desde === valor;
  // Que la cifra final quepa en una línea: si es larga, la letra baja sola.
  const largo = (prefijo + valor.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + sufijo).length;
  const tam = Math.min(size, Math.floor(940 / (largo * 0.62)));
  if (!quieto) destello(s, at, color, { y });
  s.number(valor, {
    from: desde, at, out, dur, prefix: prefijo, suffix: sufijo, decimals: decimales, separator: '.',
    y, size: tam, maxWidth: 1000, font: 'display', color, sfx: false, enter: at === 0 ? 'none' : 'pop',
  });
  if (texto) s.text(texto, { y: y + tam * 0.98, size: Math.max(44, Math.round(tam * 0.3)), font: 'body', color: 'muted', at, out, enter: at === 0 ? 'none' : 'rise' });
  // La comparación llega cuando ya ha terminado de contar.
  if (compara) s.text(`= ${compara}`, { y: y + tam * 0.98 + 120, size: Math.max(42, Math.round(tam * 0.27)), font: 'display', color: 'ink', at: s.time(at) + dur, out, bg: 'surface', padding: 24 });
  if (sonido && !quieto) s.sonido(sonido, s.time(at) + dur, { gain: 0.05 });
}
