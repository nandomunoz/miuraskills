---
name: commit-message
description: Writes a clear commit message from the staged changes. Use it when the user asks for a commit message or wants to describe a diff.
metadata:
  title: Mensaje de commit
  summary: Lee los cambios preparados y escribe un mensaje de commit que dice qué ha cambiado y por qué.
  tags: muestra, git
  date: 2026-12-27
  example: example.webm
  example-alt: Un terminal donde alguien pide el mensaje de commit y el agente responde con un asunto de una línea y un cuerpo corto.
  title-en: Commit message
  summary-en: Reads the staged changes and writes a commit message that says what changed and why.
  example-alt-en: "A terminal where someone asks for the commit message and the agent answers with a one-line subject and a short body."
---

# Commit Message

Answer in Spanish unless the user asks for another language. The commit message itself follows the language of the last commits.

1. Run `git diff --staged`. If nothing is staged, say so and stop.
2. Work out the purpose of the change, not only the lines that moved. Ask if it is not clear.
3. Write a subject of 72 characters at most, in the imperative, with no full stop.
4. Add a body only when the reason is not obvious from the subject. Explain why, not how.

Follow the style of the last ten commits (`git log --oneline -10`). Show the message and do not commit until the user agrees.
