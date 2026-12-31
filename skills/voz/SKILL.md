---
name: voz
description: Creates realistic voice audio (text to speech) on the user's own computer, in more than 60 languages, with the most used open models - VoxCPM2, Chatterbox, Supertonic, Kokoro and Piper. It asks for the language or languages, picks the most natural model the computer can run, lets the user choose the voice by ear, checks every take with Whisper and exports MP3, WAV, FLAC or OGG. Use it when the user types /voz or asks for a voice-over, a narration, a dubbing, spoken phrases for an app or a synthetic voice in one or several languages. Not for transcribing audio or for music.
license: MIT. The models it downloads have their own licences
metadata:
  collection: miuraskills
  title: /voz
  headline: "crea voces realistas en tu ordenador y en más de 60 idiomas"
  headline-en: "make realistic voices on your computer in over 60 languages"
  headline-ar: "أنشئ أصواتًا واقعية على حاسوبك بأكثر من 60 لغة"
  summary: Te pregunta en qué idiomas quieres los audios y crea voces que suenan naturales en tu propio ordenador, con modelos abiertos.
  summary-en: Asks which languages you want and makes natural-sounding voices on your own computer, with open models.
  summary-ar: "تسألك عن اللغات التي تريدها وتنشئ أصواتًا طبيعية على حاسوبك، بنماذج مفتوحة."
  tags: voz, audio, idiomas
  date: 2026-12-31
  example: example.mp4
  example-alt: "Un vídeo pregunta en qué idiomas quieres que hable tu proyecto. Alguien pide a /voz el saludo de su web, elige cinco idiomas y se oye el mismo saludo en español, inglés, francés, árabe y japonés. Después elige una voz entre tres, y cada audio se compara con el texto para comprobar que se entiende."
  example-alt-en: "A video asks which languages your project should speak. Someone asks /voz for the greeting of their website, picks five languages, and the same greeting is heard in Spanish, English, French, Arabic and Japanese. Then they choose one voice out of three, and each audio is compared with the text to check that it is clear."
  example-alt-ar: "فيديو يسأل: بأي لغات تريد أن يتحدث مشروعك؟ يطلب شخص من voz تحية موقعه ويختار خمس لغات، فتُسمع التحية نفسها بالإسبانية والإنجليزية والفرنسية والعربية واليابانية. ثم يختار صوتًا من ثلاثة، ويُقارن كل مقطع بالنص للتحقق من أنه مفهوم."
---

# /voz

