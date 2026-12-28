# /video: make explainer videos with your AI agent

Turns an idea, a text or a website into an animated video, under a minute and a half, that explains one thing.

## How to use it

/video makes a short animated video that explains one thing. Type /video and the subject, for example “/video why a steel ship floats”. You can also give it a text, a file or a web address. When it finishes, it tells you where the video is.

## Example video

[A video asks why a steel ship floats. A screw sinks and a ship does not; the ship pushes water away and that water pushes it up. A kilo of steel sinks as a ball and floats as a bowl.](https://nandomunoz.com/miuraskills/skills/video/example-en.mp4)

Why does a steel ship float, when a screw sinks? Both are made of steel. The screw goes to the bottom. The ship doesn't. The ship pushes water aside to make room. That water pushes it up. And it goes down until the two forces are equal. A kilo of steel shaped like a ball moves very little water, and it sinks. Shaped like a bowl, it moves one litre, and it floats. If it weighs more than the water it can move, it sinks. If it only has to move as much water as it weighs, it floats. Don't just look at how much it weighs. Look at how much water it moves.

## Prompt to install it

````text
Install the "video" skill for me.

1. Create a folder called video inside your skills folder. In Claude Code it is ~/.claude/skills/video/; in another agent, use its equivalent. If it already exists, ask me before replacing it.
2. Read https://nandomunoz.com/miuraskills/skills/video/files.json and download into that folder the 29 files it lists, each one at its "path".
   Save them exactly as they are (with curl, for example): do not summarise, translate or rewrite them.
3. Read SKILL.md and tell me in one or two sentences, in English, what the skill does and how to use it. The skill answers in Spanish unless I ask for another language: tell me how to ask for English.
````

## Licences

- [This skill](https://github.com/nandomunoz/miuraskills/blob/main/skills/video/LICENSE): MIT. Part of miuraskills.
- [Inter, Bricolage Grotesque and JetBrains Mono](https://openfontlicense.org/): OFL-1.1. The fonts of the videos. They are included in the folder.

## Dependencies

- [Node.js 22 or later](https://nodejs.org/): MIT
- [Chrome or Chromium](https://www.chromium.org/): Its own (Chrome) or BSD-3-Clause (Chromium)
- [FFmpeg](https://ffmpeg.org/): LGPL or GPL, depending on the build you install
- [GSAP 3.15.1](https://gsap.com/standard-license): Its own, free of charge. It downloads itself from npm the first time.
- [Piper, with Python 3](https://github.com/OHF-Voice/piper1-gpl) (optional): GPL-3.0. Only if you want a voice. The agent asks you before installing it.

miuraskills: https://nandomunoz.com/miuraskills/en/
