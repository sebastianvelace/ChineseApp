# Mandarin audio

Static MP3s cover HSK 1–3, Everyday, lesson and review exercises, graded reading, grammar and pronunciation guides, the pinyin trainer, and checkpoint and mock listening prompts. The app uses the browser's Mandarin voice when available. Devices without a usable Mandarin voice play the bundled clips, including pronunciation-specific variants. A browser playback error displays a retry message.

The standalone `/prueba` route lets listeners compare the browser's Mandarin voice with Kokoro, [Qwen3-TTS Serena](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice) and [AISHELL-3](https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/vits.html#aishell3-chinese-multi-speaker-174-speakers). The Chinese text plays the browser voice. The other voice names play their own recordings. The comparison keeps the sources separate so a missing browser voice is reported directly.

The starter pack covers the landing, onboarding, and the first HSK 1 unit. The app warms this pack in the background. Other clips are fetched one at a time and cached in a separate service-worker cache for offline replay, including byte-range requests. The player can replay a cached clip after a shell update. A clip the device has never loaded needs a connection.

## Source and regeneration

The clips were generated with Hexgrad's [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) model, distributed under Apache 2.0, using its stock Mandarin voice `zf_001`. No reference recording was supplied. The [sherpa-onnx conversion](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html) calls this voice speaker 3. The model and engine are authoring tools. Only the MP3 files and their lookup catalog ship with Hanlu.

Download and unpack the full-precision model from the linked sherpa-onnx page. The archive used for this release has SHA-256 `b78e1ac42b852e839cceaafbe88f66806bf5860992d1d7b9a3f2ad1198427aed`. In a Python virtual environment, install `sherpa-onnx==2.0.3`, `numpy==2.5.5`, and `lameenc==1.8.1`. With the virtual environment activated, run these commands from the project root.

```sh
node --import tsx scripts/index-course-audio.mts > /tmp/hanlu-course-audio.json
python scripts/generate-course-audio.py /path/to/kokoro-multi-lang-v1_1 /tmp/hanlu-course-audio.json
node --import tsx scripts/index-course-audio.mts --publish-index
```

The inventory includes the exact text assembled at runtime for readers and checkpoints. The generator synthesizes with speaker 3 at 0.93× and uses the model's number, date and phone pronunciation rules. It writes mono MP3 at 32 kb/s. It resumes an interrupted batch by skipping completed files. Use `--workers` to set generation concurrency for available RAM and CPU cores. The index command verifies that the generated files match the inventory.

To add new material to the first unit, use `scripts/index-starter-audio.mts` followed by `scripts/generate-starter-audio.py` with FFmpeg available. The first unit keeps its own text-to-file catalog and uses MP3 at 48 kb/s. If replacing a published clip, use a new versioned path so existing cached responses remain valid. For a removed cue, delete the obsolete asset after confirming it is no longer in the source inventory.

## Pronunciation review

Technical coverage confirms that an MP3 exists and can play. Mandarin pronunciation, speaker-name delivery and tone changes still need review by a native or qualified speaker. Start with scored listening, the initial course units, and the contrasts in the pinyin trainer. For a reported course cue, look up the text in the JSON inventory to identify the corresponding asset. Isolated words with multiple dictionary readings have explicit variants in [the pronunciation overrides](../scripts/mandarin-pronunciations.json). The vocabulary UI passes the displayed pinyin to select the recording. Longer cues use the model's contextual pronunciation.

### First-unit checklist

Use the [text-to-file catalog](../public/audio/mandarin/starter-v2/index.json) to log any clip that needs a replacement. Check the isolated words in the lesson and then the same words in a full sentence. Start with:

| Clips | What to review |
|---|---|
| 你, 好, 你好 | Contrast the isolated tones with the connected greeting. |
| 不, 不客气, 对不起, 没关系 | Check tone changes, the neutral syllables, and whether the isolated and sentence versions sound natural. |
| 吗, 的, 谢谢, 你好吗？ | Check neutral tones and question intonation. |
| 李明, 王兰, both graded readings | Check name pronunciation, phrasing, and the pauses after speaker names. |

## How to source audio at scale

| Option | Best use | Cost of using it |
|---|---|---|
| Generate static clips with Kokoro | Draft an entire unit consistently, with no synthesis fee or credentials | The team must review outputs. Short isolated syllables, sandhi, neutral tones and homographs deserve particular attention. |
| Native recordings made with permission | Introductions, conversations, and difficult tone contrasts | Arrange one recording session with a Mandarin speaker. Browser recording is fine as a capture tool. Use a quiet room, agreed redistribution rights, and a script plus retakes. |
| Individual recordings from Wikimedia Commons | A reference or replacement for a specific word | Check the author, exact license, tone, and attribution for each clip. Coverage and style vary, especially for custom lesson sentences. [Example greeting](https://commons.wikimedia.org/wiki/File:Zh_n%C7%90_h%C7%8Eo.ogg) |
| Managed Mandarin text-to-speech | Batch alternative if blind checks favor its pronunciation | Requires an account, pricing and terms verification. Synthesize once from a script and keep the outputs locally. [Google Cloud Text-to-Speech](https://cloud.google.com/text-to-speech) |

Give the reviewer isolated words and the corresponding whole sentences. Record the expected pinyin with each correction and replace the flagged clips. The learner's microphone remains a separate part of speaking practice.
