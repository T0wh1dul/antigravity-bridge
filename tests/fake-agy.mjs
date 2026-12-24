// Stand-in for agy in tests. FAKE sets how it behaves; it counts its runs in FAKE_COUNT.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
const a = process.argv.slice(2), mode = process.env.FAKE || 'ok'
if (a[0] === 'usage') { console.log('{"remaining_fraction":0.5}'); process.exit(0) }
const cf = process.env.FAKE_COUNT, n = Number(fs.existsSync(cf) ? fs.readFileSync(cf, 'utf8') : 0) + 1; fs.writeFileSync(cf, String(n))
fs.writeFileSync(cf + '.prompt', a[a.indexOf('-p') + 1]); fs.writeFileSync(cf + '.pid', String(process.pid))
const busy = path.join(path.dirname(cf), 'busy'); if (fs.existsSync(busy)) fs.writeFileSync(path.join(path.dirname(cf), 'overlap'), ''); else if (mode === 'ok') { fs.writeFileSync(busy, ''); await new Promise(r => setTimeout(r, 200)); fs.rmSync(busy) }
const ev = o => console.log(JSON.stringify(o)), end = (r, code = 0) => { ev({ event: 'result', result: { status: 'SUCCESS', usage: { total_tokens: 100 }, ...r } }); process.exit(code) }
if (mode === 'freeze' || (mode === 'freeze-once' && n === 1)) setInterval(() => {}, 1000)
else if (mode === 'empty') end({ response: '', denied_actions: [{ action: 'read_file', display_name: 'ReadFile' }] })
else if (mode === 'crash') { console.error('boom'); process.exit(3) }
else if (mode === 'quota') { console.error('RESOURCE_EXHAUSTED: weekly limit'); process.exit(3) }
else if (mode === 'garbage') { console.log('not json {{{'); process.exit(0) }
else {
  const files = fs.readdirSync('.').filter(f => /^(page|video)/.test(f)).sort(), seen = mode === 'skip' ? files.slice(0, -1) : files
  if (files[0]?.startsWith('video')) fs.writeFileSync(cf + '.size', spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', files[0]]).stdout)
  for (const f of mode === 'lie' ? [] : seen) ev({ event: 'step_update', step_update: { state: 'DONE', step_type: 'tool', tool_name: 'read_file', tool_info: { parameters: { Path: path.resolve(f), ...(process.env.FAKE_OPTIONS && { VideoOptions: JSON.parse(process.env.FAKE_OPTIONS) }) } } } })
  if (process.env.FAKE_SEARCH) ev({ event: 'step_update', step_update: { state: 'DONE', step_type: 'tool', tool_name: 'search_web', tool_info: { parameters: { query: 'x' } } } })
  end({ structured_output: { brief: process.env.FAKE_BRIEF || 'Answer.', claims: files.length ? [{ text: 'c', file: files.at(-1), at: '00:03', confidence: 'high' }] : [], timeline: files.map(f => ({ file: f, at: '00:03', note: 'n' })), unclear: [] } })
}
