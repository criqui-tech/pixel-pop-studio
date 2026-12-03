---
name: ui-mockup
description: "Shows a generic animated interface in the video: a chat with messages, notifications dropping in, or an AI prompt that types itself and answers. Use it with /ui-mockup and the video, or when someone asks to show a chat, a conversation, notifications, incoming sales or a prompt. Content is Spanish by default."
---

# /ui-mockup

Generic animated interfaces (without imitating real apps): a **chat** with bubbles appearing and "escribiendo…", **notifications** dropping from the top (sales, orders, payments) or an AI **prompt** that types, sends and answers.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Chat: to show how a conversation with a customer goes. Notifications: for "así me llegan los pedidos". Prompt: to show what to ask an AI.
- Texts come from the person or from what they say; never invent figures or real customer names.
- Each message or notification can have `at` (second it appears). Lasts 3 to 7 s.

## Layer
```json
{"effect": "ui-mockup", "from": 6.4, "to": 10.4, "type": "chat", "name": "Laura", "messages": [{"sender": "other", "text": "Hola, ¿tienen envíos?", "at": 6.9}, {"sender": "me", "text": "¡Sí! A todo el país", "at": 7.9}]}
```
Options: `type` (`chat`, `notification`, `prompt`). Chat: `name`, `messages` (`sender`: "me" or "other", `text`, `at`). Notification: `notifications` (`app`, `title`, `text`, `at`). Prompt: `prompt` (`text`, `answer`). `y` to fix the height.
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
