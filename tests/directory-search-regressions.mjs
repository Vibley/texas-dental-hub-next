import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
import vm from 'node:vm'

function load(file, dependencies = {}) {
  const exports = {}
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  vm.runInNewContext(source, { exports, URL, URLSearchParams, require: name => {
    if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`)
    return dependencies[name]
  } })
  return exports
}
const search = load('lib/directorySearch.ts', { './insurance': load('lib/insurance.ts'), './directory': load('lib/directory.ts') })
const query = new URLSearchParams('service=General+Dentistry&insurance=Aetna&availability=weekend&zip=77001&sort=reviews&shown=30&utm_source=test')
const parsed = search.readDirectorySearch(query)
assert.equal(parsed.shown, 30)
assert.equal(parsed.insurance, 'Aetna')
assert.equal(search.writeDirectorySearch(query, parsed).toString(), query.toString().replace('&shown=30', ''))
const cleared = search.writeDirectorySearch(query, { ...parsed, ...search.EMPTY_FILTERS, shown: 10 })
assert.equal(cleared.has('insurance'), false)
assert.equal(cleared.has('shown'), false)
assert.equal(cleared.get('sort'), 'reviews')
assert.equal(cleared.get('utm_source'), 'test')
const invalid = search.readDirectorySearch(new URLSearchParams('sort=bad&availability=bad&zip=a12b3456&shown=Infinity'))
assert.equal(invalid.sort, 'featured')
assert.equal(invalid.availability, '')
assert.equal(invalid.zip, '12345')
assert.equal(invalid.shown, 10)
const clinic = { id: '1', name: 'Example', city: 'Houston', address: 'Main St', services: ['General Dentistry'], insurances: ['Aetna', 'CareCredit'], weekend_open: 'yes', zip: '77001' }
assert.equal(search.filterDirectory([clinic], parsed, parsed.sort).length, 1)
assert.equal(search.filterDirectory([clinic], { ...parsed, insurance: 'Cigna' }, parsed.sort).length, 0)
assert.equal(search.clinicMatches(clinic, parsed).join('|'), 'Lists Aetna|Offers General Dentistry|Weekend hours listed|ZIP 77001')
assert.equal(search.clinicMatches(clinic, { ...search.EMPTY_FILTERS, insurance: 'CareCredit' }).length, 0)
const { getNearbyCities } = load('lib/nearbyCities.ts')
const cities = [
  { city_name: 'Houston', city_slug: 'houston', latitude: 29.7604, longitude: -95.3698 },
  { city_name: 'Pasadena', city_slug: 'pasadena', latitude: 29.6911, longitude: -95.2091 },
  { city_name: 'Dallas', city_slug: 'dallas', latitude: 32.7767, longitude: -96.797 },
  { city_name: 'Unknown', city_slug: 'unknown', latitude: null, longitude: null },
]
assert.equal(getNearbyCities(cities, 'houston').map(city => city.city_slug).join(','), 'pasadena')
assert.equal(getNearbyCities(cities, 'unknown').length, 0)
console.log('Passed: search URL round trips, resets, invalid parameters, matching reasons, filtering, and nearby cities.')
