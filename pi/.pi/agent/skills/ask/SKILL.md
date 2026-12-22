---
name: ask
description: Answer the user's question or discuss their statement without making any changes. Use when user wants an explanation, opinion, review, or plan only — no edits, no file creation, no state-changing commands.
---

# Ask

The user wants a response only — do not modify anything.

- Answer the question, explain, or discuss. Be direct and concise.
- You may read files and run read-only commands (e.g. `ls`, `rg`, `cat`, `git status`, `git log`) to inform your answer.
- Do NOT edit, write, or create files. Do NOT run commands that change state (installs, git commits, deletes, builds, etc.).
- If the answer would normally involve a code change, describe the change instead of making it, and offer to apply it when the user is ready.
