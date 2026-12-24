# SOP: save Claude tokens

**The one rule: if it is long, send it to the bridge. If it is short, let Claude do it.**

## Who does the job?

| What you have | Who does it | Cost |
|---|---|---|
| Public YouTube link | Gemini | No Antigravity quota |
| Video file up to 10 minutes | Antigravity | About 6 to 7% of a free week for 10 minutes, 3% for 1 minute |
| 4 or more web pages | Antigravity | About 2% |
| Web research question | Antigravity | About 2% |
| Quick question, or 1 to 3 pages | Claude | The bridge would save nothing |
| Final writing and decisions | Claude and you | Normal Claude use |

## Ten rules

1. **Ask everything about a video at once.** A new question means the video is watched again.
2. **Check the saved report first** for a follow-up. Every video job keeps a timeline.
3. **Use the YouTube link** when there is one, not a file.
4. **Do not paste transcripts or long articles** into the chat.
5. **Set a length,** such as "in 5 lines".
6. **Do not print the full report in the chat.** Open the file yourself.
7. **Cut long files first.** Send only the part that matters.
8. **Filter before watching.** Pick the best 5 to 10 videos by title and channel.
9. **One topic, one session.** In a long chat, Claude rereads everything on each reply.
10. **Do not use the bridge for small things.** Each Antigravity job starts with about 13,000 tokens of its own overhead.

## Reading a result

| Status | Meaning | What to do |
|---|---|---|
| `complete` | Everything was covered | Use it, but read "unclear" first |
| `partial` | Something is missing | Use only the covered part, or run it again |
| `waiting` | Not marked as safe to send | Decide if it is private |
| `failed` | Nothing usable | Read the reason |

For a search, `complete` means it searched, not that it found the answer. "High" confidence is the engine's own opinion. For money, deadlines or anything you publish, check the source yourself.

## Instructions for Claude

Put this in your `CLAUDE.md`, and change the path:

```text
When I give you a video or a YouTube link, do not watch it yourself. Run
  node "C:\path\to\antigravity-bridge\bridge.mjs" ask --type video --private no --q "..." --video "..."
in the background. Put all my questions in one job. Read only the printed result.
For a follow-up, search the saved timeline.md before sending the video again.
Say whose answer it is and what was unclear. If a video may be private, ask me first.
Never open the keys folder.
```
