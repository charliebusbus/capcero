# Voz IA propia (Qwen3-TTS, gratis, en tu ordenador)

Una voz inventada (no copia a nadie), creada desde una descripción y guardada para siempre. Necesita una
tarjeta gráfica NVIDIA (unos 8 GB) y ~10 GB de disco. Modelo: Qwen3-TTS (licencia Apache 2.0, uso comercial).

## Instalar (una vez; lo hace el asistente)
El entorno va FUERA de OneDrive (pesa varios GB), en `%LOCALAPPDATA%\capcero-voz`:

```
python -m pip install --user uv
set UV_PYTHON_INSTALL_DIR=%LOCALAPPDATA%\capcero-python
uv venv --python 3.12 %LOCALAPPDATA%\capcero-voz
uv pip install --python %LOCALAPPDATA%\capcero-voz\Scripts\python.exe -U qwen-tts soundfile
uv pip install --python %LOCALAPPDATA%\capcero-voz\Scripts\python.exe --reinstall-package torch --reinstall-package torchaudio torch torchaudio --index-url https://download.pytorch.org/whl/cu130
```
Ojo: `qwen-tts` instala PyTorch sin tarjeta gráfica; por eso el último paso lo reinstala con CUDA.
Comprobar: `python -c "import torch;print(torch.cuda.is_available())"` → `True`.
Los modelos (~4,5 GB cada uno) se bajan solos la primera vez a `~/.cache/huggingface`.

## Crear voces nuevas
Describe la voz en `voces.json` y lanza `disenar.py [nombre]`: deja muestras en `mi-marca/voces-ia/`.

## Elegir la voz
Copia la muestra elegida a `mi-marca/voz-ia/referencia.wav` y su texto a `referencia.txt`, y pon
`mi-marca/voz.json` = `{ "provider": "qwen", "ref": "voz-ia/referencia.wav" }`.

## Usarla en un vídeo
`node herramientas/voz-ia.mjs videos/<nombre>` → `node herramientas/roo.mjs voice videos/<nombre>`.
