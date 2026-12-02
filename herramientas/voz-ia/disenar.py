# Crea voces NUEVAS (inventadas, no copian a nadie) a partir de una descripción, con Qwen3-TTS VoiceDesign.
# Cada voz sale como muestra en mi-marca/voces-ia/<nombre>.wav con el texto de muestra.
# La que se elija se guarda como referencia y la usa voz-ia.mjs en todos los vídeos.
# Uso (lo lanza Claude): <python del entorno> herramientas/voz-ia/disenar.py
import json, sys, time
from pathlib import Path
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'mi-marca' / 'voces-ia'
SALIDA.mkdir(parents=True, exist_ok=True)

TEXTO = ('Esto que te voy a contar ha pasado hoy y casi nadie se ha enterado. '
         'Un pequeño pueblo ha encontrado algo bajo sus calles que nadie esperaba. Y lo mejor viene al final, quédate.')

VOCES = json.loads((Path(__file__).parent / 'voces.json').read_text(encoding='utf-8'))
solo = sys.argv[1:]

modelo = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cuda:0',
                                       dtype=torch.bfloat16, attn_implementation='sdpa')
for nombre, descripcion in VOCES.items():
    if solo and nombre not in solo:
        continue
    t = time.time()
    wavs, sr = modelo.generate_voice_design(text=TEXTO, language='Spanish', instruct=descripcion)
    destino = SALIDA / f'{nombre}.wav'
    sf.write(destino, wavs[0], sr)
    (SALIDA / f'{nombre}.txt').write_text(TEXTO, encoding='utf-8')
    print(f'{nombre}: {destino} ({len(wavs[0]) / sr:.1f} s de audio en {time.time() - t:.0f} s)', flush=True)
