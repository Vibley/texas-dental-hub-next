import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import vm from 'node:vm'

const exports = {}
vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/practiceHours.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, { exports })
const { parsePracticeHours } = exports
const grouped = parsePracticeHours('M,T,Th: 8:30a-5:30p, W: 7:30a-4:30p, F: 8a-2p')
assert.equal(grouped.rows.length, 5)
assert.equal(grouped.rows[1].day, 'Tuesday')
assert.equal(grouped.rows[1].hours, '8:30a-5:30p')
assert.equal(grouped.rows[2].hours, '7:30a-4:30p')
assert.equal(grouped.rows.some(row => row.day === 'Saturday'), false)
assert.equal(parsePracticeHours('Mon-Fri: 8am-5pm; Sat: Closed').rows.length, 6)
assert.equal(parsePracticeHours({ raw: JSON.stringify({ text: 'Monday: 9am-5pm' }) }).rows[0].day, 'Monday')
assert.equal(parsePracticeHours({ weekday_text: ['Monday: 8am-5pm', 'Tuesday: Closed'] }).rows[1].hours, 'Closed')
for (const text of ['By appointment', 'M-F 8-5', 'Tuesday: 8-5, Tuesday: 9-6', '8-5; Monday: 9-5', 'Moonday: 8-5']) {
  const result = parsePracticeHours(text)
  assert.equal(result.text, text)
  assert.equal(result.rows.length, 0)
}
assert.equal(parsePracticeHours(null).text, '')
console.log('Passed: grouped days, ranges, structured hours, missing days, and lossless fallback for unfamiliar or ambiguous schedules.')
