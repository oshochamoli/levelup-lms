import fs from 'node:fs'
const file = process.argv[2], d = JSON.parse(fs.readFileSync(file)), errs = []
const course = JSON.parse(fs.readFileSync(new URL(`../content/${d.role}.json`, import.meta.url)))
const known = new Set(course.concepts.map(c => c.id)), words = s => s.trim().split(/\s+/).length
for (const l of d.lessons) {
  const ok = (c, m) => c || errs.push(`${l.id}: ${m}`), n = (a, lo, hi, m) => ok(a?.length >= lo && a.length <= hi, `${m}: need ${lo}-${hi}, got ${a?.length}`)
  ok(known.has(l.id), 'id is not a concept'); ok(words(l.promise) <= 14, 'promise too long'); n(l.beats, 5, 8, 'beats'); n(l.recap, 3, 3, 'recap')
  ok(l.beats.filter(b => b.figure).length >= 3, 'needs 3 figures'); ok(l.beats.filter(b => b.check).length === 2, 'needs 2 checks')
  ok(new Set(l.beats.map(b => b.id)).size === l.beats.length, 'duplicate beat id'); ok(!l.beats[0].check, 'starts with a check')
  const taught = new Set()
  for (const b of l.beats) {
    const at = m => `${b.id}: ${m}`, short = (s, m) => ok(typeof s === 'string' && s && words(s) <= 25, at(`${m} missing or over 25 words`))
    if (b.check) { const c = b.check; n(c.options, 3, 3, at('options')); ok(c.answer >= 0 && c.answer < 3, at('answer')); ok(taught.has(c.teaches), at('teaches is not an earlier beat')); c.options.forEach(o => short(o.why, 'why')); continue }
    taught.add(b.id); ok(words(b.heading) <= 8, at('heading too long')); ok(words(b.text) <= 45, at('text too long'))
    const f = b.figure; if (!f) continue
    if (f.kind === 'flow') { n(f.nodes, 2, 4, at('nodes')); n(f.steps, 2, 6, at('steps')); const ids = f.nodes.map(x => x.id); f.steps.forEach(s => { ok(ids.includes(s.from) && ids.includes(s.to) && s.from !== s.to, at('bad step')); short(s.note, 'note') }) }
    else if (f.kind === 'sort') { n(f.buckets, 2, 3, at('buckets')); n(f.items, 4, 6, at('items')); const ids = f.buckets.map(x => x.id); f.items.forEach(i => { ok(ids.includes(i.bucket), at('bad bucket')); short(i.why, 'why') }); ok(ids.every(i => f.items.some(x => x.bucket === i)), at('empty bucket')) }
    else if (f.kind === 'dial') { n(f.outputs, 1, 3, at('outputs')); n(f.stops, 3, 6, at('stops')); f.stops.forEach(s => { ok(s.values.length === f.outputs.length && s.values.every((v, i) => v >= 0 && v <= f.outputs[i].max), at('bad values')); short(s.note, 'note') }) }
    else if (f.kind === 'code') { n(f.lines, 1, 12, at('lines')); ok(f.lines.every(x => x.length <= 60), at('line over 60 chars')); n(f.steps, 2, 6, at('steps')); f.steps.forEach(s => { ok(s.lines.length && s.lines.every(x => x >= 1 && x <= f.lines.length), at('bad line number')); short(s.note, 'note') }) }
    else if (f.kind === 'order') { n(f.items, 3, 6, at('items')); short(f.why, 'why') }
    else if (f.kind === 'compose') { n(f.slots, 2, 3, at('slots')); f.slots.forEach(s => { ok(f.template.includes(`{${s.id}}`), at('slot not in template')); n(s.options, 2, 3, at('slot options')); ok(s.options.filter(o => o.good).length === 1, at('needs one good option')); s.options.forEach(o => short(o.note, 'note')) }) }
    else ok(false, at(`unknown figure ${f.kind}`))
  }
}
console.log(errs.length ? errs.join('\n') : `ok: ${d.lessons.length} lessons`); process.exit(errs.length ? 1 : 0)
