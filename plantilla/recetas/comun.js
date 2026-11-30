// Ayudantes que comparten las recetas. No dibujan nada por sí solos.
// Coordenadas del formato vertical: 1080 de ancho y 1920 de alto. La franja de subtítulos «arriba» ocupa
// la pantalla hasta y≈500: lo importante va por debajo (y > 560).

// Un color del tema ('accent', 'red', 'green'…) o uno CSS ('#ffcc00') con transparencia.
export function rgba(s, color, a = 1) {
  const c = s.color(color) || color;
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return c;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// La letra del tema: rol 'display' (títulos, cifras) o 'body' (el resto).
export function fuente(s, rol = 'display', size = 80, peso) {
  const f = s.theme.fonts[rol] || s.theme.fonts.body;
  return `${peso ?? f.weight ?? 700} ${Math.round(size)}px "${f.family}", sans-serif`;
}

export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// Entrada con rebote (0 → 1,1 → 1) y salida suave (1 → 0). `at`/`out` aceptan segundos, palabras o '#marcas'.
export const entra = (s, at, dur = 0.3) => Math.max(0, s.p(at, dur, 'outBack'));
export const sale = (s, out, dur = 0.3) => (out === undefined ? 1 : 1 - s.p(out, dur));

// Dibuja fn() escalado k veces alrededor de (x, y). k = 0 no dibuja nada.
export function conEscala(ctx, k, x, y, fn) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore();
}

// Tick (✓) y cruz (✗) a trazo grueso. p de 0 a 1 los va dibujando.
export function visto(ctx, x, y, size, color, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = size * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const a = Math.min(1, p * 2), b = Math.max(0, Math.min(1, p * 2 - 1));
  ctx.beginPath(); ctx.moveTo(x - size * 0.4, y);
  ctx.lineTo(x - size * 0.4 + size * 0.3 * a, y + size * 0.3 * a);
  if (b > 0) ctx.lineTo(x - size * 0.1 + size * 0.55 * b, y + size * 0.3 - size * 0.65 * b);
  ctx.stroke(); ctx.restore();
}
export function equis(ctx, x, y, r, color, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.beginPath();
  const a = Math.min(1, p * 2), b = Math.max(0, Math.min(1, p * 2 - 1));
  ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * a, y - r + 2 * r * a);
  if (b > 0) { ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); }
  ctx.stroke(); ctx.restore();
}

// Parte un texto en líneas que caben en maxW (con ctx.font ya puesto).
export function lineas(ctx, txt, maxW) {
  const out = [];
  for (const parrafo of String(txt).split('\n')) {
    let l = '';
    for (const p of parrafo.split(' ')) {
      const prueba = l ? l + ' ' + p : p;
      if (ctx.measureText(prueba).width > maxW && l) { out.push(l); l = p; } else l = prueba;
    }
    out.push(l);
  }
  return out;
}

// Baja el tamaño de letra hasta que el texto cabe en maxW. Deja ctx.font puesto y devuelve el tamaño.
export function ajusta(ctx, s, txt, maxW, size, rol = 'display', peso) {
  let sz = size;
  ctx.font = fuente(s, rol, sz, peso);
  while (ctx.measureText(txt).width > maxW && sz > 12) { sz -= 2; ctx.font = fuente(s, rol, sz, peso); }
  return sz;
}

// Dónde se ve seguro (formato vertical con subtítulos arriba): entre y 480 (debajo de los subtítulos) y
// y 1248 (encima del nombre, el texto y los botones de la app). Sin cámara, lo que dibujas en (x, y) sale en
// (x, y) de la pantalla. El centro de esa zona es s.cy (unos 860).
export const ZONA = { arriba: 480, abajo: 1248 };
// Encuadre para s.planos: el punto (x, y) del dibujo queda en el centro de la zona segura, con ese zoom.
// Uso: s.planos([vista(0, 540, 900, 1.6), general('#dato')]).
export const vista = (at, x, y, zoom = 1) => ({ at, x, y, zoom });
// El plano de partida: sin zoom y sin mover (lo dibujado sale donde lo pusiste).
export const general = (at) => ({ at, zoom: 1 });

// Dibuja en coordenadas de PANTALLA aunque haya cámara (para viñetas, sellos fijos…). `cam` es lo que
// devuelve s.planos(...).
export function enPantalla(s, cam, ctx, fn) {
  ctx.save();
  if (cam) { ctx.translate(cam.x, cam.y); ctx.scale(1 / cam.zoom, 1 / cam.zoom); ctx.translate(-s.cx, -s.cy); }
  fn(); ctx.restore();
}

// true si el fondo del tema es claro (para elegir colores de pantalla y de texto que se lean).
export function esClaro(s) {
  const m = /^#([0-9a-f]{6})$/i.exec(s.color('bg') || '');
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140;
}
