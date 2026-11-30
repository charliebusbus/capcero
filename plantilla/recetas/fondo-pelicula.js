// RECETA: fondo «de película» y destello.
// Para qué: que ningún plano sea un fondo plano. Luz de color detrás de lo importante, polvo que flota y
// viñeta (bordes oscuros), como en los reels que retienen. Es la base de casi todas las escenas.
//
// Uso, lo primero de la escena (después de s.planos):
//   const cam = s.planos([...]);
//   fondoPelicula(s, { luz: 'accent', cam });
//   ...lo demás...
//   destello(s, '#dato', 'accent');   // en cada golpe importante
//
// Por qué el destello: en fondos oscuros, un zoom de cámara solo casi no cambia la imagen y revisar.mjs no
// lo cuenta como «cambio grande». Un destello de luz de 0,7 s en cada golpe sí cuenta, y además se ve.
import { rgba, enPantalla, esClaro } from './comun.js';

const azar = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// o: { luz: color de la luz ('accent', 'blue', '#hex'), fuerza: 0-1 (0,25), x, y: dónde está la luz (centro),
//      polvo: número de motas (30; 0 = sin polvo), vineta: 0-1 (0,55), cam: lo que devuelve s.planos }
export function fondoPelicula(s, o = {}) {
  const { luz = 'accent', fuerza = 0.25, x = s.cx, y = 880, polvo = 30, vineta = 0.55, cam = null } = o;
  // El fondo es más grande que el cuadro, para que el zoom y los barridos no enseñen bordes.
  s.draw({ at: -1, sfx: false }, (ctx) => {
    let g = ctx.createRadialGradient(x, y - 200, 40, x, y, s.H * 0.75);
    g.addColorStop(0, rgba(s, luz, fuerza));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-s.W, -s.H, s.W * 3, s.H * 3);
    if (polvo > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = esClaro(s) ? rgba(s, luz, 0.5) : '#ffffff';
      for (let i = 0; i < polvo; i++) {
        const px = x + (azar(i) - 0.5) * s.W * 1.3 + Math.sin(s.t * 0.5 + i) * 18;
        const v = (((azar(i + 50) - s.t * 0.025 * (0.5 + azar(i + 9))) % 1) + 1) % 1;
        ctx.globalAlpha = 0.08 + 0.18 * Math.max(0, Math.sin(s.t * 1.3 + i * 2.1));
        ctx.beginPath(); ctx.arc(px, y + (v - 0.5) * s.H * 1.1, 2 + 3 * azar(i + 3), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  });
  if (vineta > 0) {
    // La viñeta va en la pantalla, no en el dibujo: así no se mueve con la cámara.
    s.draw({ at: -1, sfx: false }, (ctx) => enPantalla(s, cam, ctx, () => {
      const g = ctx.createRadialGradient(s.W / 2, s.H * 0.55, s.W * 0.4, s.W / 2, s.H * 0.55, s.H * 0.68);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${vineta})`);
      ctx.fillStyle = g; ctx.fillRect(-20, -20, s.W + 40, s.H + 40);
    }));
  }
}

// Destello grande de luz en `at` (segundos, palabra o '#marca'). o: { x, y, dur (0,7), fuerza (0,6) }
export function destello(s, at, color = 'accent', o = {}) {
  const { x = s.cx, y = 880, dur = 0.7, fuerza = 0.6 } = o;
  s.draw({ at, sfx: false }, (ctx) => {
    const u = s.p(at, dur, 'linear');
    if (u >= 1) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fuerza * (1 - u);
    const g = ctx.createRadialGradient(x, y, 40, x, y, 950);
    g.addColorStop(0, s.color(color) || color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 1000, y - 1300, 2000, 2600);
    ctx.restore();
  });
}
