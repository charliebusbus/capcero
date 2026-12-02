// Dibujos propios del estilo «cuaderno» (fondo claro cuadriculado, trazo negro grueso, colores planos).
// Se dibujan con s.draw: `check` no los ve, así que hay que mirarlos en la hoja de `sheet`.

const NEGRO = '#151515';
const AMARILLO = '#ffc928';

// Hoja de cuaderno: fondo claro con cuadrícula azul suave. Lo primero de cada escena (después de s.planos).
// Es más grande que el cuadro para que el zoom de cámara no enseñe bordes.
export function cuaderno(s) {
  s.draw({ at: -1, enter: 'none', sfx: false }, (ctx) => {
    ctx.fillStyle = '#f7f6f0'; ctx.fillRect(-s.W, -s.H, s.W * 3, s.H * 3);
    const paso = 60;
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(35,87,217,0.14)';
    ctx.beginPath();
    for (let x = -s.W; x <= s.W * 2; x += paso) { ctx.moveTo(x, -s.H); ctx.lineTo(x, s.H * 2); }
    for (let y = -s.H; y <= s.H * 2; y += paso) { ctx.moveTo(-s.W, y); ctx.lineTo(s.W * 2, y); }
    ctx.stroke();
  });
}

// Contorno grueso + relleno plano.
let SILUETA = false;
function forma(ctx, fill, w = 8) {
  ctx.fillStyle = SILUETA ? NEGRO : fill; ctx.fill();
  ctx.lineWidth = w; ctx.strokeStyle = NEGRO; ctx.lineJoin = 'round'; ctx.stroke();
}

// Muñequito de mayordomo (genérico, no es ningún actor): traje negro, pajarita y pelo cano.
// Centro en (0, 0), unos 560 px de alto con escala 1.
export function mayordomo(ctx, { escala = 1, saluda = 0, silueta = false } = {}) {
  if (silueta) {
    // Misma figura toda en negro (para el misterio), con una interrogación blanca en la cara.
    SILUETA = true;
    try { mayordomo(ctx, { escala, saluda }); } finally { SILUETA = false; }
    ctx.save(); ctx.scale(escala, escala);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 120px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, -195);
    ctx.restore();
    return;
  }
  ctx.save(); ctx.scale(escala, escala);
  // Cuerpo (chaqueta)
  ctx.beginPath();
  ctx.moveTo(-150, 270); ctx.lineTo(-130, 0); ctx.quadraticCurveTo(-120, -70, -60, -80);
  ctx.lineTo(60, -80); ctx.quadraticCurveTo(120, -70, 130, 0); ctx.lineTo(150, 270); ctx.closePath();
  forma(ctx, '#23232b');
  // Camisa
  ctx.beginPath(); ctx.moveTo(-55, -80); ctx.lineTo(55, -80); ctx.lineTo(0, 120); ctx.closePath();
  forma(ctx, '#ffffff', 6);
  // Botones
  ctx.fillStyle = NEGRO;
  for (const by of [150, 205]) { ctx.beginPath(); ctx.arc(0, by, 9, 0, Math.PI * 2); ctx.fill(); }
  // Pajarita
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(-42, -85); ctx.lineTo(-42, -35); ctx.closePath(); forma(ctx, NEGRO, 4);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(42, -85); ctx.lineTo(42, -35); ctx.closePath(); forma(ctx, NEGRO, 4);
  // Brazo que saluda (0 = abajo, 1 = arriba)
  ctx.save(); ctx.translate(125, -20); ctx.rotate(-0.2 - saluda * 2.2);
  ctx.beginPath(); ctx.roundRect(-24, 0, 48, 200, 24); forma(ctx, '#23232b');
  ctx.beginPath(); ctx.arc(0, 215, 30, 0, Math.PI * 2); forma(ctx, '#ffffff', 6);
  ctx.restore();
  // Cuello y cabeza
  ctx.beginPath(); ctx.roundRect(-28, -120, 56, 50, 10); forma(ctx, '#f1c7a0', 6);
  ctx.beginPath(); ctx.ellipse(0, -200, 82, 92, 0, 0, Math.PI * 2); forma(ctx, '#f1c7a0');
  // Pelo cano
  ctx.beginPath(); ctx.ellipse(0, -255, 78, 40, 0, Math.PI, 0); forma(ctx, '#d9d9d9', 6);
  // Gafas y sonrisa
  ctx.lineWidth = 6; ctx.strokeStyle = NEGRO;
  for (const gx of [-32, 32]) { ctx.beginPath(); ctx.arc(gx, -205, 22, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-10, -205); ctx.lineTo(10, -205); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -165, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

// Etiqueta roja tipo «ÚLTIMA HORA».
export function etiqueta(ctx, texto, { color = '#d62828', size = 54 } = {}) {
  ctx.font = `700 ${size}px "Space Grotesk", sans-serif`;
  const w = ctx.measureText(texto).width + size * 0.9, h = size * 1.5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); forma(ctx, color, 6);
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, size * 0.04);
}

