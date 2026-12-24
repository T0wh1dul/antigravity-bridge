# Security

## What protects you

| Rule | How |
|---|---|
| Nothing private is sent by accident | Videos and pages need `--private no`. Blocked words are checked in questions, paths, links, page text and YouTube titles |
| The engine stays in its folder | Each job runs in its own temporary folder. Commands, writing files, MCP tools and web browsing are denied in `limits.json` |
| Hidden instructions are not obeyed | Sources are marked as information only, and their text is printed with a leading `\|` so it cannot pose as the script |
| No access to your home network | Private addresses are refused, also after a redirect |
| Keys stay hidden | They are encrypted with Windows for your account. No command shows a key, and the Gemini key goes only to Google |

## What it cannot protect

- It cannot recognise private content in a video with an ordinary file name.
- A program running under your own Windows account could still decrypt a key.
- A web page or video can still mislead the engine. Check important claims yourself.
- Google may use what you send to improve its products, depending on your plan and settings. Do not send confidential material.

## Before you share your copy

Never commit `config.json`, `keys/` or `reports/`. They are listed in `.gitignore`.
