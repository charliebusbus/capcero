// Noticia: muere Michael Caine, contada como historia con misterio (el nombre se revela al final).
// Estilo «cuaderno». Solo subtítulos arriba: en pantalla nada de frases, solo dibujos, cifras y etiquetas cortas.
// Cambios de imagen en corte seco. Zona que se ve: y 480-1248, x 65-1015.
import { vista, general } from './recetas/comun.js';
import { cuaderno, mayordomo, etiqueta, tarjeta, persona, fotograma, marquesina, tiburon, titular } from './dibujos.js';

const T = (s, v) => s.time(v);
const CORTE = { exit: 'none' };
const etiq = (s, texto, o) => s.draw({ x: s.cx, y: o.y ?? 1150, at: o.at, out: o.out, enter: o.enter ?? 'pop', ...(o.out !== undefined ? CORTE : {}) }, (ctx) => titular(ctx, texto, { size: o.size ?? 96 }));

export default {
  gancho(s) {
    s.planos([vista(0, s.cx, 860, 1.15), general('#visto'), vista('#nombre', s.cx, 760, 1.25)]);
    cuaderno(s);
    // Primer fotograma: etiqueta roja y la silueta misteriosa, ya puestas.
    s.draw({ x: s.cx, y: 560, at: 0, enter: 'none' }, (ctx) => etiqueta(ctx, 'ÚLTIMA HORA'));
    s.draw({ x: s.cx, y: 900, at: 0, enter: 'none' }, (ctx) => mayordomo(ctx, { escala: 0.95, silueta: true }));
    // «seguramente has visto»: fotogramas de cine alrededor de la silueta
    [[-330, 700], [330, 720], [-320, 1060], [330, 1080]].forEach(([dx, y], i) => {
      s.draw({ x: s.cx + dx, y, at: T(s, '#visto') + i * 0.1, enter: 'pop', scale: 0.55 }, (ctx) => fotograma(ctx, '?', '#ffc928'));
    });
    // «su nombre»: etiqueta en blanco
    s.draw({ x: s.cx, y: 1180, at: '#nombre', enter: 'pop' }, (ctx) => {
      tarjeta(ctx, 420, 120);
      ctx.fillStyle = '#151515'; ctx.font = '700 70px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('???', 0, 4);
    });
    s.sonido('notificacion', 0.05, { gain: 0.05 });
  },

  infancia(s) {
    s.planos([general(0), vista('padre', s.cx, 860, 1.12)]);
    cuaderno(s);
    // Barrio pobre de Londres
    s.draw({ x: s.cx, y: 800, at: 0, out: 'padre', enter: 'none', ...CORTE }, (ctx) => {
      const cols = ['#c8553d', '#e0a458', '#8d6346', '#c8553d', '#e0a458'];
      cols.forEach((c, i) => {
        ctx.save(); ctx.translate(-400 + i * 200, 0);
        ctx.beginPath(); ctx.rect(-85, -60, 170, 230); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#151515'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-100, -60); ctx.lineTo(0, -160); ctx.lineTo(100, -60); ctx.closePath(); ctx.fillStyle = '#3d3d46'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-50, -20, 40, 50); ctx.strokeRect(-50, -20, 40, 50);
        ctx.fillStyle = '#151515'; ctx.fillRect(15, 70, 45, 100);
        ctx.restore();
      });
    });
    etiq(s, 'Londres, *1933*', { at: 0, out: 'padre', enter: 'none' });
    // Mercado de pescado: cajas con peces
    [-260, 0, 260].forEach((dx, i) => {
      s.draw({ x: s.cx + dx, y: 900, at: T(s, 'padre') + i * 0.1, enter: 'pop' }, (ctx) => {
        tarjeta(ctx, 230, 150, { fill: '#c89b6d', r: 10 });
        ctx.strokeStyle = '#151515'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(100, 0); ctx.stroke();
      });
      s.icon('fish', { x: s.cx + dx, y: 790, size: 150, color: 'blue', at: T(s, 'padre') + i * 0.1 + 0.05, sfx: false });
    });
    s.draw({ x: s.cx, y: 640, at: 'padre', enter: 'pop' }, (ctx) => persona(ctx, '#55554f', 1.1));
  },

  guerra(s) {
    s.planos([vista(0, s.cx, 860, 1.12), general('#corea')]);
    cuaderno(s);
    s.number(19, { from: 19, at: 0, out: '#corea', x: s.cx, y: 780, size: 380, font: 'display', color: 'ink', sfx: false, enter: 'none', ...CORTE });
    s.text('años', { y: 1060, size: 90, font: 'display', color: 'muted', at: 0, out: '#corea', enter: 'none', ...CORTE });
    // Corea: casco de soldado y explosiones
    s.draw({ x: s.cx, y: 860, at: '#corea', enter: 'none' }, (ctx, life) => {
      [[-300, -120], [310, -60], [-200, 200], [260, 230]].forEach(([x, y], i) => {
        const k = 0.8 + 0.25 * Math.sin(life.local * 8 + i * 2);
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        ctx.beginPath();
        for (let j = 0; j < 16; j++) { const r = j % 2 ? 40 : 85; const a = (j / 16) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fillStyle = j0(i); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#151515'; ctx.stroke();
        ctx.restore();
      });
      function j0(i) { return i % 2 ? '#f08c00' : '#ffc928'; }
      // casco
      ctx.beginPath(); ctx.ellipse(0, 20, 230, 60, 0, 0, Math.PI * 2); ctx.fillStyle = '#4f5d3a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#151515'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 20, 170, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#5f6f45'; ctx.fill(); ctx.stroke();
    });
    s.sonido('golpe-grave', '#corea', { gain: 0.06 });
  },

  cartel(s) {
    s.planos([general(0), vista('#otro', s.cx, 860, 1.12), vista('#cartel', s.cx, 820, 1.08), vista('#pelicula', s.cx, 800, 1.15)]);
    cuaderno(s);
    // Su nombre artístico ya lo usaba otro: dos tarjetas iguales, una tachada
    s.draw({ x: s.cx, y: 780, at: 0, out: '#cartel', enter: 'none', ...CORTE }, (ctx) => {
      ctx.save(); ctx.translate(-200, 0); persona(ctx, '#2357d9', 1.2); ctx.restore();
      ctx.save(); ctx.translate(200, 0); persona(ctx, '#f08c00', 1.2); ctx.restore();
    });
    s.draw({ x: s.cx, y: 1060, at: '#otro', out: '#cartel', enter: 'pop', ...CORTE }, (ctx) => {
      tarjeta(ctx, 640, 130);
      ctx.fillStyle = '#151515'; ctx.font = '700 64px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Michael Scott', 0, 4);
      ctx.strokeStyle = '#d62828'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-280, 10); ctx.lineTo(280, -6); ctx.stroke();
    });
    // El cartel del cine
    s.draw({ x: s.cx, y: 760, at: '#cartel', enter: 'none' }, (ctx) => marquesina(ctx, 'EL MOTÍN DEL CAINE', { t: s.t }));
    s.icon('arrow-up', { x: s.cx + 255, y: 1000, size: 160, color: 'red', at: '#pelicula', enter: 'pop', sfx: false });
    s.annotate({ x: s.cx + 255, y: 764, w: 200, h: 80 }, { type: 'circle', color: 'red', at: '#pelicula', width: 8 });
    s.sonido('pop', '#pelicula', { gain: 0.05 });
  },

  sigueme(s) {
    s.planos([vista(0, s.cx, 860, 1.12), general('#sigueme')]);
    cuaderno(s);
    s.draw({ x: s.cx, y: 820, at: 0, enter: 'none' }, (ctx) => mayordomo(ctx, { escala: 0.8, silueta: true }));
    s.draw({ x: s.cx, y: 1150, at: '#sigueme', enter: 'pop' }, (ctx) => {
      ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.roundRect(-250, -62, 520, 140, 70); ctx.fill();
      ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.roundRect(-260, -75, 520, 140, 70); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = '#151515'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 80px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SÍGUEME', 0, -2);
    });
    s.sonido('clic', '#sigueme', { gain: 0.05 });
  },

  oscar(s) {
    s.planos([general(0), vista('#cinco', s.cx, 820, 1.08), vista('#nicholson', s.cx, 860, 1.1)]);
    cuaderno(s);
    // Cinco décadas: una estatuilla por década
    s.icon('trophy', { x: s.cx, y: 820, size: 380, color: 'yellow', at: 0, out: '#cinco', enter: 'none', ...CORTE });
    ['60', '70', '80', '90', '00'].forEach((d, i) => {
      const x = s.cx + (i - 2) * 168;
      const at = T(s, '#cinco') + i * 0.15;
      s.icon('trophy', { x, y: 800, size: 140, color: 'yellow', at, out: '#nicholson', enter: 'pop', sfx: false, ...CORTE });
      s.text(`'${d}`, { x, y: 920, size: 54, font: 'display', color: 'ink', at, out: '#nicholson', enter: 'pop', ...CORTE });
    });
    // Solo dos actores: la silueta y Nicholson
    s.draw({ x: s.cx - 220, y: 850, at: '#nicholson', enter: 'none' }, (ctx) => mayordomo(ctx, { escala: 0.65, silueta: true }));
    s.draw({ x: s.cx + 220, y: 900, at: '#nicholson', enter: 'pop' }, (ctx) => persona(ctx, '#23232b', 1.6));
    s.draw({ x: s.cx + 220, y: 1130, at: '#nicholson', enter: 'pop' }, (ctx) => {
      tarjeta(ctx, 360, 110);
      ctx.fillStyle = '#151515'; ctx.font = '700 50px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Nicholson', 0, 3);
    });
    s.sonido('acierto', '#cinco', { gain: 0.05 });
  },

  tiburon(s) {
    s.planos([vista(0, s.cx, 860, 1.12), general('#tiburones'), vista('#terrible', s.cx, 860, 1.12)]);
    cuaderno(s);
    // El Óscar que nadie recoge: estatuilla sola en un atril vacío
    s.icon('trophy', { x: s.cx, y: 760, size: 320, color: 'yellow', at: 0, out: '#tiburones', enter: 'none', ...CORTE });
    s.draw({ x: s.cx, y: 1030, at: 0, out: '#tiburones', enter: 'none', ...CORTE }, (ctx) => {
      tarjeta(ctx, 300, 120);
      ctx.fillStyle = '#d62828'; ctx.font = '700 64px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('VACÍO', 0, 4);
    });
    // Rodando una película de tiburones
    s.draw({ x: s.cx, y: 880, at: '#tiburones', enter: 'none' }, (ctx) => tiburon(ctx, s.t));
    s.icon('clapperboard', { x: s.cx + 300, y: 620, size: 170, color: 'ink', at: '#tiburones', enter: 'pop', sfx: false });
    s.icon('thumbs-down', { x: s.cx - 290, y: 610, size: 190, color: 'red', at: '#terrible', enter: 'pop' });
    s.sonido('error', '#terrible', { gain: 0.05 });
  },

  pista(s) {
    s.planos([general(0), vista('#tres', s.cx, 850, 1.08), vista('#bruce', s.cx, 820, 1.12)]);
    cuaderno(s);
    s.draw({ x: s.cx, y: 860, at: 0, out: '#tres', enter: 'none', ...CORTE }, (ctx) => mayordomo(ctx, { escala: 0.95, silueta: true }));
    [0, 1, 2].forEach((i) => {
      s.draw({ x: s.cx + (i - 1) * 300, y: 800, at: T(s, '#tres') + i * 0.12, enter: 'pop' }, (ctx) => fotograma(ctx, String(i + 1), '#ffc928'));
    });
    s.draw({ x: s.cx, y: 1100, at: '#bruce', enter: 'pop' }, (ctx) => {
      tarjeta(ctx, 520, 140);
      ctx.fillStyle = '#151515'; ctx.font = '700 72px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Bruce Wayne', 0, 3);
    });
  },

  revelacion(s) {
    s.planos([vista(0, s.cx, 840, 1.15), general('#caine'), vista('#edad', s.cx, 860, 1.1)]);
    cuaderno(s);
    // La silueta se ilumina: era Alfred
    s.draw({ x: s.cx, y: 870, at: 0, enter: 'none' }, (ctx) => mayordomo(ctx, { escala: 0.95, saluda: s.p('#batman', 0.5) }));
    s.burst({ x: s.cx, y: 700, at: '#alfred', count: 40, colors: ['#ffc928', '#2357d9', '#d62828'] });
    s.draw({ x: s.cx, y: 1170, at: 0, out: '#caine', enter: 'none', ...CORTE }, (ctx) => titular(ctx, '*Alfred*', { size: 140 }));
    s.draw({ x: s.cx, y: 1170, at: '#caine', out: '#edad', enter: 'none', ...CORTE }, (ctx) => titular(ctx, '*Michael Caine*', { size: 110 }));
    s.draw({ x: s.cx, y: 1170, at: '#edad', enter: 'none' }, (ctx) => titular(ctx, '1933 – *2026*', { size: 110 }));
    s.sonido('subida', '#alfred', { gain: 0.05 });
  },

  cierre(s) {
    s.planos([general(0), vista('#veterano', s.cx, 860, 1.1), general('#como')]);
    cuaderno(s);
    s.icon('clapperboard', { x: s.cx, y: 760, size: 300, color: 'ink', at: 0, out: '#veterano', enter: 'none', ...CORTE });
    s.number(90, { from: 90, x: s.cx, y: 1080, size: 150, font: 'display', color: 'ink', at: 0, out: '#veterano', enter: 'none', sfx: false, ...CORTE });
    s.icon('medal', { x: s.cx, y: 800, size: 340, color: 'yellow', at: '#veterano', out: '#como', enter: 'pop', ...CORTE });
    // Final: Alfred con la medalla
    s.draw({ x: s.cx, y: 880, at: '#como', enter: 'none' }, (ctx) => mayordomo(ctx, { escala: 0.9, saluda: 0.6 }));
    s.icon('medal', { x: s.cx - 70, y: 860, size: 90, color: 'yellow', at: '#como', enter: 'pop', sfx: false });
  },
};
