# Changelog

Versions follow the rules in [docs/VERSIONING.md](docs/VERSIONING.md). Versions 0.1 to 0.7 were built before this repository existed, all on 24 December 2026, so they have no Git tags.

## 0.8.0 - 24 December 2026
First public version.
- **Added:** `config.json` for private words and blocked sites. The bridge does not run without it.
- **Added:** script that makes the test videos, and test results in Markdown.
- **Changed:** private words are no longer in the code.

## 0.7
- **Fixed:** one of five spelling mistakes in Bangla captions was missed. The engine now copies every caption before checking the spelling.
- **Fixed:** a 19-minute YouTube video was reported for only 10 minutes. The bridge now asks again about the missing minutes.
- **Added:** full test list and the token-saving SOP.

## 0.6
- **Added:** YouTube links through the Gemini API, and an encrypted key box.

## 0.5
- **Added:** blocked words, and a short test of every part.

## 0.4
First working bridge: video files, web search and saved pages.
- **Fixed after review:** upright phone videos shrunk too far, sound longer than the picture, two jobs running at once, slow handling of hostile web pages, page text that could pose as the script's own messages.

## 0.3
- **Changed after the first tests:** one run per video instead of one run per minute, because every run starts with about 13,000 tokens of overhead. Web pages are saved as text first, because the CLI offered no page reader in background mode.

## 0.2
Design: any video file, six video types, coverage check, fixed formats.

## 0.1
Design: web research and YouTube.
