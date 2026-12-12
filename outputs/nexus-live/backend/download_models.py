"""One-time setup helper. The app itself never downloads models."""
from pathlib import Path
import urllib.request
from huggingface_hub import snapshot_download

workspace=Path(__file__).resolve().parents[3]
models=workspace/'work/voice-models';models.mkdir(parents=True,exist_ok=True)
for name,release in [('kokoro-v1.0.int8.onnx','model-files-v1.0'),('voices-v1.0.bin','model-files-v1.1')]:
    target=models/name
    if not target.exists():
        print('Downloading',name,flush=True)
        urllib.request.urlretrieve(f'https://github.com/thewh1teagle/kokoro-onnx/releases/download/{release}/{name}',target)
target=models/'faster-whisper-base.en'
if not (target/'model.bin').exists():
    snapshot_download('Systran/faster-whisper-base.en',local_dir=str(target),allow_patterns=['*.bin','*.json','*.txt'])
print('Local voice and transcription models are ready.')
