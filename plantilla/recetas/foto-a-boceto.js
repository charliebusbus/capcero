// RECETA: foto que pasa a boceto.
// Para qué: arrancar con algo real (una foto suya, de su producto, de su sitio) y convertirlo en dibujo a lápiz,
// con la punta del lápiz barriendo de izquierda a derecha. Engancha porque el primer fotograma es real y lo
// que viene después se ve «explicado». Después, encima del boceto se dibuja lo demás (flechas, rótulos).
//
// Necesita UNA foto en assets/ (jpg o png). El boceto lo saca la receta de la propia foto, en el ordenador,
// sin programas aparte. Fotos solo con derecho a usarlas: suyas o de bancos gratis con licencia libre.
//
// Uso:
//   fotoABoceto(s, { foto: 'assets/mi-foto.jpg', at: '#lapiz' });       // a pantalla completa
//   fotoABoceto(s, { foto: 'assets/mi-foto.jpg', at: 1, w: 860, y: 870, papel: true });  // como lámina
import { rr } from './comun.js';

const cache = new Map();

// El boceto: gris, invertido y difuminado, y fundido con «sobreexponer» (el truco clásico del lápiz),
// sobre papel crema. Se calcula una sola vez por foto.
function boceto(img, ancho) {
  const key = img.src + '|' + ancho;
  if (cache.has(key)) return cache.get(key);
  const w = Math.round(ancho), h = Math.round(ancho * (img.naturalHeight || img.height) / (img.naturalWidth || img.width));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.filter = 'grayscale(1) contrast(1.15)'; g.drawImage(img, 0, 0, w, h);
  const inv = document.createElement('canvas'); inv.width = w; inv.height = h;
  const gi = inv.getContext('2d');
  gi.filter = `grayscale(1) invert(1) blur(${Math.max(2, w / 220)}px)`; gi.drawImage(img, 0, 0, w, h);
  g.filter = 'none'; g.globalCompositeOperation = 'color-dodge'; g.drawImage(inv, 0, 0);
  // papel: multiplicar por un crema claro y oscurecer un poco el trazo
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f6efe2'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  cache.set(key, c);
  return c;
}

// o: { foto, at (cuándo empieza el barrido), dur (1,2 s), x (s.cx), y (centro), w (ancho; por defecto el del
//      cuadro, a pantalla completa), papel (false: con borde y sombra, como una lámina pegada), sonido (true) }
export function fotoABoceto(s, o) {
  const { foto, at = 0, dur = 1.2, x = s.cx, papel = false, sonido = true } = o;
  const img = s.engine.image(foto);
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const lleno = o.w === undefined;
  // A pantalla completa, la foto cubre todo el cuadro (y un poco más, para el zoom de cámara).
  const w = lleno ? Math.max(s.W * 1.25, s.H * 1.25 * iw / ih) : o.w;
  const h = w * ih / iw, y = o.y ?? (lleno ? s.H / 2 : 870);
  s.draw({ at: -1, sfx: false }, (ctx) => {
    const p = s.p(at, dur, 'inOut');
    ctx.save(); ctx.translate(x, y); if (papel) ctx.rotate(-0.025 * p);
    if (papel) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#f6efe2'; rr(ctx, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 10); ctx.fill(); ctx.shadowColor = 'transparent'; }
    if (p < 1) ctx.drawImage(img, -w / 2, -h / 2, w, h);
    if (p > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w * p, h); ctx.clip();
      ctx.drawImage(boceto(img, Math.min(1400, w)), -w / 2, -h / 2, w, h); ctx.restore();
    }
    // la punta del lápiz sobre el borde del barrido
    if (p > 0 && p < 1) {
      const lx = -w / 2 + w * p, ly = Math.sin(s.t * 22) * Math.min(h * 0.25, 160);
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(-0.6);
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(-14, -230, 28, 190);
      ctx.fillStyle = '#e9c9a0'; ctx.beginPath(); ctx.moveTo(-14, -40); ctx.lineTo(14, -40); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(5, -14); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  });
  if (sonido) s.sonido('papel', at, { gain: 0.05, dur: Math.min(dur, 1) });
}
