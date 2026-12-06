"""Render the versioned Mandarin starter catalog from a local Kokoro model."""

import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
import sherpa_onnx


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_dir", type=Path, help="Unpacked kokoro-multi-lang-v1_1 directory")
    args = parser.parse_args()
    model = args.model_dir.resolve()
    output = Path(__file__).resolve().parents[1] / "public/audio/mandarin/starter-v2"
    catalog = json.loads((output / "index.json").read_text(encoding="utf-8"))
    config = sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=str(model / "model.onnx"),
                voices=str(model / "voices.bin"),
                tokens=str(model / "tokens.txt"),
                lexicon=",".join(str(model / name) for name in ("lexicon-us-en.txt", "lexicon-zh.txt")),
            ),
            num_threads=2,
        ),
    )
    if not config.validate():
        raise SystemExit("Expected the unpacked Kokoro v1.1 Mandarin model")
    tts = sherpa_onnx.OfflineTts(config)

    with tempfile.TemporaryDirectory(dir=output) as work:
        tmp = Path(work)
        for text, filename in catalog.items():
            # sherpa's speaker 3 is Kokoro's Mandarin voice zf_001.
            result = tts.generate(text, sid=3, speed=0.93)
            samples = np.asarray(result.samples)
            if not samples.size or not np.isfinite(samples).all() or np.max(np.abs(samples)) < 0.05:
                raise ValueError(f"Silent or invalid audio for {text}")
            pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
            source = tmp / "clip.wav"
            with wave.open(str(source), "wb") as wav:
                wav.setparams((1, 2, result.sample_rate, 0, "NONE", "not compressed"))
                wav.writeframes(pcm.tobytes())
            subprocess.run(
                ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(source),
                 "-c:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", str(tmp / filename)],
                check=True,
            )
            print(f"{filename} · {samples.size / result.sample_rate:.2f}s")
        for filename in catalog.values():
            (tmp / filename).replace(output / filename)


if __name__ == "__main__":
    main()
