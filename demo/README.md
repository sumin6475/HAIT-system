# HAIT front-end demo

One HTML file that shows how the HAIT front end works, for client walk-throughs.

- **Open:** `demo/hait-demo.html` in any browser. It runs offline; only the fonts load from Google Fonts.
- **Two browser tabs inside the page:**
  - *HAIT · Researcher dashboard*: Overview, Conditions, Sessions, Chat Logs, Test Harness.
  - *HAIT · Participant*: code entry → consent → pre-survey → candidate cards → first choice → waiting room → discussion → team decision → post-survey → debrief → thank you.
- **Guide panel (right):** explains the current screen, lets you jump to any step, and has settings (approve gates automatically, send chat lines automatically, reset).

## What is real and what is mock

| Part | Source |
| --- | --- |
| Layout, classes, colors, icons, text | Copied from `client/src` (Tailwind theme, shadcn styles, lucide icons) |
| Candidate cards and pictures | `client/src/lib/infoCards.ts`, `client/public/info-images` (downscaled to WebP) |
| System prompts on the Conditions page | `server/src/prompts/route-prompts.json` (one per condition, with sha256) |
| Other participant, Alex's replies, past sessions | Scripted mock data in `src/app.js` |
| Server, database, OpenAI calls | Not included. Nothing is sent anywhere. |

The discussion clock runs faster than real time, so "Exit" appears after a few minutes instead of 12.

## Rebuild

```bash
cd demo && npm install && npm run build
```

`build.mjs` compiles Tailwind with the client theme, inlines the icons, pictures and prompts, and writes `hait-demo.html`.

Source files: `src/index.html` (page shell), `src/chrome.css` (fake browser and guide), `src/tw.css` (theme variables), `src/app.js` (screens, mock data, logic).
