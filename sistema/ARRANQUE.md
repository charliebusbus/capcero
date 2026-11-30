# Arranque: la primera conversación

Se hace una sola vez. Objetivo: dejar el sistema instalado, comprobado y ajustado a la persona.
Habla en sencillo y **una pregunta cada vez**: espera la respuesta antes de la siguiente.

## Paso 1. Saludo y plan (un mensaje corto)

Dile, con tus palabras, algo así: «Hola. Primero voy a instalar lo que hace falta (es gratis y tarda unos
minutos). Después haremos un vídeo de prueba y te haré unas preguntas sobre tu estilo. Al final te
pediré capturas de 3 a 5 reels que te gusten.»

## Paso 2. Instalar

1. `node herramientas/comprobar.mjs`. Si Node no existe todavía, la orden fallará: es normal.
2. Si falta algo, lanza el instalador:
   - Windows: `powershell -ExecutionPolicy Bypass -File instalar.ps1`
   - Mac: `bash instalar.sh`
   Avisa antes: «Voy a instalar Node.js, ffmpeg y eSpeak NG, que son gratis, y a bajar la voz (unos 400 MB).
   Puede que Windows te pida permiso en una ventana: dale a Sí.»
3. Si Windows pide reiniciar la ventana para que se vean los programas nuevos, vuelve a lanzar
   `comprobar.mjs`; las herramientas ya buscan los programas en sus carpetas aunque el PATH no se haya
   actualizado.
4. Si algo falla, lee el error y arréglalo tú. A ella solo le pides lo que no puedes hacer (por ejemplo,
   aceptar una ventana de permisos).
   Si no hay forma, dile en una frase qué falla y qué puede probar (por ejemplo, reiniciar el ordenador
   y volver a abrir la carpeta).

## Paso 3. Vídeo de prueba (comprueba que todo funciona)

1. Avisa: «Voy a hacer un vídeo de prueba de 20 segundos. El ordenador irá lento unos minutos. ¿Te va bien
   ahora?» Espera su sí.
2. `node herramientas/nuevo-video.mjs prueba "Prueba del sistema"`, y luego en `videos/prueba`:
   `voice`, `check`, `render` y `revisar.mjs` (ver la tabla de AGENTS.md).
3. Si `revisar.mjs` da FALLA, arréglalo antes de seguir. En este vídeo es normal un AVISO de duración (dura
   19 s y los de verdad, 25 o más): no hay que tocarlo. Cuando pase, dile dónde está el vídeo
   (`videos/prueba/out/video.mp4`) para que lo vea.

## Paso 4. Preguntas de estilo (una cada vez)

1. **Tema:** ¿De qué va tu cuenta y a quién quieres llegar? (Ejemplo: «recetas rápidas para gente que
   trabaja», «finanzas para autónomos».)
2. **Objetivo:** ¿Qué quieres que haga quien te ve? (Seguirte, escribirte, comprarte algo, ir a tu web.)
3. **Tono:** ¿Cercano, serio o con humor? ¿Tuteas o hablas de usted? ¿Español de España o de otro país?
4. **Tu cara:** ¿Quieres salir en los vídeos (una foto tuya al final, con tu @) o prefieres que no?
   Si sí, que te pase una foto con fondo liso; la guardas en `mi-marca/` y no la subes a ningún sitio.
5. **Voz:** tres opciones. Explícalas así:
   - **Voz del ordenador, gratis.** Genera una muestra corta con cada voz en español (`em_alex`,
     `em_santa`, `ef_dora`) con `node herramientas/roo.mjs say "Hola, esta es mi voz" --voice em_alex
     --out mi-marca/muestra-em_alex.wav` y ábrele las muestras para que las escuche y elija.
   - **Su propia voz.** Graba con el móvil, en un sitio sin eco, leyendo el guion tal cual. Gratis y la más
     personal. Lo explica `METODO.md`, paso 3.
   - **ElevenLabs** (de pago, en su cuenta; la que mejor suena). Solo si ya la tiene o la quiere. Tú le
     creas el archivo `.env` en la raíz con la línea `ELEVENLABS_API_KEY=` y le dices que pegue su clave
     detrás del `=` (la saca en elevenlabs.io > Developers > API Keys, con permiso de «Text to Speech»).
     Nunca le pidas la clave en el chat. Que elija una voz de su biblioteca de ElevenLabs que tenga derecho
     a usar y te pase su id. La voz la pide `herramientas/voz-elevenlabs.mjs` (ver `METODO.md`, paso 3).
   Guarda la elección en `mi-marca/voz.json` (por ejemplo `"em_alex"`, o
   `{ "provider": "recording", "src": "assets/narracion.m4a" }`, o
   `{ "provider": "elevenlabs", "id": "<id>", "model": "eleven_multilingual_v2" }`).
6. **Colores:** ¿Tienes colores o logo de marca? Si no, propón tú una paleta oscura con un color fuerte
   (como la de `plantilla/marca-ejemplo.json`). Vale una captura de su perfil para sacar los colores.
7. **Datos propios:** ¿Qué te ha pasado a ti que pueda servir de gancho? (Cifras reales, resultados,
   errores.) Solo se usan si son ciertos.

## Paso 5. Capturas de reels de referencia

Pídelo así: «Pásame capturas de 3 a 5 reels de tu tema que te gusten o que funcionen mucho. De cada
uno, dos capturas: el primer segundo y un momento del medio. Y, si puedes, una con los números (vistas,
me gusta). **Capturas, no vídeos**: los vídeos gastan muchísimo más de tu plan.» Puede arrastrarlas al
chat o guardarlas en `mi-marca/referencias/` y decírtelo.

De cada referencia apunta en `mi-marca/REFERENCIAS.md`:
- el gancho (la primera frase o el texto del primer segundo);
- qué se ve en el primer fotograma y cómo de lleno está;
- el tipo de imagen (persona, dibujo, pantalla, objeto real), los colores y el sitio de los subtítulos;
- lo que se puede copiar (el método) y lo que no (su marca, sus frases, su cara).

**Para sacar el estilo de las capturas:** apunta el color de fondo, el color fuerte (el de lo importante,
en hex), dónde van los subtítulos y cuántas cosas hay a la vez en pantalla, y pásalo a `marca.json`.

**No copies nada tal cual de otra cuenta.** Se aprende la forma, no el contenido.

## Paso 6. Guardar el estilo

Escribe `mi-marca/ESTILO.md` con este orden:
1. Tema, público y objetivo (de sus palabras).
2. Tono y palabras: cómo habla, qué palabras evita (nada técnico que su público no use).
3. Imagen: colores, tipo de escenas, si sale su cara.
4. Voz elegida.
5. Lo que sale de las referencias (3-5 reglas concretas).
6. Sus datos reales para ganchos.
7. «Aprendido»: vacío al principio; aquí van sus comentarios de cada vídeo publicado.

Escribe `mi-marca/marca.json` con sus colores (mismo formato que `plantilla/marca-ejemplo.json`; el color
fuerte va en `accent` y en `caption.active`). Si pasó capturas, sácalo de ellas.
Crea `mi-marca/ESTADO.md` con la fecha y «Arranque hecho».

## Paso 7. Primer vídeo de verdad

Propón 3 temas para su primer vídeo, cada uno en una línea con su gancho, y que elija uno. Después sigue
`METODO.md`. Recomiéndale hacerlo en una conversación nueva si esta ya va larga.
