# Antigravity Bridge

**Claude Code asks. Antigravity and Gemini do the long watching and reading. Claude reads only a short report.**

Long videos, web research and many web pages use a lot of Claude tokens. This small Windows tool sends that work to Google's Antigravity CLI and the Gemini API in the background. It checks that everything was really covered, then gives Claude a brief with timestamps and links.

> Unofficial personal project. Not made or supported by Google or Anthropic.

## Measured results

| Job | Tokens read by the engine | Tokens read by Claude (estimate) | Time |
|---|---|---|---|
| 19-minute YouTube video | 206,158 | about 620 | 31 s |
| 10-minute video file | 85,795 | about 450 | 124 s |
| Reel plus a web page | 36,229 | about 450 | 38 s |
| Web search | 19,402 | about 680 | 29 s |

One run each, on 24 December 2026. Claude also spends tokens on starting the job and writing its answer. All results: [docs/TEST-RESULTS.md](docs/TEST-RESULTS.md).

## How it works

```mermaid
flowchart LR
  You -->|question and link| Claude[Claude Code]
  Claude -->|job| Bridge[bridge.mjs]
  Bridge -->|video files, search, pages| AG[Antigravity CLI]
  Bridge -->|YouTube links| GM[Gemini API]
  AG --> Check{Everything covered?}
  GM --> Check
  Check -->|no: one retry| Bridge
  Check -->|yes| Report[Saved report]
  Report -->|short brief| Claude
  Claude -->|answer| You
```

## What it does

- **Video files** up to 10 minutes: shrinks them, splits them into one-minute parts and checks that every part was opened and reported.
- **YouTube links:** public videos, through the Gemini API. If minutes are missing, it asks again about exactly those minutes.
- **Web search** with source links, and **web pages** saved as plain text first.
- **Six video types:** talk, screen recording, own reel, reference reel, raw footage, product review.
- **Saved reports:** the same question is never paid for twice.
- **Safe by design:** private items wait for a decision, blocked words are refused, and the engine cannot run commands or read other folders. See [docs/SECURITY.md](docs/SECURITY.md).

## Set up

You need Windows 11, [Node.js](https://nodejs.org) 22 or newer, [ffmpeg](https://ffmpeg.org) on your PATH, and the [Antigravity CLI](https://antigravity.google/docs/cli/install), signed in once.

1. Copy `config.example.json` to `config.json` and put in your own private words. The bridge will not run without it.
2. For YouTube links, get a free key from [Google AI Studio](https://aistudio.google.com/apikey). Open `API Keys.cmd`, press 1 and name it `gemini`.
3. Run the free check:

```powershell
node short-test.mjs --free
```

If you have not added a Gemini key, the "Gemini key" check fails and YouTube links will not work. Everything else does.

## Use

```powershell
node bridge.mjs ask --type search --q "Which budget microphones do reviewers recommend for voice-over?"
node bridge.mjs ask --type video --private no --q "Give me the main steps with times" --video "https://www.youtube.com/watch?v=VIDEO_ID"
node bridge.mjs ask --type video --private no --profile my-reel --q "List every spelling mistake" --video "C:\Videos\reel.mp4"
node bridge.mjs ask --type pages --private no --q "Compare the prices" --page "https://example.com/a" --page "https://example.com/b"
node bridge.mjs status
node bridge.mjs stop
node bridge.mjs usage
```

`--private no` means you have decided it is safe to send. Without it, videos and pages are not sent.

In Claude Code, just say: *"Use the bridge to watch this video and tell me ..."*

## Documentation

| Document | What is in it |
|---|---|
| [How it works](docs/HOW-IT-WORKS.md) | Parts, job and report formats, routing, retries |
| [SOP](docs/SOP.md) | How to use it so that it saves tokens |
| [Testing](docs/TESTING.md) | Test cases, how to run them, what each run costs |
| [Test results](docs/TEST-RESULTS.md) | The latest result of every test |
| [Security](docs/SECURITY.md) | What is protected, and what is not |
| [Versioning](docs/VERSIONING.md) | How versions are numbered and released |
| [Changelog](CHANGELOG.md) | What changed in each version, and why |

## Limits

- Windows only.
- Video files over 10 minutes are refused. Private and unlisted YouTube videos do not work.
- Tested on clean, made-up videos and two public YouTube videos. Music, noise and fast cuts will be harder.
- Antigravity's weekly quota is small on a free plan: a 10-minute file used about 6 to 7% of it.
- The engine can be wrong. Check anything important at the link or time given.

Built with Claude Code.
