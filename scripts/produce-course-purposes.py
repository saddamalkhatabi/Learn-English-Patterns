"""Record missing contextual lesson purposes with the course's Bella voice."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from kokoro import KPipeline
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / ".media-tools/scripts/upstream"))
import generate_audio


def main():
    public = ROOT / "public"
    registry = public / "training-audio.json"
    recordings = json.loads(registry.read_text(encoding="utf-8"))
    cues = json.loads(subprocess.check_output(["node", "scripts/course-example-cues.cjs"], cwd=ROOT))
    missing = {key: text for key, text in cues.items() if recordings.get(key, {}).get("text") != text}
    if not missing:
        print("All contextual course cues are already recorded.")
        return
    torch.set_num_threads(2)
    voice = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
    with tempfile.TemporaryDirectory() as temp:
        generate_audio.ROOT = Path(temp)
        for key, text in missing.items():
            clip = Path(temp) / (key + ".mp3")
            generate_audio.write_clip(voice, "af_bella", text, clip)
            data = clip.read_bytes()
            pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(clip),
                                           "-f", "s16le", "-ac", "1", "-ar", "24000", "-"])
            duration = round(len(pcm) / 48)
            if not 650 <= duration <= 14000:
                raise ValueError(f"Unexpected voice duration for {key}: {duration} ms")
            digest = sha256(data).hexdigest()
            path = f"assets/audio/training-{key}-{digest[:12]}.mp3"
            (public / path).write_bytes(data)
            recordings[key] = {"path": path, "sha256": digest, "duration_ms": duration, "text": text}
            print(f"Recorded {key} ({duration} ms)", flush=True)
    registry.write_text(json.dumps(recordings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
