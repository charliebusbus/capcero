# CapCero

![CapCero: cero euros y cero edición](.github/capcero.png)

**Cero euros y cero edición.** Un sistema para hacer **vídeos cortos verticales** (TikTok, Reels, Shorts) con inteligencia artificial,
en tu ordenador, sobre tu tema y con tu estilo. **No hace falta saber programar:** se lo das a tu
asistente de IA, él lo instala y lo adapta a ti, y tú solo contestas sus preguntas.

Qué hace:
- Escribe el guion contigo (y no gasta nada hasta que le das el OK).
- Le pone voz: una voz gratis del ordenador, **tu propia voz** grabada con el móvil, o una voz de **tu
  cuenta de ElevenLabs** a calidad de redes.
- Dibuja y anima cada escena con un motor de vídeo que funciona en tu ordenador.
- **Revisa el vídeo antes de dártelo:** volumen de redes, ritmo de la voz, silencios que lo hacen lento,
  cambios de imagen, la primera palabra…
- Te hace la **portada** con el título legible en el perfil.
- Te deja el texto del post. **Publicas tú**, a mano.

## Lo que necesitas

- Un ordenador con **Windows 10 u 11**, con 8 GB de memoria o más y unos 2 GB libres.
- **Claude** (plan Pro o superior), con la app de escritorio, pestaña **Code**.
- Internet la primera vez (se bajan unos 500 MB). Todo lo que se instala es gratis.
- Opcional: una cuenta de **ElevenLabs** si quieres esa voz (pones tu propia clave; los créditos son tuyos).

## Cómo se empieza

1. Abre la app de Claude, pestaña **Code**, y elige como
   carpeta de trabajo tu carpeta **Documentos**.
2. Pega este mensaje:

```
Clona este repositorio en Documentos/sistema-videos, léelo y móntamelo: https://github.com/charliebusbus/capcero
No sé programar, así que háblame en sencillo.
```

3. Tu asistente instala lo que falta (Node.js, ffmpeg y eSpeak NG), hace un vídeo de prueba y te hace
   unas preguntas de tu estilo, de una en una. Te pedirá permiso para ejecutar cosas: dale a **Permitir**.

Para cada vídeo nuevo: abre la carpeta **sistema-videos** en tu asistente, conversación nueva, y escribe
«Quiero el siguiente vídeo».

## Probado en

Windows 11 con Claude Code (30-11-2026): clonar el repositorio, instalarlo, el vídeo de prueba con la voz gratis y con una voz de ElevenLabs, la revisión y la portada. En un ordenador que ya tenía Node.js. Mac, Codex y Gemini: sin probar todavía.

## Lo que no hace

- No publica por ti ni se conecta a tus redes.
- No graba vídeo real ni pone caras de nadie: hace vídeos animados (con tu foto, si quieres).
- No promete vistas. Lo que hace es que cada vídeo salga revisado y que midas para mejorar el siguiente.

## Licencias

El motor de vídeo es [explainroo](https://github.com/vincentsch/explainroo) (licencia MIT), con algunos
cambios propios (`motor/CAMBIOS-SOBRE-EXPLAINROO.diff`). Los efectos de sonido son de Kenney.nl (CC0,
dominio público). Detalle en `LICENCIAS.md`. Puedes usarlo gratis para tus vídeos, también si ganas
dinero con ellos; lo que no se puede es venderlo como producto tuyo.

CapCero no tiene nada que ver con CapCut ni con su empresa: el nombre es un guiño.