Part of [miuraskills](https://nandomunoz.com/miuraskills/), a collection of skills for AI agents.

Turn text into speech that sounds like a person, in the languages the user wants. Everything runs on their computer: the only connection is to download the programs and the models the first time.

Speak Spanish with the user unless they ask for another language. The options and messages of the script are in Spanish; use them as they are.

`S` is the folder of this skill. Every command starts like this, written below as `voz`:

```sh
uv run --no-project --python 3.12 S/scripts/voz.py
```

It needs [uv](https://docs.astral.sh/uv/), which brings its own Python. If it is missing, say how to install it and ask before doing it. Nothing else is needed, not even FFmpeg.

## 1. Ask for the languages

Always the first question, unless what they wrote after `/voz` already answers it: **in which language or languages do they want the audio?** Use the question dialog of your harness (`AskUserQuestion` in Claude Code, `request_user_input` in Codex, `ask_user` in Gemini CLI, `question` in OpenCode), with several answers allowed, and wait. Without one, ask in the chat. Offer the likely ones, such as Spanish from Spain, American English, French or the languages of the project, and say that they can write any other.

In the same round, ask only what you do not know yet:

- **The text.** They can give it, point to a file, or ask you to write it. If it is in one language and they want several, translate it yourself and show the translations before generating.
- **The accent**, when it changes the result: Spain, Mexico or Argentina; United States or United Kingdom; Brazil or Portugal.
- **The voice**: woman or man, and the tone.
- **Commercial use**, only if the language has no voice without that limit (step 2).

## 2. See what this computer can do

`voz equipo` shows the graphics card, the free disk and which models fit. `voz idiomas es-ES ja` shows the models and voices for each language, the most natural first; without codes, it lists every language.

| Model | Needs | Good for |
| --- | --- | --- |
| `voxcpm` | NVIDIA, 8 GB | The most natural. 30 languages. Invents a voice from a description and imitates a sample |
| `chatterbox` | NVIDIA, 6 GB | Spanish with a real accent from Spain. 23 languages, but outside Spanish from Spain and English it needs a sample. No longer maintained by its authors |
| `supertonic` | CPU | The first choice without a graphics card. 31 languages, ten voices |
| `kokoro` | CPU | English above all; also Spanish, French, Italian, Hindi and Brazilian Portuguese |
| `piper` | CPU | The widest without a card: more than 50 languages. Simpler voices, with clear regional accents |
| `omnivoice` | NVIDIA, 6 GB | 600 languages. Its licence forbids commercial use |

Take the first model of the list unless there is a reason not to. Tell the user in one line which one you will use and how much it downloads, and get their yes before the first download of a model over 2 GB.

Be honest about the limits. Without an NVIDIA card the voices are good, not indistinguishable from a person: say so. If a language only works with a card or without commercial use, say it before starting. The script refuses voices that forbid commercial use or do not state their licence, unless you add `--no-comercial`: add it only when the user has said that the use is not commercial.

## 3. Let them choose by ear

You cannot hear the result, so the voice is their choice. For each language, make a short sample (one or two sentences of their own text) with two or three voices, from different models if there are, and give them the paths. For Spanish from Spain on a computer without a card, include `es_ES-sharvard-medium#F` or `es_ES-davefx-medium` from Piper: theirs is the clearest accent. Supertonic also tells the z from the s; Kokoro hardly does, so it sounds less like Spain.

Skip this step if they already named a voice, asked for it to be quick, or it is a single short phrase. Then use the first voice and say that there are others.

## 4. Generate

Write a script in JSON, next to the audio, and run `voz crear guion.json <folder>`:

```json
{
  "formato": "mp3",
  "frases": [
    { "id": "es/bienvenida", "idioma": "es-ES", "texto": "Hola, me alegro de verte." },
    { "id": "en/welcome", "idioma": "en-US", "texto": "Hi, it's good to see you.", "motor": "kokoro", "voz": "af_heart" }
  ]
}
```

| Field | What it does |
| --- | --- |
| `id` | The path of the file, without extension |
| `idioma` | Language and, if it matters, country: `es-ES`, `pt-BR`, `ja` |
| `motor`, `voz` | From `voz idiomas`. Without them, it takes the first |
| `formato` | `mp3` (default), `wav`, `flac` or `ogg` |
| `velocidad` | 0.7 to 1.5. Not in `voxcpm` or `chatterbox` |
| `ref`, `ref_texto` | A sample of 5 to 15 seconds to imitate, and what it says. GPU models only |
| `descripcion` | A voice described in English. `voxcpm` only |
| `tomas` | Takes per phrase with the GPU models: 3 by default. Top level only |

What is set at the top level applies to every phrase. Keep each phrase under a paragraph, and split a long text into several.

It takes from seconds to minutes per phrase, depending on the computer: run it in the background if there are many. Never run two `voz` commands at once: they would compete for the memory.

### Text that sounds natural

- Write as people talk: short sentences and real punctuation. The commas are the breathing.
- Write numbers, dates, abbreviations and symbols in words: "tres de mayo", "por ciento".
- Spell foreign names and acronyms the way they are said in that language, if they come out wrong.
- In Arabic and Hebrew, add the vowel marks to the words that are read wrong.
- Read each text in its own language: an English voice reading Spanish does not sound real.

## 5. A voice of their own

- **Invented** (`voxcpm`): write `{"nombre", "idioma", "texto", "descripcion"}` in a JSON and run `voz disenar pedido.json <folder>`. It makes four samples. The user picks one, and it goes in `ref`, with its text in `ref_texto`, so that every phrase has the same voice. Write the description in English: age, gender, accent, tone and pace.
- **Imitated**: only the voice of the user, or of someone who has given permission for this. Ask before the first time. Do not imitate a public figure or anyone who has not agreed, and do not make audio meant to pass as a real person.

## 6. Check and deliver

Whisper listens to each take, the script keeps the best one and repeats those below 90 %. It leaves the details in `voces.json`. For each phrase marked `ESCUCHAR`, compare what it heard with the text:

- If words are missing or changed, rewrite that phrase or try another voice, and generate only that one: a script with the failed phrases and the same folder. It replaces `voces.json`, so give it a folder of its own if the report matters.
- If the difference is only in the spelling, it is fine. In less common languages Whisper makes more mistakes than the voice.

A high score means that it is understood, not that it sounds good. Say so, and ask the user to listen before publishing.

Finish with the files, the voice of each one and what its licence asks for:

- CC BY and CC BY-SA: credit the voice where the audio is published. Give them the line, ready to paste.
- Supertonic (OpenRAIL-M): say that the audio is generated by a machine, and respect its list of forbidden uses.
- Chatterbox: the audio has an inaudible watermark that identifies it as synthetic.

The programs and models stay in `~/.cache/miuraskills/voz` (or in `VOZ_CASA`). Deleting that folder uninstalls everything.
