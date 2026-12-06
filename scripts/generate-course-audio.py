"""Render the course audio inventory with a local Kokoro model and MP3 encoder."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from functools import partial
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import lameenc
import numpy as np
import sherpa_onnx


def load_voice(model: Path, overrides: Path) -> sherpa_onnx.OfflineTts:
    lexicons = [model / "lexicon-us-en.txt", model / "lexicon-zh.txt", overrides]
    config = sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=str(model / "model.onnx"),
                voices=str(model / "voices.bin"),
                tokens=str(model / "tokens.txt"),
                lexicon=",".join(map(str, lexicons)),
            ),
            num_threads=1,
        ),
        rule_fsts=",".join(str(model / name) for name in ("date-zh.fst", "phone-zh.fst", "number-zh.fst")),
    )
    if not config.validate():
        raise ValueError("Expected the unpacked Kokoro v1.1 Mandarin model")
    return sherpa_onnx.OfflineTts(config)


def render(tts: sherpa_onnx.OfflineTts, aliases: dict[str, str], task: tuple[Path, str]) -> str | None:
    target, cue = task
    result = tts.generate(aliases.get(cue, cue), sid=3, speed=0.93)
    samples = np.asarray(result.samples)
    if not samples.size or not np.isfinite(samples).all() or np.max(np.abs(samples)) < 0.05:
        return f"{target.name}: silent or invalid audio for {cue!r}"
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(32)
    encoder.set_in_sample_rate(result.sample_rate)
    encoder.set_channels(1)
    encoder.set_quality(3)
    mp3 = encoder.encode(pcm.tobytes()) + encoder.flush()
    temporary = target.with_suffix(".tmp")
    temporary.write_bytes(mp3)
    temporary.replace(target)
    return None


def write_overrides(output: Path, model: Path) -> dict[str, str]:
    """Use synthetic Han aliases so an isolated syllable gets the requested phones."""
    source = Path(__file__).with_name("mandarin-pronunciations.json")
    overrides = json.loads(source.read_text(encoding="utf-8"))
    stock = {line.split(" ", 1)[0] for line in (model / "lexicon-zh.txt").read_text(encoding="utf-8").splitlines()}
    aliases = {}
    rows = []
    symbols = (chr(code) for code in range(0x4DBF, 0x4D00, -1) if chr(code) not in stock)
    for text, readings in overrides.items():
        for pinyin, phones in readings.items():
            symbol = next(symbols)
            aliases[f"{text}\0{pinyin}"] = symbol
            rows.append(f"{symbol} {phones}\n")
    output.write_text("".join(rows), encoding="utf-8")
    return aliases


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_dir", type=Path)
    parser.add_argument("inventory", type=Path)
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()
    output = Path(__file__).resolve().parents[1] / "public/audio/mandarin/course-v1"
    output.mkdir(parents=True, exist_ok=True)
    inventory = json.loads(args.inventory.read_text(encoding="utf-8"))
    pending = [(output / f"{key}.mp3", text) for key, text in inventory.items()
               if not (output / f"{key}.mp3").is_file()]
    print(f"Generating {len(pending)} of {len(inventory)} clips", flush=True)
    if not pending:
        return
    failures = []
    with TemporaryDirectory() as temporary:
        overrides = Path(temporary) / "pronunciations.txt"
        aliases = write_overrides(overrides, args.model_dir)
        voice = load_voice(args.model_dir, overrides)
        with ThreadPoolExecutor(args.workers) as pool:
            try:
                for done, error in enumerate(pool.map(partial(render, voice, aliases), pending), 1):
                    if error:
                        failures.append(error)
                    if done % 100 == 0 or done == len(pending):
                        print(f"Generated {done}/{len(pending)}", flush=True)
            except KeyboardInterrupt:
                pool.shutdown(cancel_futures=True)
                raise
    if failures:
        raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main()
