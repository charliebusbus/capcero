# Lee un trabajo JSON y genera cada frase con LA voz guardada (clonando la muestra de referencia, que es
# una voz inventada con disenar.py, no la de una persona real). Lo lanza herramientas/voz-ia.mjs.
# Trabajo: { "ref_audio": "...wav", "ref_text": "...", "items": [ { "text": "...", "out": "...wav" } ] }
import json, sys, time
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel

trabajo = json.loads(open(sys.argv[1], encoding='utf-8').read())
modelo = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cuda:0',
                                       dtype=torch.bfloat16, attn_implementation='sdpa')
voz = modelo.create_voice_clone_prompt(ref_audio=trabajo['ref_audio'], ref_text=trabajo['ref_text'])
semilla = trabajo.get('seed', 1234)
for item in trabajo['items']:
    t = time.time()
    torch.manual_seed(semilla)  # misma semilla en cada frase: la voz suena igual de un vídeo a otro
    wavs, sr = modelo.generate_voice_clone(text=item['text'], language='Spanish', voice_clone_prompt=voz)
    sf.write(item['out'], wavs[0], sr)
    print(f"OK {item['out']} {len(wavs[0]) / sr:.1f}s en {time.time() - t:.0f}s", flush=True)
