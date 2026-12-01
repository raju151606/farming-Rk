import { readdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { marked } from 'marked'

export const types = {
  finished_product: 'Finished product', industry: 'Industry', industrial_material: 'Industrial material',
  processed_material: 'Processed material', crop: 'Crop', species: 'Species', variety: 'Variety',
  plant_part: 'Plant part', process: 'Process', country: 'Country', company: 'Company'
}
export const statuses = ['verified', 'reported_unverified', 'illustrative', 'research_pending']
export const metrics = {
  market_size: ['currency'], consumption: ['output', 'currency'], historical_cagr: ['percent'], forecast_cagr: ['percent'],
  import_value: ['currency'], export_value: ['currency'], import_quantity: ['output'], export_quantity: ['output'],
  net_import_value: ['signed_currency'], net_import_quantity: ['signed_output'], supplier_share: ['percent'], unit_price: ['price'], specifications: ['text'], processing_requirements: ['text'],
  substitution: ['text'], export_potential: ['text'], suitability: ['text'], application_suitability: ['text'], planting_density: ['density'],
  maturity: ['years'], annual_growth: ['text', 'output', 'yield'], harvest_frequency: ['text'],
  productive_life: ['years'], saleable_yield: ['yield'], economics: ['text', 'currency', 'cost'],
  pricing_basis: ['text'], manufacturer: ['text'], buyer: ['text']
}
const farm = ['crop', 'species', 'variety']
const supply = ['industrial_material', 'processed_material', 'plant_part']
const edgeTypes = {
  uses_ingredient: [['finished_product', 'industrial_material'], ['industrial_material']],
  made_from: [['industrial_material', 'processed_material'], [...supply, ...farm]],
  has_species: [['crop'], ['species']],
  has_variety: [['species'], ['variety']],
  has_part: [farm, ['plant_part']],
  harvested_from: [['plant_part', 'processed_material'], [...farm, 'plant_part']],
  processed_into: [[...farm, ...supply], supply],
  uses_process: [supply, ['process']],
  used_by: [['finished_product', ...supply], ['industry', 'company']],
  alternative_to: [supply, supply],
  manufactured_by: [['finished_product', ...supply], ['company']],
  supplied_by: [['finished_product', ...supply], ['company']],
  buys: [['company'], ['finished_product', ...supply, ...farm]],
  exported_to: [['finished_product', ...supply, ...farm], ['country']],
  imported_from: [['finished_product', ...supply, ...farm], ['country']]
}
const idPattern = /^[a-z][a-z0-9-]*:[a-z0-9]+(?:-[a-z0-9]+)*$/
const outputUnits = ['kg', 't', 'culm', 'unit', 'L']
const currencies = ['INR', 'USD', 'EUR']
const number = value => typeof value === 'number' && Number.isFinite(value)
const nonnegative = value => number(value) && value >= 0
const positiveInteger = value => Number.isInteger(value) && value > 0
const text = value => typeof value === 'string' && value.trim().length > 0
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const list = ['entities', 'relationships', 'observations', 'models', 'sources']
const url = value => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
}

function unitMatches(row, group) {
  const { unit, currency, value } = row
  if (group === 'text') return text(value) && unit === undefined && currency === undefined
  if (!number(value)) return false
  if (group === 'percent') return unit === '%' && currency === undefined
  if (group === 'years') return value >= 0 && unit === 'year' && currency === undefined
  if (group === 'density') return value >= 0 && ['plants/acre', 'clumps/acre', 'plants/ha', 'clumps/ha'].includes(unit) && currency === undefined
  if (group === 'currency' || group === 'signed_currency') return (group === 'signed_currency' || value >= 0) && ['currency', 'million', 'crore'].includes(unit) && currencies.includes(currency)
  if (group === 'price') return value >= 0 && outputUnits.some(output => unit === 'currency/' + output) && currencies.includes(currency)
  if (group === 'cost') return value >= 0 && unit === 'currency/acre' && currencies.includes(currency)
  if (group === 'output' || group === 'signed_output') return (group === 'signed_output' || value >= 0) && outputUnits.includes(unit) && currency === undefined
  if (group === 'yield') return value >= 0 && outputUnits.some(output => unit === output + '/acre/year') && currency === undefined
  return false
}

