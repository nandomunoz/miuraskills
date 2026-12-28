---
name: illo
description: Interviews the user about a plan, a design or an idea until nothing important is left to assume, asking through the interactive question dialog of the harness when it has one. Use it when the user types /illo or asks to be questioned about a plan before the work starts.
disable-model-invocation: true
license: MIT
metadata:
  collection: miuraskills
  title: /illo
  headline: "la skill que cuestiona tu plan antes de empezar"
  headline-en: "the skill that questions your plan before you start"
  headline-ar: "المهارة التي تناقش خطتك قبل البدء"
  summary: Te interroga sobre tu plan hasta que no queda nada por suponer, con preguntas interactivas si tu agente las tiene.
  tags: planificación, entrevista
  date: 2026-12-28
  featured: "true"
  example: example.mp4
  example-alt: "Un vídeo pregunta si tu agente sabe lo que quieres. Alguien pide una web de reservas y el agente supone lo que falta. Con /illo, pregunta con opciones, cada respuesta abre otra pregunta y al final resume el plan antes de empezar."
  summary-en: Questions you about your plan until nothing is left to assume, with interactive questions if your agent has them.
  summary-ar: "تسألك عن خطتك حتى لا يبقى فيها شيء متروك للتخمين، بأسئلة تفاعلية إن كان وكيلك يدعمها."
  example-alt-en: "A video asks whether your agent knows what you want. Someone asks for a booking website and the agent assumes what is missing. With /illo it asks questions with options, each answer opens another question, and it sums up the plan before starting."
  example-alt-ar: "فيديو يسأل: هل يعرف وكيلك ما تريده؟ يطلب شخص موقعًا للحجز فيفترض الوكيل ما لم يُذكر. مع illo يطرح أسئلة لها خيارات، وكل إجابة تفتح سؤالًا جديدًا، وفي النهاية يلخّص الخطة قبل البدء."
  inspired-by: grill-me, by Matt Pocock (MIT), https://github.com/mattpocock/skills
---

# /illo

Part of [miuraskills](https://nandomunoz.com/miuraskills/), a collection of skills for AI agents.

Question the user about what they want to do until you both have the same plan in mind. The subject is what they wrote after `/illo`, or else what the conversation is about. If there is neither, your first question is what they want to plan.

Speak Spanish, in the questions, the options and the summary, unless the user asks for another language. Do not build, edit or decide anything during the interview.

## 1. Look before you ask

What can be found out is your job: read the files, the configuration, the history and the documentation. Never ask the user for a fact you can check. What has to be chosen is theirs: put it to them, even when the answer looks obvious to you.

If a search is slow, ask the questions that do not depend on it in the meantime.

## 2. Find the question dialog

Look through your tools for the one that shows the user a question with options and waits. Use the name and the parameters that your own tool list gives; this table only helps you recognise it.

| Harness | Tool | In one call |
| --- | --- | --- |
| Claude Code | `AskUserQuestion` | up to 4 questions, 2 to 4 options each |
| Codex | `request_user_input` | up to 3 questions, one answer each |
| Gemini CLI | `ask_user` | up to 4 questions, 2 to 4 options each |
| OpenCode | `question` | several questions |
| Cursor | `AskQuestion` | see its schema |
| GitHub Copilot CLI | `ask_user` | one question |

- If your tools load on demand, search for it and load it before you decide it is missing.
- With the dialog, every question goes through it. Do not repeat the questions in the chat.
- If there is no such tool, or the call fails or is not allowed in this mode, use the text format of step 4 and say why in one line. In Codex, add that Plan mode (`/plan`) usually brings the dialog back. Try the dialog again in the next round.
- A dialog that the user closes is not an answer. Ask how they want to go on. Never fill in an answer for them.

## 3. Ask in rounds

Think of the plan as a tree: some decisions only make sense once others are made. Each round has the questions that can be answered now, and none that depends on another one still open. After each round, work out again what is left: an answer can open new questions, remove others or contradict an earlier one. When two answers clash, say so and ask which one stands.

Start with what changes the plan most: the goal, who it is for, what is left out. Then go down to limits, data, failures, cost and how to know it is finished. Skip what does not matter for this plan.

For each question:

- Give all the context in the question itself. The user may see nothing but the dialog.
- Offer real alternatives, and say in each one what is gained and what is lost.
- Put the one you recommend first, marked as recommended ("recomendada").
- Allow several answers only when they can all be true at once.
- Leave out "Other" when the tool adds a free answer by itself. If it does not, say that they can write their own.
- For an open question, offer your two or three best guesses.
- If the round does not fit in one call, make several calls, one after another.

Do not accept a vague answer such as "it should be fast": ask for the number or the case that would settle it. If the user does not know, recommend something and note it as an assumption they accepted.

## 4. Without a dialog

Write the round in the chat and wait for the answer:

```
**1. <The question, with its context?>**
   a) <Option> (recomendada): <what is gained and what is lost>
   b) <Option>: <what is gained and what is lost>

**2. <…>**

Responde algo como "1a 2b", o con tus palabras. "ok" acepta todo lo que recomiendo.
```

## 5. Close

You are done when no decision is open and nothing is assumed in silence. The user can also stop at any time: then list what is still open.

Write a short summary: the goal, the decisions, the assumptions they accepted and what is left out. Ask, through the dialog too, whether that is the plan. Do not start on it until they say yes.
