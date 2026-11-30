// Una función por escena de script.md. Cada función dibuja UN fotograma: todo depende de s.t (segundos
// desde que empieza la escena). Cada elemento lleva `at` (segundos, una palabra dicha o "#marcador") y, si
// tiene que irse, `out`. La lista completa está en motor/explainroo/AGENTS.md, sección «Scene API».
// Lo que añade este sistema al motor:
//   s.planos([{ at, x, y, zoom }])  cámara con cortes rápidos (un cambio grande cada 1-2 s). Va lo primero.
//   s.sonido('nombre', momento, { gain })  efecto de sonidos/ (biblioteca.json), gain 0,03-0,08.
//   "_subtitulos": { "estilo": "arriba", "claves": [...] } en video.json: subtítulos arriba, claves en color.
//   recetas/  escenas ya hechas (cifra grande, chat en el móvil, lista con ticks...): ver recetas/INDICE.md.
// Estilo de esta plantilla: UN gráfico grande por idea y un salto de cámara o un cambio de gráfico cada
// 1-1,5 s (revisar.mjs pide 0,5 cambios grandes por segundo como mínimo).
// Dónde se ve: entre y 480 (debajo de los subtítulos) y y 1248 (encima de los botones de la app). Sin zoom,
// lo que dibujas en (x, y) sale ahí. Con cámara, vista(at, x, y, zoom) pone el punto (x, y) en el centro de
// esa franja y general(at) vuelve al plano sin zoom. Con zoom, check no ve lo que suba a los subtítulos:
// míralo en la hoja de sheet.
import { vista, general } from './recetas/comun.js';
import { fondoPelicula, destello } from './recetas/fondo-pelicula.js';
import { listaTicks } from './recetas/lista-ticks.js';
import { chatMovil } from './recetas/chat-movil.js';

export default {
  gancho(s) {
    // El primer fotograma ya va lleno: la claqueta está desde el instante 0 y en primer plano.
    const cam = s.planos([
      vista(0, s.cx, 860, 1.5),
      general('#persona'),
      vista('#montado', s.cx, 900, 1.3),
      general('#ia'),
      vista('#en', s.cx, 860, 1.2),
      general('#ordenador'),
    ]);
    fondoPelicula(s, { cam });
    // La claqueta sale cuando llega el portátil, que ocupa su sitio.
    s.icon('clapperboard', { id: 'claqueta', x: s.cx, y: 800, size: 400, color: 'ink', at: 0, out: '#ordenador', enter: 'none', sfx: false });
    s.annotate('claqueta', { type: 'cross', color: 'red', at: '#persona', out: '#ordenador', width: 16 });
    s.sonido('error', '#persona', { gain: 0.06 });
    s.text('Hecho con *IA*', { y: 1130, size: 96, font: 'display', at: '#ia', out: '#ordenador' });
    destello(s, '#ordenador');
    s.icon('laptop', { x: s.cx, y: 790, size: 440, color: 'accent', at: '#ordenador' });
    // Entra un poco después, cuando «Hecho con IA» ya se ha ido.
    s.text('un ordenador *normal*', { y: 1130, size: 80, font: 'display', at: s.time('#ordenador') + 0.25 });
    s.sonido('pop', '#ordenador', { gain: 0.05 });
  },

  pasos(s) {
    // Un paso cada vez, grande y en el centro; el anterior se va cuando llega el siguiente.
    const cam = s.planos([
      general(0),
      vista('#guion', s.cx, 900, 1.3),
      general('#dibuja'),
      vista('#escena', s.cx, 900, 1.3),
      general('#voz'),
    ]);
    fondoPelicula(s, { luz: 'blue', cam });
    s.icon('file-text', { x: s.cx, y: 790, size: 360, color: 'accent', at: 0, out: '#dibuja', enter: 'none', sfx: false });
    s.text('1. Guion', { y: 1110, size: 88, font: 'display', at: 0, out: '#dibuja' });
    destello(s, '#dibuja', 'yellow');
    s.icon('pencil', { x: s.cx, y: 790, size: 360, color: 'yellow', at: '#dibuja', out: '#voz' });
    s.text('2. Escenas', { y: 1110, size: 88, font: 'display', at: '#dibuja', out: '#voz' });
    destello(s, '#voz', 'blue');
    s.icon('mic', { x: s.cx, y: 790, size: 360, color: 'blue', at: '#voz' });
    s.text('3. Voz', { y: 1110, size: 88, font: 'display', at: '#voz' });
  },

  revisa(s) {
    // Receta «lista con ticks»: cada punto llega pendiente y se marca en verde cuando se dice.
    const cam = s.planos([
      vista(0, s.cx, 860, 1.4),
      general('#revisa'),
      vista('#ritmo', s.cx, 840, 1.12),
      general('#cortes'),
    ]);
    fondoPelicula(s, { luz: 'green', cam });
    s.icon('shield-check', { x: s.cx, y: 860, size: 420, color: 'green', at: 0, out: '#volumen', enter: 'none', sfx: false });
    listaTicks(s, { puntos: [
      { texto: 'Volumen', at: '#volumen' },
      { texto: 'Ritmo', at: '#ritmo' },
      { texto: 'Cortes', at: '#cortes' },
    ] });
  },

  cierre(s) {
    // Receta «chat en el móvil»: la pregunta llega como un mensaje y la cámara se acerca a ella.
    const cam = s.planos([
      general(0),
      vista('#ti', s.cx, 700, 1.45),
      vista('#tema', s.cx, 760, 1.2), // el último plano, cerca: que se lea el mensaje
    ]);
    fondoPelicula(s, { cam });
    chatMovil(s, { contacto: 'Tu asistente', mensajes: [
      { texto: 'Ya tienes tu vídeo', de: 'otro', at: 0 },
      { texto: '¿De qué va tu cuenta?', de: 'otro', at: '#ti' },
    ] });
  },
};
