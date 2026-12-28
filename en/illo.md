# /illo: the skill that questions your plan before you start

Questions you about your plan until nothing is left to assume, with interactive questions if your agent has them.

## How to use it

/illo asks you questions about your plan before you start, until everything is clear. Type /illo and what you want to do, for example “/illo I want a booking website”. Answer its questions and confirm the plan at the end.

## Example video

[A video asks whether your agent knows what you want. Someone asks for a booking website and the agent assumes what is missing. With /illo it asks questions with options, each answer opens another question, and it sums up the plan before starting.](https://nandomunoz.com/miuraskills/skills/illo/example-en.mp4)

Does your agent know what you want, or is it guessing? You ask for a website to book a place in your workshop. What you don't say, it assumes: payment, waiting list, accounts. This skill asks before it starts. Each option tells you what you gain and what you lose. You choose. A plan is a tree of decisions. Every answer opens another question. And it goes on until nothing is left open. At the end, it sums up the plan: what is decided, what is assumed, and what is left out. Until you say yes, it doesn't start. First, settle the plan. Then, get started.

## Prompt to install it

````text
Install the "illo" skill for me.

1. Create a folder called illo inside your skills folder. In Claude Code it is ~/.claude/skills/illo/; in another agent, use its equivalent. If it already exists, ask me before replacing it.
2. Download these files into that folder, with the same paths:
   - LICENSE: https://nandomunoz.com/miuraskills/skills/illo/LICENSE
   - SKILL.md: https://nandomunoz.com/miuraskills/skills/illo/SKILL.md
   - agents/openai.yaml: https://nandomunoz.com/miuraskills/skills/illo/agents/openai.yaml
   Save them exactly as they are (with curl, for example): do not summarise, translate or rewrite them.
3. Read SKILL.md and tell me in one or two sentences, in English, what the skill does and how to use it. The skill answers in Spanish unless I ask for another language: tell me how to ask for English.
````

## Licences

- [This skill](https://github.com/nandomunoz/miuraskills/blob/main/skills/illo/LICENSE): MIT. Part of miuraskills.
- [grill-me and grilling, by Matt Pocock](https://github.com/mattpocock/skills): MIT. The skill is based on their ideas.

## Dependencies

None: you only need your agent.

miuraskills: https://nandomunoz.com/miuraskills/en/
