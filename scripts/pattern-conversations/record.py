"""Assemble short conversation audio, reusing exact course turns and rendering missing turns locally."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
from functools import lru_cache

import numpy as np
import onnxruntime as ort
import torch
from misaki import en, espeak

PUBLIC = Path("public")
AUDIO = PUBLIC / "assets/audio/pattern-conversations"
INDEX = PUBLIC / "pattern-conversation-audio.json"
RATE = 24000
BYTES_PER_MS = 48
VOICE = {"male": "am_adam", "female": "af_bella"}


def load(file):
    return json.loads(file.read_text(encoding="utf-8-sig"))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def decode(file):
    return subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(file), "-ar", str(RATE),
                                    "-ac", "1", "-f", "s16le", "-"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", type=Path, required=True)
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()
    corpus = {}
    for name in ("pilot", "expansion-media", "supplement", "source-corpus"):
        for row in load(PUBLIC / (name + ".json"))["sentences"]:
            for voice, recording in row["recordings"].items():
                if recording.get("sha256") and recording.get("text", row["en"]) == row["en"]:
                    corpus.setdefault((row["en"], voice), recording)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    session = ort.InferenceSession(str(args.models / "kokoro-v1.0.int8.onnx"),
                                   sess_options=opts, providers=["CPUExecutionProvider"])
    vocabulary = load(args.models / "config.json")["vocab"]
    voices = {voice: torch.load(args.models / (name + ".pt"), map_location="cpu", weights_only=True).numpy()
              for voice, name in VOICE.items()}
    g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))

    @lru_cache(maxsize=1200)
    def part(text, voice):
        track = corpus.get((text, voice))
        if track:
            path = PUBLIC / track["path"]
            if path.is_file() and digest(path.read_bytes()) == track["sha256"]:
                raw = decode(path)
                limit = len(raw) // BYTES_PER_MS
                timed = [{k: word[k] for k in ("start_ms", "end_ms")} for word in track.get("words", [])
                         if 0 <= word["start_ms"] < word["end_ms"] <= limit]
                if len(timed) != len(text.split()):
                    timed = []
                return raw, timed, track["path"]
        phonemes = g2p(text)[0]
        tokens = [vocabulary[p] for p in phonemes if p in vocabulary]
        if not tokens or len(tokens) >= 510:
            raise ValueError(text)
        style = voices[voice][len(tokens) - 1].reshape(1, 256).astype(np.float32)
        waveform = session.run(None, {"tokens": np.array([[0, *tokens, 0]], dtype=np.int64),
                                      "style": style, "speed": np.array([0.96], dtype=np.float32)})[0]
        raw = (np.clip(waveform, -.99, .99) * 32767).astype("<i2").tobytes()
        assert len(raw) >= RATE // 6
        return raw, [], "kokoro"

    AUDIO.mkdir(parents=True, exist_ok=True)
    recordings = load(INDEX) if INDEX.exists() else {}
    dialogues = load(PUBLIC / "pattern-conversations.json")["dialogues"]
    completed = 0
    for dialogue in dialogues:
        key = dialogue["id"]
        signature = [[line["en"], line["voice"]] for line in dialogue["lines"]]
        previous = recordings.get(key, {})
        if previous.get("signature") == signature:
            previous_file = PUBLIC / previous["path"]
            if previous_file.is_file() and digest(previous_file.read_bytes()) == previous["sha256"]:
                continue
        parts = []
        turns = []
        sources = []
        position = 0
        gap = bytes(BYTES_PER_MS * 280)
        for text, voice in signature:
            raw, words, source = part(text, voice)
            start = round(position / BYTES_PER_MS)
            end = round((position + len(raw)) / BYTES_PER_MS)
            turns.append({"start_ms": start, "end_ms": end,
                          "words": [{"start_ms": start+w["start_ms"], "end_ms": start+w["end_ms"]} for w in words]})
            sources.append(source)
            parts.extend((raw, gap))
            position += len(raw) + len(gap)
        with tempfile.TemporaryDirectory(dir=AUDIO) as temp:
            clip = Path(temp) / "mix.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1",
                            "-i", "-", "-c:a", "libmp3lame", "-b:a", "48k", str(clip)],
                           input=b"".join(parts[:-1]), check=True)
            duration = round(len(decode(clip)) / BYTES_PER_MS)
            if abs(duration-turns[-1]["end_ms"]) > 2:
                raise ValueError((key, duration, turns))
            data = clip.read_bytes()
        sha = digest(data)
        file = AUDIO / (key+"-"+sha[:12]+".mp3")
        file.write_bytes(data)
        recordings[key] = {"path": file.relative_to(PUBLIC).as_posix(), "sha256": sha, "duration_ms": duration,
                           "title": dialogue["en"].strip().rstrip(".!?") + ".", "signature": signature,
                           "turns": turns, "sources": sources, "auditory_review": "pending"}
        completed += 1
        if completed % 12 == 0 or completed == args.limit:
            INDEX.write_text(json.dumps(recordings, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8", newline="\n")
            print(f"{completed} rendered, {len(recordings)} recorded", flush=True)
        if completed == args.limit:
            break
    INDEX.write_text(json.dumps(recordings, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8", newline="\n")
    print(f"Recorded {len(recordings)} short conversations", flush=True)


if __name__ == "__main__":
    main()
