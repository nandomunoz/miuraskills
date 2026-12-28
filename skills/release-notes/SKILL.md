---
name: release-notes
description: Turns the commits since the last tag into release notes for users. Use it when the user prepares a release or asks for a changelog.
metadata:
  title: Notas de versión
  summary: Convierte los commits desde tu última versión en notas que entiende quien la usa.
  tags: muestra, git, escritura
  date: 2026-12-26
---

# Release Notes

Write the notes in Spanish, headings included, unless the user asks for another language.

1. Find the last tag with `git describe --tags --abbrev=0` and list the commits since then.
2. Leave out what a user cannot notice, such as refactors, tests and tooling.
3. Write the notes with the structure of [references/format.md](references/format.md).
4. Put breaking changes first and say what to do about each one.
