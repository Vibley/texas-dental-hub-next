import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import vm from 'node:vm'
import { createRequire } from 'node:module'

const runtimeRequire = createRequire(import.meta.url)
let failingTable = null
const selections = []
const failure = { code: '42501', message: 'permission denied' }
const clinic = { id: '1', name: 'Test Dental', city: 'Houston' }
const supabase = {
  from(table) {
    const query = {
      select(columns) { selections.push([table, columns]); return this },
      eq() { return this },
      ilike() { return this },
      order() { return this },
      then(resolve, reject) {
        return Promise.resolve(table === failingTable
          ? { data: null, error: failure }
          : { data: table === 'clinics' ? [clinic] : [{ city_slug: 'houston' }], error: null }
        ).then(resolve, reject)
      },
    }
    return query
  },
  rpc() { return Promise.resolve({ data: [] }) },
}
function load(file) {
  const exports = {}
  const mocks = {
    '@/app/components/PracticeThumbnail': { default: () => null },
    '@/app/components/RatingStars': { default: () => null },
    '@/lib/nearbyCities': {getNearbyCities: () => []}, '@/app/components/DirectoryBackLink': {default: () => null},
    '@/app/components/Icon': { default: () => null },
    '@/app/components/PhoneNumber': {default: () => null}, '@/app/components/PracticeHours': { default: () => null },
    '@/lib/supabase': { supabase },
    '@/lib/city': { requireCity: async () => ({ city_name: 'Houston', city_slug: 'houston' }) },
    '@/lib/insurance': { insurancePlans: () => [], isCareCredit: () => false },
    'next/navigation': { notFound: () => { throw new Error('NOT_FOUND') } },
    './HomeClient': { default: () => null },
    './CityClient': { default: () => null },
    '@/app/components/ScrollToTop': { default: () => null },
    '@/app/components/CardCTA': { default: () => null },
  }
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText
  vm.runInNewContext(code, { exports, require: name => name.endsWith('.css') ? {} : name in mocks ? mocks[name] : runtimeRequire(name) })
  return exports
}
const home = load('app/page.tsx')
const city = load('app/dentists/[city]/page.tsx')
const detail = load('app/dentists/[city]/[slug]/page.tsx')
const params = Promise.resolve({ city: 'houston', slug: 'test-dental' })

failingTable = 'city_seo_content'
await assert.rejects(home.default(), /Unable to load directory cities/)
await assert.rejects(city.generateStaticParams(), /Unable to load directory cities/)
failingTable = 'clinics'
for (const action of [home.default, () => city.default({ params }), () => detail.default({ params }), () => detail.generateMetadata({ params })]) {
  await assert.rejects(action(), error => /Unable to load dental practices/.test(error.message) && error.cause.code === '42501')
}
failingTable = null
const page = await home.default()
assert.equal(page.props.initialClinics[0].id, '1')
for (const [table, columns] of selections) {
  if (table !== 'clinics') continue
  assert.notEqual(columns.trim(), '*')
  assert.doesNotMatch(columns, /stripe_|\bemail2?\b/)
}
console.log('Passed: directory permission failures remain errors; successful queries render records; clinic queries exclude private fields.')