export async function readResearch(directory) {
  const files = (await readdir(directory)).filter(file => file.endsWith('.md')).sort()
  const definitions = Object.fromEntries([...list, 'dossiers'].map(kind => [kind, new Map()]))
  const errors = []
  const require = (ok, file, message) => {
    if (!ok) errors.push(file + ': ' + message)
    return Boolean(ok)
  }
  const insert = (map, id, row, file) => {
    if (!require(typeof id === 'string' && idPattern.test(id), file, 'invalid ID ' + String(id))) return
    const previous = map.get(id)
    if (require(!previous, file, `conflicting definition of ${id} (first defined in ${previous?.file})`)) {
      map.set(id, { ...row, file })
    }
  }
  for (const file of files) {
    const markdown = await readFile(join(directory, file), 'utf8')
    const tokens = marked.lexer(markdown)
    const manifests = tokens.filter(token => token.type === 'code' && token.lang === 'research-json')
    if (!require(manifests.length === 1, file, 'expected exactly one fenced research-json manifest')) continue
    let manifest
    try { manifest = JSON.parse(manifests[0].text) } catch (error) {
      require(false, file, 'invalid JSON: ' + error.message)
      continue
    }
    if (!require(object(manifest) && manifest.schema_version === 1, file, 'unsupported schema version')) continue
    const dossierId = 'dossier:' + manifest.dossier_id
    if (!require(text(manifest.dossier_id) && idPattern.test(dossierId), file, 'invalid dossier_id')) continue
    const narrative = tokens.filter(token => token !== manifests[0]).map(token => token.raw).join('')
    insert(definitions.dossiers, dossierId, { id: dossierId, narrative }, file)
    for (const kind of list) {
      const rows = manifest[kind] ?? []
      if (!require(Array.isArray(rows), file, kind + ' must be an array')) continue
      for (const row of rows) {
        if (!require(object(row), file, kind + ' must contain objects')) continue
        const id = kind === 'relationships' ? relationshipId(row) : row.id
        insert(definitions[kind], id, { ...row, id, dossierId }, file)
      }
    }
  }

  const { entities, relationships, observations, models, sources, dossiers } = definitions
  const entity = (id, file) => require(entities.has(id), file, 'unresolved entity ' + id) && entities.get(id)
  const evidence = row => require(Array.isArray(row.evidence) && row.evidence.length > 0, row.file, row.id + ' needs evidence') &&
    row.evidence.forEach(id => require(sources.has(id), row.file, 'unresolved source ' + id))
  for (const row of sources.values()) {
    require(row.id.startsWith('source:') && text(row.name) && statuses.includes(row.status) &&
      (row.url === undefined || url(row.url)) && (row.note === undefined || text(row.note)), row.file, row.id + ' has invalid source fields')
  }
  for (const row of entities.values()) {
    require(Object.hasOwn(types, row.type) && text(row.name), row.file, row.id + ' has invalid entity type or name')
    require(row.aliases === undefined || (Array.isArray(row.aliases) && row.aliases.every(text)), row.file, row.id + ' has invalid aliases')
    require(row.profile === undefined || /^\d{3}$/.test(row.profile), row.file, row.id + ' has invalid historical profile')
    require(row.summary === undefined || text(row.summary), row.file, row.id + ' has invalid summary')
  }
  for (const row of relationships.values()) {
    const from = entity(row.from, row.file)
    const to = entity(row.to, row.file)
    const allowed = Object.hasOwn(edgeTypes, row.type) && edgeTypes[row.type]
    require(allowed && from && to && row.from !== row.to && allowed[0].includes(from.type) && allowed[1].includes(to.type), row.file, row.id + ' has incompatible endpoints or relationship type')
    require(row.qualifier === undefined || text(row.qualifier), row.file, row.id + ' has invalid qualifier')
    if (from?.type === 'company' || to?.type === 'company') {
      require(['potential', 'confirmed', 'research_pending'].includes(row.counterparty), row.file, row.id + ' needs a counterparty status')
    }
    if (row.reportingCountry !== undefined) {
      const reporter = entity(row.reportingCountry, row.file)
      require(['imported_from', 'exported_to'].includes(row.type) && reporter?.type === 'country' && row.reportingCountry !== row.to,
        row.file, row.id + ' has invalid reportingCountry')
    }
    evidence(row)
  }
  for (const row of observations.values()) {
    entity(row.entity, row.file)
    const groups = Object.hasOwn(metrics, row.metric) && metrics[row.metric]
    require(row.id.startsWith('obs:') && groups && groups.some(group => unitMatches(row, group)), row.file, row.id + ' has unknown metric or incompatible value, unit or currency')
    require(statuses.includes(row.status) && text(row.period) && text(row.geography) && text(row.scope) &&
      [row.methodology, row.hs, row.nomenclature].every(value => value === undefined || text(value)), row.file, row.id + ' needs valid period, geography, scope and evidence status')
    if (row.geoEntity !== undefined) require(entity(row.geoEntity, row.file)?.type === 'country', row.file, row.id + ' geography must reference a country')
    if (row.partner !== undefined) require(entity(row.partner, row.file)?.type === 'country', row.file, row.id + ' partner must reference a country')
    if (row.forecast !== undefined) require(typeof row.forecast === 'boolean' &&
      !(row.metric === 'historical_cagr' && row.forecast) && !(row.metric === 'forecast_cagr' && !row.forecast),
    row.file, row.id + ' has an incompatible forecast flag')
    evidence(row)
  }
  for (const row of models.values()) {
    const owner = entity(row.entity, row.file)
    require(row.id.startsWith('model:') && farm.includes(owner?.type) && text(row.name) && text(row.plantation) &&
      row.currency === 'INR' && outputUnits.includes(row.unit) && statuses.includes(row.status), row.file, row.id + ' has invalid model owner, plantation, output unit, currency or status')
    const variants = Object.entries(object(row.scenarios) ? row.scenarios : {})
    require(variants.length && variants.some(([key]) => key === 'base'), row.file, row.id + ' needs a base scenario')
    for (const [key, scenario] of variants) {
      const fields = ['price', 'establishment', 'annualCost', 'fixedCost']
      require(['base', 'conservative', 'optimistic'].includes(key) && object(scenario) &&
        [scenario.maturity, scenario.productiveYears, scenario.harvestEvery].every(n => n === null || (positiveInteger(n) && n <= 100)) &&
        Array.isArray(scenario.yieldSchedule) && scenario.yieldSchedule.length <= 100 && scenario.yieldSchedule.length > 0 &&
        scenario.yieldSchedule.every(value => value === null || nonnegative(value)) &&
        typeof scenario.stabilize === 'boolean' && fields.every(field => scenario[field] === null || nonnegative(scenario[field])),
      row.file, row.id + ' has invalid assumptions in ' + key)
    }
    evidence(row)
  }
  if (!entities.size) errors.push('No valid entities in research files')
  const report = { files, counts: Object.fromEntries(Object.entries(definitions).map(([key, map]) => [key, map.size])),
    unresolved: errors.filter(error => error.includes('unresolved')), errors }
  if (errors.length) throw Object.assign(new Error(errors.join('\n')), { report })

  const result = Object.fromEntries(Object.entries(definitions).map(([key, map]) => [key, Object.fromEntries(map)]))
  const outgoing = Object.fromEntries([...entities.keys()].map(id => [id, []]))
  const incoming = Object.fromEntries([...entities.keys()].map(id => [id, []]))
  const byEntity = Object.fromEntries([...entities.keys()].map(id => [id, { observations: [], models: [] }]))
  for (const row of relationships.values()) {
    outgoing[row.from].push(row.id)
    incoming[row.to].push(row.id)
  }
  for (const row of observations.values()) byEntity[row.entity].observations.push(row.id)
  for (const row of models.values()) byEntity[row.entity].models.push(row.id)
  return { ...result, incoming, outgoing, byEntity, types, report }
}

function relationshipId(row) {
  const key = JSON.stringify([row.from, row.type, row.to, ...(row.reportingCountry ? [row.reportingCountry] : [])])
  return 'edge:' + createHash('sha256').update(key).digest('hex').slice(0, 24)
}
