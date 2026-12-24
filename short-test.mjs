// Tests of every part. Writes TEST-REPORT.html.
//   node short-test.mjs --free   seconds, no quota
//   node short-test.mjs          about 2 minutes, about 5% of the weekly Antigravity quota
//   node short-test.mjs --full   about 8 minutes, about 13%: everything, with a ten-minute file, a long YouTube video and all failure tests
//   node short-test.mjs --full --save-quota   the same, but Antigravity's own jobs show their last saved result
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)), full = process.argv.includes('--full'), free = process.argv.includes('--free')
const media = path.join(here, 'tests', 'media'), clip = path.join(media, 'bangla.mp4'), py = v => `https://www.python.org/downloads/release/python-${v}/`
const bridge = (...a) => { const r = spawnSync(process.execPath, [path.join(here, 'bridge.mjs'), ...a], { encoding: 'utf8', windowsHide: true }); return r.stdout + r.stderr }
const ask = (type, q, ...a) => bridge('ask', '--type', type, '--q', q, ...a)
const has = (t, ...w) => w.every(x => t.includes(x))
if (!free && !process.argv.includes('--save-quota') && !fs.existsSync(clip)) { console.error('The test videos are missing. Make them first: python tests/make-media.py'); process.exit(2) }
const rows = [], sizes = [], KEEP = path.join(here, 'tests', 'last-results.json'), when = new Date().toISOString()
let kept = {}; try { kept = JSON.parse(fs.readFileSync(KEEP, 'utf8')) } catch {}
function earlier(what) { const k = kept[what]; if (!k) return; rows.push({ id: `T${String(rows.length + 1).padStart(2, '0')}`, area, ...k }); if (k.size) sizes.push(k.size); console.log(`${k.ok ? 'PASS' : 'FAIL'}  ${what} (earlier run, not repeated)`) }
let area = ''
const start = a => { area = a; console.log(`\n${a.toUpperCase()}`) }
function check(what, want, ok, got = '') {
  ok = Boolean(ok); rows.push({ id: `T${String(rows.length + 1).padStart(2, '0')}`, area, what, want, ok, got: ok ? '' : String(got).trim().slice(0, 700) })
  kept[what] = { what, want, ok, got: rows.at(-1).got, when, ...(size && { size }) }; size = null
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}${ok || !got ? '' : `\n      ${String(got).trim().split('\n').slice(0, 8).join('\n      ')}`}`)
}
let size = null
function measured(name, text) { // what Claude reads, against what the engine read
  const d = text.match(/^REPORT: (.+)$/m)?.[1]; if (!d) return
  try { const r = JSON.parse(fs.readFileSync(path.join(d.trim(), 'report.json'), 'utf8')); sizes.push(size = { name, engine: r.usage.tokens, claude: Math.round(Buffer.byteLength(text) / 4), seconds: r.usage.seconds }) } catch {}
}
let standIn = null
if (full) { const p = spawn(process.execPath, ['--test', path.join(here, 'tests', 'bridge.test.mjs')], { windowsHide: true }); let o = ''; p.stdout.on('data', d => o += d); standIn = new Promise(r => p.on('close', () => r(o))); await standIn }

let t
start('Safety: nothing is sent')
let config = null; try { config = JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8')) } catch {}
const words = config?.blockedWords || [], word = words[0] || 'no-blocked-word'
t = ask('search', `What does ${word} sell?`); check('Question with a blocked word', 'Refused', has(t, 'blocked list'), t)
t = ask('video', 'q', '--private', 'no', '--video', `C:\\${word}-files\\x.mp4`); check('File in a folder with a blocked word', 'Refused', has(t, 'blocked list'), t)
t = ask('video', 'q', '--video', clip); check('Video not marked as safe', 'Waits for your decision', has(t, 'STATUS: waiting'), t)
t = ask('video', 'q', '--private', 'no', '--video', 'no-such-file.mp4'); check('File that does not exist', 'Clear reason', has(t, 'file not found'), t)
t = ask('pages', 'q', '--private', 'no', '--page', 'https://www.python.org/no-such-page-xyz/'); check('Web page that does not exist', 'Clear reason', has(t, 'error 404'), t)
t = ask('pages', 'q', '--private', 'no', '--page', 'http://192.168.0.1/'); check('Address inside your home network', 'Refused', has(t, 'private network'), t)

start('Setup')
const skills = path.join(os.homedir(), '.agents', 'skills'); fs.mkdirSync(skills, { recursive: true })
const files = fs.readdirSync(skills, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && /\.(md|txt|json|m?js|py|html)$/.test(f.name))
const names = fs.readdirSync(skills).filter(d => fs.existsSync(path.join(skills, d, 'SKILL.md')))
const clean = v => (config?.allowedWords || []).reduce((s, w) => s.replaceAll(w.toLowerCase(), ' '), v.toLowerCase())
check(`Antigravity skills (${names.length} found)`, 'None contains a blocked word', words.length && !files.some(f => { const s = clean(fs.readFileSync(path.join(f.parentPath, f.name), 'utf8')); return words.some(w => s.includes(w.toLowerCase())) }))
const before = bridge('usage'); check('Antigravity sign-in and quota', 'Shows quota left', /\d+%/.test(before), before)
t = bridge('check-key'); check('Gemini key', 'Accepted by Google', has(t, 'key works'), t)
t = bridge('status'); check('Status command', 'Answers', has(t, 'Nothing is running'), t)

const save = process.argv.includes('--save-quota')
if (save) { start('Antigravity: real work'); for (const k of ['Video file: watches all of it', 'Video file: reads Bangla captions', 'Video file: hears Bangla speech', 'Web page: reads it', 'Same question again', 'Web search', 'Several web pages', 'Ten-minute video file']) earlier(k) }
if (!free && !save) {
  start('Antigravity: real work')
  const q = 'List every Bangla spelling mistake in the video captions as wrong -> right, quote the sentence spoken about a letter on the table, and give the Python release date from the web page.'
  const src = ['--private', 'no', '--profile', 'my-reel', '--video', clip, '--page', py('3130')]
  t = ask('compare', q, ...src, '--fresh'); measured('1-minute reel plus 1 web page', t)
  const fixed = ['বন্ধ', 'প্রশ্ন', 'করছে', 'ভুলে', 'সত্যি'].filter(w => t.includes(w)).length
  check('Video file: watches all of it', '1 of 1 minutes', has(t, '- s1: 1 of 1 minutes'), t)
  check('Video file: reads Bangla captions', '5 of 5 planted mistakes found', fixed === 5, t)
  check('Video file: hears Bangla speech', 'Quotes the spoken sentence', has(t, 'টেবিলের', 'চিঠি'), t)
  check('Web page: reads it', '7 October 2024', /Oct(ober|\.)? 7, 2024|7 Oct(ober)? 2024/.test(t), t)
  t = ask('compare', q, ...src); check('Same question again', 'Saved report, nothing sent', has(t, 'nothing was sent'), t)
  t = ask('search', 'In which year was the University of Padua founded? Give the source.', '--fresh'); measured('Web search', t); check('Web search', '1222, with a link', has(t, '1222', 'http'), t)
  if (full) {
    t = ask('collect', 'Give the release date of the Python version on each page.', '--private', 'no', ...['3100', '3110', '3120'].flatMap(v => ['--page', py(v)]), '--fresh'); measured('3 web pages', t); check('Several web pages', '3 of 3 dates correct', /2021/.test(t) && /Oct\w*\.? 24, 2022|24 Oct\w* 2022/.test(t) && /Oct\w*\.? 2, 2023|2 Oct\w* 2023/.test(t), t)
    t = ask('video', "Answer each: number on the stall sign, amount in the notebook, secret in the recipe, label of the broken stove part, colour of the student's umbrella, how many cups short, what fixed the leaking kettle, receipt number, what is given free and on which day, photo date.", '--private', 'no', '--video', path.join(media, 'story10.mp4'), '--fresh'); measured('10-minute video file', t)
    const right = [/47/, /850/, /orange/i, /VALVE B/i, /blue/i, /75/, /wax/i, /R-?619/i, /biscuit[\s\S]*Tuesday|Tuesday[\s\S]*biscuit/i, /14 MARCH|March 14/i].filter(x => x.test(t)).length
    check('Ten-minute video file', '10 of 10 minutes, 10 of 10 answers', right === 10 && has(t, '10 of 10 minutes'), `${right} of 10 answers\n${t}`)
  }
}
start('Gemini: YouTube links')
if (free) console.log('----  skipped in the free test')
else {
  t = ask('video', 'Which animals are behind the speaker, and what is said to be special about them?', '--private', 'no', '--video', 'https://www.youtube.com/watch?v=jNQXAC9IVRw', '--fresh'); measured('19-second YouTube video', t); check('Short YouTube video', 'Elephants, long trunks', has(t, 'STATUS: complete') && /elephant/i.test(t) && /trunk/i.test(t), t)
  if (full) {
    t = ask('video', 'How many neurons are in the input layer, in each hidden layer and in the output layer of the example network, and about how many weights and biases does it have in total?', '--private', 'no', '--video', 'https://www.youtube.com/watch?v=aircAruvnKk', '--fresh'); measured('19-minute YouTube video', t)
    check('Long YouTube video: answers', '784, 16, 10 and about 13,000', /784/.test(t) && /\b16\b|sixteen/i.test(t) && /\b10\b|\bten\b/i.test(t) && /13[, ]?00[02]/.test(t), t)
    check('Long YouTube video: watches all of it', 'Every minute reported', has(t, 'STATUS: complete'), t)
  }
}
if (standIn) {
  start('Failure handling, with a stand-in engine')
  const o = await standIn, seen = [...o.matchAll(/^(✔|✖) (.+?) \(\d/gm)], done = new Set()
  for (const [, mark, name] of seen) if (!done.has(name)) { done.add(name); check(name[0].toUpperCase() + name.slice(1), 'Behaves as described', mark === '✔', mark === '✔' ? '' : o.slice(o.lastIndexOf('✖ ' + name)).slice(0, 700)) }
  if (!seen.length) check('Failure tests ran', 'Results are shown', false, o)
}
fs.writeFileSync(KEEP, JSON.stringify(kept, null, 1))
const after = free ? before : bridge('usage'), bad = rows.filter(r => !r.ok).length
console.log(`\n${after.trim()}\n${bad ? `${bad} of ${rows.length} tests FAILED` : `All ${rows.length} tests passed`}`)

const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), n = x => x.toLocaleString('en-US')
const table = (h, b) => `<div class="scroll"><table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${b.join('')}</table></div>`
fs.writeFileSync(path.join(here, 'TEST-REPORT.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Antigravity bridge: test report</title><style>
:root{--bg:#f6f7f5;--card:#fff;--ink:#1c2321;--soft:#56615d;--line:#d6dcd8;--ok:#1f6b45;--okb:#e4f3ea;--no:#a12b20;--nob:#fbe7e4;color-scheme:light dark}@media(prefers-color-scheme:dark){:root{--bg:#151a18;--card:#1e2522;--ink:#e8edea;--soft:#a9b5b0;--line:#38423e;--ok:#86d3a8;--okb:#1b3527;--no:#f2a79e;--nob:#40211d}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Segoe UI","Nirmala UI",system-ui,sans-serif}main{max-width:920px;margin:0 auto;padding:36px 20px 70px}h1{font-size:1.9rem;line-height:1.2;margin:0 0 6px}h2{font-size:1.2rem;margin:34px 0 10px}.soft{color:var(--soft)}.sum{font-size:1.25rem;font-weight:600;margin:18px 0}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:var(--card)}table{border-collapse:collapse;width:100%;min-width:600px;font-size:.94rem}th,td{text-align:left;vertical-align:top;padding:9px 13px;border-bottom:1px solid var(--line)}tr:last-child td{border:0}th{color:var(--soft)}td:first-child{white-space:nowrap}
.b{font-weight:700;font-size:.82rem;padding:2px 8px;border-radius:4px}.p{color:var(--ok);background:var(--okb)}.f{color:var(--no);background:var(--nob)}pre{white-space:pre-wrap;margin:6px 0 0;font-size:.82rem}</style></head><body><main>
<h1>Antigravity bridge: test report</h1><p class="soft">${new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })} · ${full ? 'full test' : free ? 'free test' : 'short test'} · ${e(after.trim())}</p><p class="sum">${bad ? `${rows.length - bad} of ${rows.length} passed, ${bad} failed` : `All ${rows.length} tests passed`}</p>
${[...new Set(rows.map(r => r.area))].map(a => `<h2>${e(a)}</h2>${table(['Test', 'What is tested', 'Expected', 'Result'], rows.filter(r => r.area === a).map(r => `<tr><td>${r.id}</td><td>${e(r.what)}${r.got ? `<pre>${e(r.got)}</pre>` : ''}</td><td>${e(r.want)}</td><td><span class="b ${r.ok ? 'p">PASS' : 'f">FAIL'}</span>${r.when ? `<br><span class="soft">run ${new Date(r.when).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>` : ''}</td></tr>`))}`).join('')}
${sizes.length ? `<h2>Tokens</h2>${table(['Job', 'Read by the engine', 'Read by Claude (estimate)', 'Time'], sizes.map(s => `<tr><td>${e(s.name)}</td><td>${n(s.engine)}</td><td>${n(s.claude)}</td><td>${s.seconds} s</td></tr>`))}<p class="soft">The engine number includes its own instructions. Claude's number is estimated from the length of the printed result.</p>` : ''}
</main></body></html>`)
const cellMd = v => String(v).replace(/\|/g, '\\|').replace(/\s+/g, ' ')
fs.writeFileSync(path.join(here, 'TEST-RESULTS.md'), `# Test results\n\n${new Date().toLocaleDateString('en-GB', { dateStyle: 'long' })}. **${bad ? `${rows.length - bad} of ${rows.length} passed` : `All ${rows.length} tests passed`}.**\n${rows.some(r => r.when) ? '\nTests marked with a time were run earlier and not repeated, to save quota.\n' : ''}${[...new Set(rows.map(r => r.area))].map(a => `\n## ${a}\n\n| Test | What is tested | Expected | Result |\n|---|---|---|---|\n${rows.filter(r => r.area === a).map(r => `| ${r.id} | ${cellMd(r.what)} | ${cellMd(r.want)} | ${r.ok ? 'Pass' : '**Fail**'}${r.when ? `, ${new Date(r.when).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : ''} |`).join('\n')}\n`).join('')}${sizes.length ? `\n## Tokens\n\n| Job | Read by the engine | Read by Claude (estimate) | Time |\n|---|---|---|---|\n${sizes.map(s => `| ${s.name} | ${n(s.engine)} | ${n(s.claude)} | ${s.seconds} s |`).join('\n')}\n\nThe engine number includes its own instructions. Claude's number is estimated from the length of the printed result.\n` : ''}`)
console.log('Report: TEST-REPORT.html and TEST-RESULTS.md'); process.exitCode = bad ? 1 : 0
