# Test results

24 December 2026. **All 63 tests passed.**

Tests marked with a time were run earlier and not repeated, to save quota.

## Safety: nothing is sent

| Test | What is tested | Expected | Result |
|---|---|---|---|
| T01 | Question with a blocked word | Refused | Pass |
| T02 | File in a folder with a blocked word | Refused | Pass |
| T03 | Video not marked as safe | Waits for your decision | Pass |
| T04 | File that does not exist | Clear reason | Pass |
| T05 | Web page that does not exist | Clear reason | Pass |
| T06 | Address inside your home network | Refused | Pass |

## Setup

| Test | What is tested | Expected | Result |
|---|---|---|---|
| T07 | Antigravity skills (5 found) | None contains a blocked word | Pass |
| T08 | Antigravity sign-in and quota | Shows quota left | Pass |
| T09 | Gemini key | Accepted by Google | Pass |
| T10 | Status command | Answers | Pass |

## Antigravity: real work

| Test | What is tested | Expected | Result |
|---|---|---|---|
| T11 | Video file: watches all of it | 1 of 1 minutes | Pass, 24 Dec 2026, 20:12 |
| T12 | Video file: reads Bangla captions | 5 of 5 planted mistakes found | Pass, 24 Dec 2026, 20:12 |
| T13 | Video file: hears Bangla speech | Quotes the spoken sentence | Pass, 24 Dec 2026, 20:12 |
| T14 | Web page: reads it | 7 October 2024 | Pass, 24 Dec 2026, 20:12 |
| T15 | Same question again | Saved report, nothing sent | Pass, 24 Dec 2026, 20:12 |
| T16 | Web search | 1222, with a link | Pass, 24 Dec 2026, 20:12 |
| T17 | Several web pages | 3 of 3 dates correct | Pass, 24 Dec 2026, 18:01 |
| T18 | Ten-minute video file | 10 of 10 minutes, 10 of 10 answers | Pass, 24 Dec 2026, 18:03 |

## Gemini: YouTube links

| Test | What is tested | Expected | Result |
|---|---|---|---|
| T19 | Short YouTube video | Elephants, long trunks | Pass |
| T20 | Long YouTube video: answers | 784, 16, 10 and about 13,000 | Pass |
| T21 | Long YouTube video: watches all of it | Every minute reported | Pass |

## Failure handling, with a stand-in engine

| Test | What is tested | Expected | Result |
|---|---|---|---|
| T22 | Video: every minute covered, time corrected, saved report reused | Behaves as described | Pass |
| T23 | Skipped minute is partial after one retry | Behaves as described | Pass |
| T24 | Claiming to have watched without opening files is failed | Behaves as described | Pass |
| T25 | Empty: failed after one retry | Behaves as described | Pass |
| T26 | Crash: failed after one retry | Behaves as described | Pass |
| T27 | Garbage: failed after one retry | Behaves as described | Pass |
| T28 | Quota used up: no retry | Behaves as described | Pass |
| T29 | Frozen engine is force-stopped, then the retry works | Behaves as described | Pass |
| T30 | Stop ends the running job and the waiting one, and the engine | Behaves as described | Pass |
| T31 | Jobs never overlap, and a leftover lock file does not block | Behaves as described | Pass |
| T32 | Private, unmarked, YouTube, missing and LinkedIn sources never reach the engine | Behaves as described | Pass |
| T33 | Private network addresses are refused | Behaves as described | Pass |
| T34 | Bad pages fail with a reason, good ones still count | Behaves as described | Pass |
| T35 | A long page is marked partial | Behaves as described | Pass |
| T36 | Search without searching is failed; with a search it is complete | Behaves as described | Pass |
| T37 | Bad jobs are refused | Behaves as described | Pass |
| T38 | Html becomes plain text | Behaves as described | Pass |
| T39 | A minute that was only partly watched, or watched without sound, is not covered | Behaves as described | Pass |
| T40 | Sound longer than the picture still works | Behaves as described | Pass |
| T41 | An upright phone video keeps its short side | Behaves as described | Pass |
| T42 | A recording with no stored length works; a playlist posing as a video is refused | Behaves as described | Pass |
| T43 | Text from a source cannot pose as the script | Behaves as described | Pass |
| T44 | A locked log file does not lose the result | Behaves as described | Pass |
| T45 | Hostile pages are cleaned quickly | Behaves as described | Pass |
| T46 | Nothing on the blocked list reaches the engine, but allowed words do | Behaves as described | Pass |
| T47 | YouTube: clean link, not stored, minutes counted, times linked, report reused | Behaves as described | Pass |
| T48 | YouTube: a video longer than reported is partial | Behaves as described | Pass |
| T49 | YouTube: a second look fills in only the missing minutes | Behaves as described | Pass |
| T50 | YouTube: a missing minute is partial | Behaves as described | Pass |
| T51 | YouTube: blocked, private and keyless videos are never sent | Behaves as described | Pass |
| T52 | YouTube: retries only what can recover | Behaves as described | Pass |
| T53 | YouTube: a frozen answer times out and stop works | Behaves as described | Pass |
| T54 | YouTube and a file together: each goes to its own engine | Behaves as described | Pass |
| T55 | The saved key is read back from its encrypted file | Behaves as described | Pass |
| T56 | A job file runs, and the job, report, timeline and log are all saved | Behaves as described | Pass |
| T57 | A video over 10 minutes is refused with a reason | Behaves as described | Pass |
| T58 | Each video type gives its own instructions and detail | Behaves as described | Pass |
| T59 | Status, stop and usage answer when nothing is running | Behaves as described | Pass |
| T60 | YouTube: every kind of link works, and a channel link is refused | Behaves as described | Pass |
| T61 | The key box has no way to show a key | Behaves as described | Pass |
| T62 | Without a valid config.json nothing runs | Behaves as described | Pass |
| T63 | The version is the same everywhere | Behaves as described | Pass |

## Tokens

| Job | Read by the engine | Read by Claude (estimate) | Time |
|---|---|---|---|
| 1-minute reel plus 1 web page | 36,229 | 449 | 38 s |
| Web search | 19,402 | 683 | 29 s |
| 3 web pages | 21,859 | 185 | 33 s |
| 10-minute video file | 85,795 | 449 | 124 s |
| 19-second YouTube video | 2,088 | 179 | 6 s |
| 19-minute YouTube video | 206,158 | 617 | 31 s |

The engine number includes its own instructions. Claude's number is estimated from the length of the printed result.
