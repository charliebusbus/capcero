# Recetario de escenas

Piezas ya hechas para `scenes.js`. Cada una es una función: la importas, la llamas con tus textos y
tus momentos (`'#marca'` del `script.md`, una palabra o segundos) y dibuja la escena entera, con su
animación, sus colores (los de `mi-marca/marca.json`) y su sonido.

Todas vienen en la carpeta `recetas/` de cada vídeo (las copia `nuevo-video.mjs`). Se importan así,
arriba de `scenes.js`:

```js
import { vista, general } from './recetas/comun.js';
import { fondoPelicula, destello } from './recetas/fondo-pelicula.js';
import { cifraGrande } from './recetas/cifra-grande.js';
```

Cada función se importa de su archivo (la tabla de abajo dice cuál). Dentro de cada archivo, arriba, está explicado para qué sirve y todas sus opciones.

## Dónde se ve seguro

En vertical, la app tapa arriba (los subtítulos, hasta y 480) y abajo (nombre, texto y botones, desde
y 1248). Las recetas ya vienen colocadas en esa franja. Si mueves algo, que quede entre y 480 y 1248 y
entre x 65 y 1015. Con cámara (`s.planos`), usa `vista(at, x, y, zoom)`: pone el punto (x, y) en el centro
de esa franja. `general(at)` vuelve al plano sin zoom.

## Las recetas

| Receta | Archivo | Cuándo | `check` ve el texto |
|---|---|---|---|
| `fondoPelicula` + `destello` | `fondo-pelicula.js` | En casi todas las escenas: luz de color, polvo y viñeta. Un destello en cada golpe. | No hay texto |
| `cifraGrande` | `cifra-grande.js` | El dato es un número: enorme, contando, con qué es y con qué se compara. | Sí |
| `antesDespues` | `antes-despues.js` | Lo que hace el que mira (rojo, cruz) contra lo que funciona (verde, tick). | Sí |
| `chatMovil` | `chat-movil.js` | El tema pasa en una conversación: móvil con burbujas y «escribiendo…». | No: mira la hoja |
| `ranking` | `ranking.js` | «Los 3/5 niveles de…»: pirámide que se enciende de abajo arriba. | No: mira la hoja |
| `listaTicks` | `lista-ticks.js` | 3-4 pasos o comprobaciones que se marcan en verde. | Sí |
| `fotoABoceto` | `foto-a-boceto.js` | Una foto real que pasa a dibujo a lápiz. Para el primer fotograma o un giro. | No hay texto |
| `zoomDetalle` + `foco` | `zoom-detalle.js` | Lo importante es una parte pequeña: la cámara se acerca y el resto se oscurece. | No hay texto |
| `piezaCopiable` | `pieza-copiable.js` | La frase o el paso para hacer captura, 2 s o más en pantalla. | Sí |

`comun.js` trae las ayudas que usan todas (`vista`, `general`, colores, letras). No hace falta tocarlo.

## Ejemplos

```js
export default {
  // Gancho con la cifra ya puesta en el primer fotograma (sin contar) y la cámara que se abre.
  gancho(s) {
    const cam = s.planos([vista(0, s.cx, 900, 1.3), general('#dato')]);
    fondoPelicula(s, { cam });
    cifraGrande(s, { valor: 87000, desde: 87000, at: 0, sufijo: ' €', texto: 'al año en anuncios' });
  },

  // Así no / así sí, con la cámara acercándose a la buena.
  error(s) {
    const cam = s.planos([general(0), vista('#bien', s.cx, 1000, 1.08)]);
    fondoPelicula(s, { luz: 'blue', cam });
    antesDespues(s, {
      mal: { texto: 'Escríbeme un post de ventas', at: 0 },
      bien: { texto: 'Post de 5 líneas para talleres en enero', at: '#bien' },
    });
  },

  // Conversación: la pregunta del cliente y tu respuesta, con zoom a la respuesta.
  chat(s) {
    const cam = s.planos([general(0), vista('#respuesta', s.cx, 760, 1.25)]);
    fondoPelicula(s, { cam });
    chatMovil(s, { contacto: 'Cliente', mensajes: [
      { texto: '¿Cuánto me cobras por la web?', de: 'otro', at: '#pregunta' },
      { texto: 'Depende: ¿qué quieres que haga?', de: 'yo', at: '#respuesta' },
    ] });
  },

  // Niveles, acercando la cámara al último.
  niveles(s) {
    const cam = s.planos([general(0), vista('#n3', s.cx, posNivel(3, 3).y, 1.4)]);
    fondoPelicula(s, { luz: 'yellow', cam });
    ranking(s, { niveles: [{ texto: 'Copia', at: '#n1' }, { texto: 'Adapta', at: '#n2' }, { texto: 'Crea', at: '#n3' }] });
  },

  // Detalle: acercar y oscurecer el resto. foco va al final, para quedar encima.
  detalle(s) {
    s.planos([general(0), ...zoomDetalle(s, { x: 640, y: 900, at: '#ojo', out: '#suelta' })]);
    fondoPelicula(s);
    s.icon('receipt', { y: 860, size: 520, color: 'ink', enter: 'none', sfx: false });
    foco(s, { x: 640, y: 900, r: 110, at: '#ojo', out: '#suelta' });
  },

  // La frase para guardar, con un destello al llegar.
  pieza(s) {
    const cam = s.planos([vista(0, s.cx, 900, 1.25), general('#pieza')]);
    fondoPelicula(s, { cam });
    destello(s, '#pieza');
    piezaCopiable(s, { texto: 'Antes de responder,\npregúntame 3 cosas', at: '#pieza' });
  },
};
```

## Reglas al usarlas

- `s.planos` va lo primero de la escena; `fondoPelicula` justo después; `foco` lo último.
- Una receta grande por escena. Mezclar tres en el mismo plano lo llena de cosas y no se lee.
- Que vuelvan: si el vídeo usa el chat al principio, que el chat vuelva al final resuelto (los
  escenarios que se repiten se recuerdan mejor que diez sitios distintos).
- Las recetas ya ponen su sonido. Si sumas más, no pases de unos 2 efectos cada 10 s.
- Para inventar una escena nueva, copia la receta más parecida y cámbiala. Después, `check` y `sheet`.
- Lo que la receta dibuja con su propio pincel (el chat, la pirámide) `check` no lo ve: míralo siempre en
  la hoja de `sheet`.
