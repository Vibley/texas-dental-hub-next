import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import vm from 'node:vm'
import { createRequire } from 'node:module'
const runtimeRequire = createRequire(import.meta.url)
function load(file, mocks = {}) {
  const exports = {}
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText
  vm.runInNewContext(code, { exports, require: name => name.endsWith('.css') ? {} : name in mocks ? mocks[name] : runtimeRequire(name) })
  return exports
}
const insurance = load('lib/insurance.ts')
assert.deepEqual(Array.from(insurance.insurancePlans(['Aetna', 'CareCredit', 'care credit', 'Delta Dental'])), ['Aetna', 'Delta Dental'])
assert.equal(insurance.insurancePlans(null).length, 0)
let city = { city_slug: 'houston', city_name: 'Houston' }
let error = null
const clinic = { name: '</script> Dental', city: 'Houston', address: '123 Main St, Houston, TX 77001', zip: '77001', insurances: ['CareCredit'], google_rating: 4.9, google_review_count: 42 }
const queries = []
const supabase = {
  from(table) {
    const query = { select() { return this }, eq(key, value) { queries.push([table,key,value]); return this }, order() { return this }, maybeSingle() { return Promise.resolve({data: city, error}) }, then(resolve) { return Promise.resolve({data: [clinic], error: null}).then(resolve) } }
    return query
  }, rpc() { return Promise.resolve({data: []}) }
}
const notFound = () => { throw new Error('NOT_FOUND') }
const cityModule = load('lib/city.ts', { react: {cache: fn => fn}, 'next/navigation': {notFound}, '@/app/components/Icon': {default: () => null}, '@/app/components/PhoneNumber': {default: () => null}, '@/app/components/PracticeHours': {default: () => null}, '@/lib/supabase': {supabase} })
const mocks = {
    '@/app/components/PracticeThumbnail': { default: () => null },
    '@/app/components/RatingStars': { default: () => null },
    '@/lib/nearbyCities': {getNearbyCities: () => []}, '@/app/components/DirectoryBackLink': {default: () => null}, '@/app/components/PhoneNumber': {default: () => null}, '@/app/components/Icon': {default: () => null}, '@/app/components/PracticeHours': {default: () => null}, '@/lib/city': cityModule, '@/lib/supabase': {supabase}, '@/lib/insurance': insurance, 'next/navigation': {notFound}, './CityClient': {default: () => null}, '@/app/components/ScrollToTop': {default: () => null}, '@/app/components/CardCTA': {default: () => null} }
const cityPage = load('app/dentists/[city]/page.tsx', mocks)
const detail = load('app/dentists/[city]/[slug]/page.tsx', mocks)
async function main() {
  for (const slug of ['%', 'Houston', 'houston_tx', 'houston tx']) {
    const before = queries.length
    await assert.rejects(cityModule.requireCity(slug), /NOT_FOUND/)
    assert.equal(queries.length, before)
  }
  city = null
  await assert.rejects(cityPage.default({params: Promise.resolve({city:'unknown'})}), /NOT_FOUND/)
  await assert.rejects(cityPage.generateMetadata({params: Promise.resolve({city:'unknown'})}), /NOT_FOUND/)
  await assert.rejects(detail.default({params: Promise.resolve({city:'unknown',slug:'dental'})}), /NOT_FOUND/)
  city = {city_slug:'houston', city_name:'Houston'}
  error = {message:'offline'}
  await assert.rejects(cityModule.requireCity('houston'), /Unable to load/)
  error = null
  const tree = await cityPage.default({params: Promise.resolve({city:'houston'})})
  const script = tree.props.children.find(child => child.type === 'script')
  const json = script.props.dangerouslySetInnerHTML.__html
  assert.equal(json.includes('</script>'), false)
  const schema = JSON.parse(json)
  assert.equal(schema.itemListElement[0]['@type'], 'ListItem')
  assert.equal(schema.itemListElement[0].item['@type'], 'Dentist')
  assert.equal(schema.itemListElement[0].item.address.streetAddress, '123 Main St')
  const detailTree = await detail.default({params: Promise.resolve({city:'houston',slug:'script-dental'})})
  const detailSchema = JSON.parse(detailTree.props.children[0].props.dangerouslySetInnerHTML.__html)
  assert.equal(detailSchema.aggregateRating, undefined)
  assert.equal(detailSchema.address.streetAddress, '123 Main St')
  const { renderToStaticMarkup } = runtimeRequire('react-dom/server')
  const detailHtml = renderToStaticMarkup(detailTree)
  assert.match(detailHtml, /<h2>Financing<\/h2>/)
  assert.doesNotMatch(detailHtml, /my dental insurance/)
  const formModule = load('app/components/AppointmentForm.tsx', {
    './Icon': {default: () => null},
    react: {useState: () => [false, () => {}]},
    '@/lib/analytics': {trackEvent: () => {}},
    '@/lib/trackingIdentity': {getTrackingIdentity: () => ({})}
  })
  const formHtml = renderToStaticMarkup(formModule.default({titleId: 'dialog-title', clinicName: 'Dental', city: 'houston', onClose: () => {}}))
  assert.match(formHtml, /<h2 id="dialog-title">/)
  assert.equal((formHtml.match(/<label>/g) || []).length, 4)
  console.log('Passed: city rejection, metadata rejection, database errors, insurance separation, ItemList nesting, address fields, JSON-LD escaping, and removal of imported rating markup.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
