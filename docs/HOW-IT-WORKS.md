# How it works

## The parts

| Part | Job | Where |
|---|---|---|
| Input | Takes a question with files or links | `bridge.mjs ask` or `run JOB.json` |
| Safety check | Blocked words, private items, blocked sites | `config.json` |
| Prepare | Shrinks video with ffmpeg, saves pages as text | `workspace/`, deleted after each job |
| Engine | Watches, reads or searches | Antigravity CLI or Gemini API |
| Coverage check | Confirms every minute or page was covered | `bridge.mjs` |
| Report | Saves the result, prints a short brief | `reports/` |

## Which engine gets the job

The first match wins. Each source is routed separately, then the results are joined.

1. Same question on the same sources: the saved report is used and nothing is sent. Pages and searches are reused for 24 hours.
2. Not marked `--private no`: it waits for a decision.
3. YouTube link: Gemini API.
4. Video file up to 10 minutes, web page or search: Antigravity.

## Video files

1. The length is read and the file is hashed, so a changed file counts as new.
2. A small copy is made: 480 or 720 pixels on the short side, 10 frames a second.
3. The copy is cut into one-minute parts, because users report that the engine reads only the first 60 seconds of a video by default.
4. One engine run opens all parts, so the story stays connected.
5. A part counts as covered only if the log shows that its full length was opened, with sound, **and** the report says something about it.
6. Times inside each part are changed to times in the full video.

## YouTube links

1. The link is cleaned, and the public title and channel are checked against the blocked words.
2. Gemini gets the link, the question and a fixed answer format, with storage switched off (`store: false`).
3. Every minute needs an entry. If some are missing, a second request asks about those minutes only.
4. The number of video tokens is compared with the reported length, to catch a video that was cut short.

## Video types

| `--profile` | Detail | Focus |
|---|---|---|
| `talk` (default) | Normal | Key points, exact quotes |
| `screen` | High | Steps, errors, settings |
| `my-reel` | High | Every caption copied, spelling, timing |
| `reference-reel` | High | Hook, structure, transitions |
| `raw-footage` | Normal | Best takes, mistakes |
| `product-review` | Normal | Claims, proof, sponsorship |

## Job file

```json
{
  "question": "Which microphone is best for voice-over?",
  "type": "compare",
  "sources": [
    { "kind": "page", "location": "https://example.com/review", "private": "no" },
    { "kind": "video", "location": "C:/Videos/test.mp4", "private": "no", "profile": "product-review" }
  ],
  "words": ["condenser"],
  "limits": { "minutes": 5, "brief_tokens": 400 }
}
```

`type` is `video`, `pages`, `collect`, `compare` or `search`. A search takes no sources.

## Report

Each job gets a folder in `reports/` with `job.json`, `report.json` and, where there is one, `timeline.md`.

| Field | Meaning |
|---|---|
| `status` | `complete`, `partial`, `waiting` or `failed` |
| `sources` | Each source with its coverage, for example 10 of 10 minutes |
| `brief` | The short answer |
| `claims` | Up to 12 claims for each engine answer, with time or link and the engine's own confidence |
| `unclear` | What it could not see, hear or confirm |
| `usage` | Tokens and seconds |

## When something goes wrong

| Problem | What the bridge does |
|---|---|
| Engine freezes | Stops it by force at the time limit, then tries once more |
| Empty or broken answer | Tries once more, then reports `failed` |
| Minutes missing | Looks once more, then reports `partial` |
| Quota used up | Stops at once and says so |
| Two jobs at once | The second waits its turn |
| PC restarts during a job | Nothing stays locked, because Windows frees the lock |
