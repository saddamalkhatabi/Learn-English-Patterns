"""Record contextual purposes in Bella's course voice and pack each pattern."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from kokoro import KPipeline
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.media-tools/scripts/upstream'))
import generate_audio

BYTES_PER_MS = 48  # 24 kHz mono, signed 16-bit PCM


def pcm(path):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-ar', '24000', '-ac', '1', '-f', 's16le', '-'])


def record_group(group, pipeline, scratch, output):
    parts, entries = [], []
    gap = bytes(400 * BYTES_PER_MS)
    offset = 0
    for cue in group['cues']:
        clip = scratch / (cue['id'] + '.mp3')
        generate_audio.write_clip(pipeline, 'am_adam' if cue.get('voice') == 'male' else 'af_bella', cue['text'], clip)
        speech = pcm(clip)
        if len(speech) < 350 * BYTES_PER_MS:
            raise ValueError(f"Unexpectedly short speech: {cue['id']}")
        start, end = round(offset / BYTES_PER_MS), round((offset + len(speech)) / BYTES_PER_MS)
        entries.append((cue, start, end))
        parts.extend((speech, gap))
        offset += len(speech) + len(gap)
    packed = scratch / f"pattern-{group['pattern']}.mp3"
    subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-q:a', '5', str(packed)], input=b''.join(parts[:-1]), check=True)
    duration = round(len(pcm(packed)) / BYTES_PER_MS)
    if abs(duration - entries[-1][2]) > 2:
        raise ValueError(f"Unexpected duration after packing pattern {group['pattern']}")
    data = packed.read_bytes()
    digest = sha256(data).hexdigest()
    path = f"assets/audio/course-purposes/pattern-{group['pattern']}-{digest[:12]}.mp3"
    (output / path).write_bytes(data)
    return {cue['id']: dict(text=cue['text'], voice_id='am_adam' if cue.get('voice') == 'male' else 'af_bella', path=path, sha256=digest,
                            duration_ms=duration, start_ms=start, end_ms=min(duration, end))
            for cue, start, end in entries}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shard-index', type=int, required=True)
    parser.add_argument('--shard-count', type=int, required=True)
    parser.add_argument('--output-dir', type=Path, required=True)
    args = parser.parse_args()
    if not 0 <= args.shard_index < args.shard_count:
        parser.error('shard-index must be within shard-count')
    groups = json.loads(subprocess.check_output(['node', 'scripts/course-purpose-recording-plan.cjs', '--pending'], cwd=ROOT))
    selected = groups[args.shard_index::args.shard_count]
    args.output_dir.joinpath('assets/audio/course-purposes').mkdir(parents=True, exist_ok=True)
    result = {}
    if selected:
        torch.set_num_threads(2)
        pipeline = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M', device='cpu')
        with tempfile.TemporaryDirectory() as scratch:
            generate_audio.ROOT = Path(scratch)
            for group in selected:
                result.update(record_group(group, pipeline, Path(scratch), args.output_dir))
                print(f"Recorded {len(group['cues'])} purposes for pattern {group['pattern']}", flush=True)
    (args.output_dir / 'course-purpose-audio.json').write_text(json.dumps(result, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
