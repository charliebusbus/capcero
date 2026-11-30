# Método: cómo se hace cada vídeo

Antes de empezar: lee `mi-marca/ESTILO.md`. **Si algo de su estilo choca con esto, manda su estilo.**
Las escenas ya hechas están en `plantilla/recetas/INDICE.md`.

Orden fijo: 1 tema → 2 guion (OK de la persona) → 3 voz → 4 escenas → 5 revisión → 6 portada y texto.
**No se gasta voz ni render hasta que la persona dé el OK al guion.**

## 1. Tema

- Sale de una frustración o un deseo de su público, sobre algo que usa o hace hoy.
- **Una sola idea por vídeo**, con un solo ejemplo. Si hay tres ideas, son tres vídeos.
- Con un dato propio o comprobado con fuente. Si no hay ninguno, el tema espera.

## 2. Guion (`script.md`)

Sigue la skill `guion` (`.claude/skills/guion/SKILL.md`).

**Entrega el guion a la persona antes de seguir**: el gancho, el texto entero y lo que tiene que confirmar
(sus datos en primera persona). Espera su OK.

## 3. Voz

En `video.json`, campo `voice` (ya viene de `mi-marca/voz.json`):
- **Gratis del ordenador:** `"em_alex"`, `"em_santa"` o `"ef_dora"`. `node herramientas/roo.mjs voice
  videos/<nombre>`. Si pronuncia mal una palabra, escríbela como suena con `{palabra|como suena}`.
- **Su voz grabada:** una sola toma en el móvil, leyendo el `script.md` tal cual, en un sitio sin eco y con
  el móvil a un palmo. Que te pase el archivo, lo guardas en `assets/narracion.m4a` (o .mp3) y en
  `video.json`: `"voice": { "provider": "recording", "src": "assets/narracion.m4a" }`. El motor la
  trocea por escenas solo. Si el control de voz dice que algo no cuadra, cambia el `script.md` para que
  diga lo que se dijo de verdad.
- **ElevenLabs (su cuenta y su clave):** usa `node herramientas/voz-elevenlabs.mjs videos/<nombre>`, no el
  proveedor `elevenlabs` del motor (ese pide el audio a 24 kHz y suena apagado). La herramienta pide cada
  escena a 44,1 kHz con la frase de antes y la de después (para que la entonación siga el hilo), recorta el
  silencio de las puntas y deja `video.json` usando esas pistas. **Gasta créditos de su cuenta:** antes,
  `--contar` y dile cuántos caracteres va a gastar. Solo vuelve a pedir las escenas que cambian.
  La clave va en `.env` (`ELEVENLABS_API_KEY=...`); la voz, en `mi-marca/voz.json`.

Ritmo: `"pace": 1.12` (unas 3 palabras por segundo), `"lead": 0.05`, `"hold": 0.05`. Pausas cortas: el
gancho con `{lead=0.2}` y ningún `{hold}` de más de 0,3 s.

## 4. Escenas (`scenes.js`): la imagen es lo que más pesa

- **Los 2 primeros segundos mandan.** El primer fotograma va lleno: un primer plano enorme de lo que dice
  el gancho, con la acción ya pasando. Nada que entre animado en el instante 0 (`enter: 'none'`).
- **Un cambio grande de imagen cada 1-2 s, nunca más de 4 s sin uno.** Usa `s.planos([...])` (cortes
  rápidos de cámara) en vez de dejar un plano quieto.
- **Color con significado, siempre igual:** rojo = mal, verde = bien, su color de marca = lo importante.
- **Subtítulos arriba** (`_subtitulos.estilo: "arriba"`) con 8-16 palabras clave en `claves`. Lo que
  dibujes, entre la franja de subtítulos y los botones de la app (y 480-1248). Textos entre x 65 y 1015.
- **Su cara**, si la quiere: una sola vez, al final, pequeña y con su @ al lado.
- **Logos reales** solo si los tiene en archivo; nunca inventados.
- **Usa el recetario** (`plantilla/recetas/INDICE.md`, ya copiado en `recetas/` de cada vídeo): cifra
  grande, así no / así sí, chat en el móvil, niveles, lista con ticks, foto a lápiz, zoom al detalle y
  pieza copiable. Empieza por la receta que encaje con cada frase y cámbiala a su gusto.
- Copia la estructura de `plantilla/scenes.js` y busca iconos con `roo.mjs icons <palabra>`.

Después: `check` (arregla todo lo que marque) → `sheet` → **mira la hoja como un espectador**: ¿el primer
fotograma dice el tema sin sonido?, ¿hay algún tramo quieto?, ¿algo tapado o pisado? Arregla y repite.
Solo entonces, con el aviso y el sí de la persona, `render`.

## 5. Sonido: la voz casi sola

- Sin música (`"music": false`, `"sfx": "minimal"`, `"_sonido": { "transiciones": false }`).
- `s.sonido('nombre', momento, { gain })` solo en unos 2 momentos cada 10 s, cuando aparece una cifra o
  pasa la acción clave. **Gain 0,03-0,08.** El mismo elemento suena siempre igual.
- Los nombres están en `sonidos/biblioteca.json` (ya copiados en `assets/sfx` de cada vídeo).

## 6. Revisión (obligatoria)

1. `node herramientas/revisar.mjs videos/<nombre>`. **Con una FALLA no se entrega.**
   Mide formato, 60 fps, color, arranque, duración, volumen (-14 LUFS), primera palabra, velocidad de la
   voz, silencio total, huecos y pausa más larga, esperas del guion, cambios de imagen y efectos.
2. Mira 3-4 fotogramas del vídeo final (`roo.mjs still videos/<nombre> 2.5 gancho@end`, o la hoja).
3. Si la voz es grabada, comprueba que no se ha comido ninguna palabra al principio o al final de una
   escena.

## 7. Portada y texto del post

- **Portada:** `node herramientas/portada.mjs videos/<nombre> "Título con *palabra* clave"`. Saca un
  fotograma del vídeo, le pone el título grande (la palabra entre asteriscos, en su color de marca) y lo
  deja dentro del recorte que enseña el perfil. Sale en `out/portada.jpg`. Opciones: `--segundo 2.5` para
  elegir el fotograma y `--arriba` para subir el título.
- **Texto** (`videos/<nombre>/TEXTO.md`): primera línea, el gancho como afirmación; un dato extra con su
  fuente; una sola pregunta que se conteste con una palabra; 3-5 hashtags del tema. Para YouTube Shorts,
  título de menos de 60 caracteres.

Ella lo publica a mano. Ritmo recomendado: 3-5 vídeos a la semana, uno al día como mucho.

## 8. Medir

- A las **72 horas o más**, nunca antes. Pídele **capturas** de las estadísticas (vistas, tiempo medio
  visto, % que lo ve entero, seguidores).
- Lo que más dice: cuánta gente pasa los 3 primeros segundos y el tiempo medio visto.
- Apunta las cifras en `mi-marca/ESTADO.md` y la lección en `mi-marca/ESTILO.md`, «Aprendido». Solo se
  cambia lo que señalen los datos, una cosa cada vez.
