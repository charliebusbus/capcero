// Where scene content may go, and where the captions sit.
//
// Normal sizes keep a 7% margin. Platform formats (tiktok, reels, shorts,
// vertical) keep clear of the app's own buttons and text, and put the
// watermark in the top right corner of the part the app leaves free.
// With captions on, `safe` ends above the caption band, so content placed from
// `s.safe` never sits under a caption.
const LINES = 2;
// Alto de la franja de subtítulos «arriba» (cambio del sistema): dos líneas de 66 px.
export const CAP_ARRIBA_SIZE = 66;
const CAP_ARRIBA_H = Math.round(CAP_ARRIBA_SIZE * 1.25 * LINES + CAP_ARRIBA_SIZE * 0.4);

export function layoutAreas(config, W, H) {
  const m = Math.round(Math.min(W, H) * 0.07);
  const f = config.safe;
  const wmSize = Math.round(Math.min(W, H) * 0.028);
  const wmBox = Math.round(wmSize * 1.6);
  const capSize = H > W ? 58 : 44;
  const capBoxH = Math.round(capSize * 1.3 * LINES + capSize * 0.55);

  let left;
  let right;
  let top;
  let bottom;
  let app = null;
  let captions = null;

  if (f) {
    left = Math.round(W * f.left);
    right = W - Math.round(W * f.right);
    const appTop = Math.round(H * f.top);
    const appBottom = H - Math.round(H * f.bottom);
    app = { left, top: appTop, right, bottom: appBottom };
    top = config.watermark ? appTop + wmBox + 16 : appTop;
    bottom = appBottom;
    if (config.captions) captions = { cx: (left + right) / 2, bottom: appBottom - 10, maxWidth: right - left };
  } else {
    left = m;
    right = W - m;
    top = m;
    bottom = H - m;
    if (config.captions) {
      const maxWidth = W * (H > W ? 0.8 : 0.7) + capSize * 1.1;
      if (H >= W * 1.5) {
        // Tall 9:16 without a platform: captions a quarter of the way up.
        captions = { cx: W / 2, bottom: Math.round(H * 0.74 + capBoxH / 2), maxWidth };
      } else {
        // Wide, square and 4:5: captions at the bottom, clear of the watermark.
        const clear = config.watermark ? wmSize + wmBox + 12 : Math.round(m * 0.6);
        captions = { cx: W / 2, bottom: H - clear, maxWidth };
      }
    }
  }

  // cambio del sistema: `_subtitulos.estilo: "arriba"` sube los subtítulos a la parte alta, bajo la marca
  // de agua, donde la app no pone nada encima; el contenido empieza debajo de ellos.
  const arriba = captions && config._subtitulos?.estilo === 'arriba';
  // cambio del sistema: `_subtitulos.estilo: "abajo"` es el mismo estilo (blancos con contorno, claves en píldora) en el
  // sitio normal de abajo, para los vídeos horizontales. `_subtitulos.tam` cambia el tamaño de letra (66 por defecto).
  const abajo = captions && config._subtitulos?.estilo === 'abajo';
  const capTam = config._subtitulos?.tam ?? CAP_ARRIBA_SIZE;
  const bandH = arriba ? CAP_ARRIBA_H : abajo ? Math.round(capTam * 1.25 * LINES + capTam * 0.4) : capBoxH;
  if (arriba) captions = { ...captions, bottom: top + 8 + bandH, estilo: 'arriba', claves: config._subtitulos.claves || [] };
  if (abajo) captions = { ...captions, estilo: 'abajo', size: capTam, claves: config._subtitulos.claves || [] };
  // cambio del sistema: `_subtitulos.bottom` (px) fija el borde de abajo de los subtítulos (pantalla partida: en la frontera entre mitades).
  if (captions && Number.isFinite(config._subtitulos?.bottom)) captions = { ...captions, bottom: config._subtitulos.bottom };

  let band = null;
  if (captions) {
    band = {
      left: captions.cx - captions.maxWidth / 2,
      right: captions.cx + captions.maxWidth / 2,
      top: captions.bottom - bandH,
      bottom: captions.bottom,
      arriba,
    };
    if (arriba) top = Math.max(top, band.bottom + 24);
    else bottom = Math.min(bottom, band.top - 24);
  }

  return {
    safe: { x: left, y: top, w: right - left, h: bottom - top, left, top, right, bottom },
    captions,
    band,
    app,
  };
}
