---
name: noticia
description: El vídeo diario de la cuenta de noticias (TikTok y YouTube Shorts): buscar la noticia del día, escribir el guion de 1 minuto con misterio, dibujar las escenas en estilo cuaderno, montar, revisar, portada y texto. Úsala SIEMPRE que pida «el vídeo de hoy», «la noticia de hoy», «el siguiente vídeo» de noticias o algo parecido.
---

# El vídeo de noticias de cada día

Un vídeo al día, siempre con el mismo formato. El ejemplo aprobado (le encantó) es
`plantilla/noticia/` (copia de `videos/2026-12-02-michael-caine`): guion, escenas, dibujos y texto.
Antes de empezar lee `mi-marca/ESTILO.md` y `mi-marca/ESTADO.md`.

## 1. Buscar la noticia (WebSearch, modo extended)
- Busca las noticias de HOY (fecha real del día) en España y el mundo. Propón **3**, una línea cada una con
  su gancho y por qué retiene. Recomienda una. Ella elige.
- Lo que más retiene a cualquiera: lo que le afecta (dinero, precios, leyes, alertas, tecnología) o algo
  impactante con una historia detrás. Un famoso solo si se puede contar como historia que enganche aunque
  no le conozcas.
- Sucesos violentos (muertes, crímenes): YouTube les limita los anuncios. Avísalo; mejor mezclar temas.
- **Nada inventado**: cada dato con fuente fiable (agencias EFE/AFP/Reuters, medios grandes, Wikipedia
  para biografía), apuntada en las notas `>` del guion. Con crímenes: «presunto», «según la Policía», sin
  nombres sin confirmar. Copiamos datos, nunca textos ni imágenes de los medios.

## 2. Guion (sigue también la skill `guion`)
- **Dura 65-70 s (nunca menos de 65), unos 175-190 palabras.** Desde el 2-dic-2026: TikTok solo paga
  (Creator Rewards) vídeos de MÁS de 1 minuto. Comprueba la duración final del vídeo tras el render.
- El objetivo: que alguien que no sabe nada del tema aguante el minuto entero.
- Forma que funcionó: **historia con misterio**.
  1. Gancho (0-3 s, `{lead=0.2}`): la noticia + una intriga («Este martes murió un hombre al que
     seguramente has visto, aunque no sepas su nombre»).
  2. La historia en escenas cortas, cada frase un dato que sorprende y da razón para seguir.
  3. «Sígueme» a mitad, unido a la intriga («Antes de decirte quién es: si quieres cada noticia en un
     minuto, sígueme»).
  4. La revelación fuerte AL FINAL (no gastarla en el segundo 1).
  5. Cierre corto que se recuerda.
- Nada de relleno de enciclopedia (barrio, nº de películas…) salvo que sume a la historia.
- Fechas: «este martes», no «ayer» (sigue siendo cierto si se publica al día siguiente).
- Nombres extranjeros como suenan: `{Michael Caine|Máikel Kéin}`.
- Enséñale el guion y espera su OK antes de gastar voz y render.

## 3. Vídeo
- `node herramientas/nuevo-video.mjs <aaaa-mm-dd-tema> "Título"`; en `video.json`:
  `"theme": "../../mi-marca/marca.json"` y `_subtitulos.claves` con 10-15 palabras clave.
- Copia `plantilla/noticia/dibujos.js` a la carpeta del vídeo y parte de `plantilla/noticia/ejemplo-scenes.js`.
- Voz: **la voz IA propia** (elegida el 2-dic-2026: `mi-marca/voz-ia/`, chico ~30 años, castellano, con
  chispa e intriga). `node herramientas/voz-ia.mjs videos/<nombre>` (usa la tarjeta gráfica, ~3 min para
  1 minuto de voz; en segundo plano) → `roo.mjs voice`. Alex ya no se usa: le sonaba robótica.
- Reglas de imagen (las pidió ella):
  - **Solo los subtítulos de arriba, en blanco** (clave en amarillo). **Nunca** titulares abajo que
    repitan lo que dice la voz. En pantalla: dibujos, cifras, etiquetas cortas que no se dicen (fechas, nombres en tarjetas).
  - Estilo cuaderno: `cuaderno(s)` en cada escena, muñequitos planos con trazo negro, sin caras reales.
  - Cortes secos (`exit: 'none'`), algo nuevo cada 1-2 s, nunca más de 4 s quieto.
  - Etiqueta roja «ÚLTIMA HORA» en el primer fotograma, todo puesto desde el instante 0 (`enter: 'none'`).
  - No usar `ctx.filter` (el render va 4 veces más lento). Elementos dentro de x 65-961.
- `check` → `sheet` (mírala) → arregla → `render` en segundo plano (`run_in_background`, tarda 3-5 min)
  → `revisar.mjs`. Con FALLA no se entrega; los avisos de cambios de imagen, arréglalos también.

## 4. Portada y texto
- `node herramientas/portada.mjs videos/<nombre> "Título con *clave*" --segundo <s> --arriba`
  (modo claro: letra negra, clave amarilla con borde). Mírala.
- `TEXTO.md`: TikTok/Reels (gancho, dato con fuente, una pregunta, 3-5 hashtags) y YouTube Shorts (título
  < 60 caracteres y descripción).

## 5. Publicar
- Un vídeo al día. Hora recomendada: **19:00 (hora de España)**, cuando más gente mira el móvil al salir de
  trabajar. La noticia tiene que salir el mismo día.
- **Se programa en Buffer** (plan gratis), que publica a la vez en TikTok (frutifutboleras) y YouTube
  («La Noticia en 1 Minuto»). Ella ya dio permiso para que la programes tú cada día; enséñale antes el
  vídeo y el texto, y espera su OK al vídeo.
  1. `node herramientas/para-subir.mjs videos/<nombre>` → `out/subida.mp4` (< 9,5 MB).
  2. Claude in Chrome (su Google Chrome, no Brave): `publish.buffer.com` → **New Post**. Los dos canales
     vienen marcados. Sube `subida.mp4` con `file_upload` en el input de archivo (no pulses el botón:
     abre el selector de Windows).
  3. Escribe el texto de TikTok de `TEXTO.md`. Pulsa **Customize for each network**: en YouTube cambia el
     texto por la descripción, el **Title** por el título (pulsa en el campo, Ctrl+A, escribe) y
     **Category = News & Politics**. Deja Short, Public y «Made for Kids» sin marcar.
  4. Menú junto a «Schedule Posts» → **Set Date and Time** → hoy, **7:00 PM** (Europe/Madrid) → Done →
     **Schedule Posts**. Comprueba en la cola que salen los dos a las 7:00 PM.
- Si una conexión caduca (Buffer avisa), ella vuelve a iniciar sesión; nunca le pidas contraseñas.

## Al terminar
Apunta en `mi-marca/ESTADO.md` el vídeo hecho y lo que comente en `mi-marca/ESTILO.md` («Aprendido»).
