import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

function load(file, mocks = {}) {
  const exports = {}
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  })
  vm.runInNewContext(outputText, {
    exports,
    require: name => mocks[name],
    process: { env: {} },
  })
  return exports
}

const clinic = {
  id: 'correct-office',
  name: 'Dental Group',
  city: 'Fort Worth',
  address: '123 Main St, Suite 4',
  zip: '76102',
}
const writes = []
const supabase = {
  from(table) {
    if (table === 'clinics') {
      return {
        select() { return this },
        eq(column, value) {
          assert.equal(column, 'id')
          return { maybeSingle: async () => ({ data: value === clinic.id ? clinic : null }) }
        },
      }
    }
    return {
      async insert(rows) {
        writes.push([table, Array.isArray(rows) ? rows[0] : rows])
        return { error: null }
      },
    }
  },
}

const mocks = {
  '@supabase/supabase-js': { createClient: () => supabase },
  'next/server': { NextResponse: Response },
  '@/lib/requestedClinic': load('lib/requestedClinic.ts'),
}
const leads = load('app/api/leads/route.ts', mocks)
const events = load('app/api/track-call/route.ts', mocks)
const request = body => new Request('http://localhost', {
  method: 'POST',
  body: JSON.stringify(body),
})
const payload = {
  clinic_id: clinic.id,
  clinic_name: 'Another Dental Group',
  clinic_address: 'Another address',
  city: 'another-city',
  source_page: '/',
}

assert.equal((await leads.POST(request({ ...payload, patient_name: 'Patient' }))).status, 200)
for (const source_position of ['card_call_button', 'appointment_modal_open', 'appointment_submit']) {
  assert.equal((await events.POST(request({ ...payload, source_position }))).status, 200)
}
assert.deepEqual(writes.map(([table]) => table), [
  'leads', 'call_clicks', 'clinic_events', 'clinic_events', 'clinic_events',
])
for (const [table, row] of writes) {
  assert.equal(row.clinic_name, clinic.name)
  assert.equal(row.city, 'fort-worth')
  if (table === 'call_clicks') continue
  assert.equal(row.clinic_id, clinic.id)
  assert.equal(row.clinic_address, '123 Main St, Suite 4, Fort Worth, TX 76102')
}
assert.equal(writes[0][1].patient_name, 'Patient')
assert.equal(writes[0][1].source_page, '/')
assert.equal(writes[4][1].source_page, '/')
assert.equal((await leads.POST(request({ ...payload, clinic_id: 'missing' }))).status, 404)
assert.equal((await events.POST(request({ source_position: 'appointment_submit' }))).status, 400)
assert.equal(writes.length, 5)
const clinicPath = '/dentists/fort-worth/dental-group'
assert.equal((await leads.POST(request({ ...payload, source_page: clinicPath }))).status, 200)
assert.equal(writes[5][1].source_page, clinicPath)

clinic.address = '123 Main St, Fort Worth, TX 76102'
assert.equal((await mocks['@/lib/requestedClinic'].findRequestedClinic(supabase, clinic.id)).clinic_address, clinic.address)
clinic.google_formatted_address = '125 Main Street, Fort Worth, TX 76102, USA'
assert.equal((await mocks['@/lib/requestedClinic'].findRequestedClinic(supabase, clinic.id)).clinic_address, clinic.google_formatted_address)
console.log('Passed: clinic ID lookup, canonical address snapshots, and lead and event writes.')
