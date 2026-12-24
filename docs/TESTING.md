# Testing

## Three ways to run the tests

| Command | Time | Antigravity quota (free plan) | What runs |
|---|---|---|---|
| `node short-test.mjs --free` | Seconds | None | Safety and setup |
| `node short-test.mjs` | About 2 minutes | About 5% of a week | The above, plus real jobs |
| `node short-test.mjs --full` | About 8 minutes | About 13% of a week | Everything |

Add `--save-quota` to `--full` to show the last saved result for Antigravity's own jobs. To run only the failure tests, use `npm test`. It uses no quota.

The real jobs need two test videos. Make them once:

```powershell
pip install pillow edge-tts
python tests/make-media.py
```

## Test cases

| Area | What is tested | Passes when |
|---|---|---|
| Safety | Blocked word in a question, folder, page, video title | Refused, engine never started |
| Safety | Video or page not marked as safe | Waits for a decision |
| Safety | Private network address, blocked site, playlist posing as a video | Refused |
| Safety | Page or video text that imitates the script | Clearly marked as source text |
| Video file | Bangla reel with 5 planted spelling mistakes | All 5 found |
| Video file | Bangla speech | Quotes the spoken sentence |
| Video file | Ten-minute story with 10 questions | 10 of 10 answers, every minute covered |
| Video file | Upright phone video, long sound tail, no stored length | Prepared correctly |
| YouTube | 19-second and 19-minute public videos | Right answers, every minute reported |
| YouTube | All link styles, private video, no key, limits, frozen answer | Works, or gives a clear reason |
| Web | One page, several pages, search | Correct facts, with links for search |
| Reports | Same question again | Saved report, nothing sent |
| Failures | Freeze, crash, empty answer, broken answer, skipped minute, false claim | One retry, then an honest status |
| Control | Stop, waiting jobs, leftover lock | No overlap, nothing left running |
| Setup | Missing or broken `config.json` | Nothing runs |

Failure tests use a stand-in engine (`tests/fake-agy.mjs`) and a stand-in for Google, so they cost nothing.

The latest results are in [TEST-RESULTS.md](TEST-RESULTS.md).