// Titular grande: negro, y las palabras entre *asteriscos* en amarillo con borde negro.
export function titular(ctx, texto, { size = 120, maxW = 840 } = {}) {
  const trozos = texto.split(/(\*[^*]+\*)/).filter(Boolean).map((t) => ({ t: t.replace(/\*/g, ''), clave: t.startsWith('*') }));
  let sz = size;
  const mide = () => { ctx.font = `700 ${sz}px "Space Grotesk", sans-serif`; return trozos.reduce((a, p) => a + ctx.measureText(p.t).width, 0); };
  while (mide() > maxW && sz > 40) sz -= 4;
  let x = -mide() / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const p of trozos) {
    if (p.clave) {
      ctx.lineWidth = sz * 0.16; ctx.strokeStyle = NEGRO; ctx.strokeText(p.t, x, 0);
      ctx.fillStyle = AMARILLO; ctx.fillText(p.t, x, 0);
    } else {
      ctx.fillStyle = NEGRO; ctx.fillText(p.t, x, 0);
    }
    x += ctx.measureText(p.t).width;
  }
}

// Tarjeta blanca con borde negro y sombra dura (como una pegatina).
export function tarjeta(ctx, w, h, { fill = '#ffffff', r = 28 } = {}) {
  ctx.fillStyle = NEGRO; ctx.beginPath(); ctx.roundRect(-w / 2 + 12, -h / 2 + 14, w, h, r); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); forma(ctx, fill, 7);
}

// Personita sencilla (para «su familia»).
export function persona(ctx, color, escala = 1) {
  ctx.save(); ctx.scale(escala, escala);
  ctx.beginPath(); ctx.moveTo(-60, 120); ctx.quadraticCurveTo(-60, 10, 0, 10); ctx.quadraticCurveTo(60, 10, 60, 120); ctx.closePath(); forma(ctx, color);
  ctx.beginPath(); ctx.arc(0, -35, 40, 0, Math.PI * 2); forma(ctx, '#f1c7a0');
  ctx.restore();
}

// Marquesina de cine con bombillas y un título.
export function marquesina(ctx, titulo, { encendido = 1, t = 0 } = {}) {
  tarjeta(ctx, 860, 300, { fill: '#d62828', r: 20 });
  ctx.beginPath(); ctx.roundRect(-380, -100, 760, 200, 12); forma(ctx, '#fff8e1', 6);
  for (let i = 0; i < 20; i++) {
    const a = i / 20;
    const x = -410 + (i % 10) * 91, y = i < 10 ? -130 : 130;
    const on = (Math.floor(t * 6) + i) % 2 === 0;
    ctx.beginPath(); ctx.arc(x + 4, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = on ? AMARILLO : '#f5e3a3'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = NEGRO; ctx.stroke();
    void a;
  }
  ctx.globalAlpha *= encendido;
  ctx.fillStyle = NEGRO; ctx.font = '700 70px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(titulo, 0, 4);
}

// Aleta de tiburón sobre olas.
export function tiburon(ctx, t = 0) {
  const dx = Math.sin(t * 2) * 30;
  ctx.beginPath(); ctx.moveTo(-120 + dx, 60); ctx.quadraticCurveTo(-40 + dx, -40, 30 + dx, -170);
  ctx.quadraticCurveTo(60 + dx, -40, 130 + dx, 60); ctx.closePath(); forma(ctx, '#6b7a8f');
  ctx.beginPath(); ctx.moveTo(-420, 60);
  for (let x = -420; x <= 420; x += 70) ctx.quadraticCurveTo(x + 35, 60 + (x / 70 % 2 ? -26 : 26), x + 70, 60);
  ctx.lineTo(420, 200); ctx.lineTo(-420, 200); ctx.closePath(); forma(ctx, '#2f7fd8');
}

// Fotograma de película con un número (1, 2, 3).
export function fotograma(ctx, texto, color) {
  tarjeta(ctx, 230, 300, { fill: '#23232b', r: 16 });
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 5; i++) { ctx.fillRect(-100 + i * 46, -135, 22, 18); ctx.fillRect(-100 + i * 46, 117, 22, 18); }
  ctx.beginPath(); ctx.roundRect(-90, -100, 180, 200, 10); forma(ctx, color, 5);
  ctx.fillStyle = NEGRO; ctx.font = '700 120px "Space Grotesk", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, 8);
}
