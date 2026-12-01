import test from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import vm from 'node:vm'
import { readResearch } from '../research.mjs'

const window = {}
vm.runInNewContext(await readFile('assets/domain.js', 'utf8'), { window })
const { simulate, combine, visibleGraph, neighbors, describeRelationship, filterObservationsByPerspective, tradePartnerSummary } = window.domain
const initial = await readResearch('content/research')
const assumptions = initial.models['model:bamboo-example'].scenarios.base
const base = { acres: 10, start: 2026, horizon: 15, target: 1200000, targetAge: 5, targetMode: 'gross', assumptions }

test('mature gross target and user-selected acreages', () => {
  for (const acres of [5, 8, 10, 11, 15, 20]) {
    const result = simulate({ ...base, acres })
    assert.equal(result.minimum.acres, 10)
    assert.equal(result.rows[4].revenue, acres * 120000)
    assert.equal(result.gap, acres * 120000 - 1200000)
  }
  assert.equal(simulate({ ...base, target: 960000 }).minimum.acres, 8)
})

test('delayed, stabilized, recurring harvest with a finite productive life', () => {
  const changed = { ...assumptions, maturity: 6, harvestEvery: 2, productiveYears: 3 }
  const result = simulate({ ...base, assumptions: changed })
  assert.equal(result.minimum.acres, null)
  assert.equal(result.rows[4].output, 0)
  assert.equal(result.rows[5].output, 10000)
  assert.equal(result.rows[6].output, 0)
  assert.equal(result.rows[7].output, 10000)
  assert.equal(result.rows[8].output, 0)
  assert.equal(result.firstRevenue, 2031)
  assert.equal(simulate({ ...base, assumptions: { ...changed, stabilize: false } }).rows[5].revenue, null)
})

test('net targets require all costs and include fixed overhead', () => {
  const plan = { ...base, targetMode: 'net', target: 900000, assumptions: { ...assumptions, fixedCost: 50000 } }
  const result = simulate(plan)
  assert.equal(result.minimum.acres, 10)
  assert.equal(result.gap, 0)
  assert.equal(result.rows[0].establishment, 400000)
  assert.equal(result.rows[0].net, -700000)
  assert.equal(simulate({ ...plan, assumptions: { ...plan.assumptions, annualCost: null } }).minimum.acres, null)
  assert.equal(simulate({ ...plan, assumptions: { ...plan.assumptions, price: null } }).rows[4].revenue, null)
})

test('portfolio aligns concurrent and delayed plans by calendar year and flags incomplete totals', () => {
  const next = { ...base, acres: 5, start: 2028 }
  const plans = [base, next].map(plan => ({ plan, result: simulate(plan) }))
  const total = combine(plans)
  assert.equal(total.acreage, 15)
  assert.equal(total.firstRevenue, 2030)
  assert.equal(total.rows.find(row => row.year === 2030).revenue, 1200000)
  assert.equal(total.rows.find(row => row.year === 2032).revenue, 1800000)
  assert.equal(total.rows[0].cumulative, -650000)
  assert.equal(total.rows[1].cumulative, -900000)
  assert.equal(total.breakEven, 2032)
  const missing = { ...base, assumptions: { ...assumptions, establishment: null } }
  const incomplete = combine([{ plan: missing, result: simulate(missing) }])
  assert.equal(incomplete.incomplete, true)
  assert.equal(incomplete.rows[0].knownCosts, 250000)
  assert.equal(incomplete.rows[0].costs, null)
  assert.equal(incomplete.rows[4].cumulative, null)
  assert.equal(incomplete.breakEven, null)
})

test('expansion is local, bidirectional and de-duplicates shared nodes', () => {
  const root = 'product:perfume'
  const patchouli = 'material:patchouli-oil'
  const expanded = new Set([root])
  const current = () => visibleGraph(initial, root, expanded, new Map())
  assert(current().nodes.has(patchouli))
  assert(!current().nodes.has('product:soap'))
  expanded.add(patchouli)
  assert(current().nodes.has(root))
  assert(current().nodes.has('product:soap'))
  assert(current().nodes.has('processed:patchouli-feedstock'))
  assert(!current().nodes.has('part:patchouli-leaves'))
  expanded.add('processed:patchouli-feedstock')
  expanded.add('part:patchouli-leaves')
  assert(current().nodes.has('crop:patchouli'))
  expanded.add('product:incense-sticks')
  assert.equal([...current().nodes].filter(id => id === patchouli).length, 1)
  expanded.delete(patchouli)
  assert(!current().nodes.has('product:soap'))
})

const fixture = {
  schema_version: 1,
  dossier_id: 'test-cross-file',
  entities: [{ id: 'material:test-added', name: 'Test ingredient', type: 'industrial_material' }],
  relationships: [
    { from: 'product:perfume', to: 'material:test-added', type: 'uses_ingredient', evidence: ['source:test-only'] },
    { from: 'product:soap', to: 'material:test-added', type: 'uses_ingredient', evidence: ['source:test-only'] },
    { from: 'material:test-added', to: 'crop:patchouli', type: 'made_from', evidence: ['source:test-only'] }
  ],
  observations: [{ id: 'obs:test-only', entity: 'material:test-added', metric: 'import_value', value: 1200,
    currency: 'INR', unit: 'currency', geography: 'India', period: 'CY2025', scope: 'Test fixture',
    status: 'illustrative', evidence: ['source:test-only'] }],
  sources: [{ id: 'source:test-only', name: 'Fixture source', status: 'illustrative' }]
}
const markdown = record => '# Fixture\n\nTest narrative.\n\n```research-json\n' + JSON.stringify(record) + '\n```\n'
async function fixtureDirectory(context) {
  const parent = await mkdtemp(join(tmpdir(), 'farming-rk-test-'))
  context.after(() => rm(parent, { recursive: true, force: true }))
  await cp('content', join(parent, 'content'), { recursive: true })
  return parent
}

test('new Markdown dossier rebuilds entities, observations, and relationships without template edits', async context => {
  const parent = await fixtureDirectory(context)
  await cp('assets', join(parent, 'assets'), { recursive: true })
  await writeFile(join(parent, 'content/research/fixture.md'), markdown(fixture))
  const result = spawnSync(process.execPath, [resolve('build.mjs')], { cwd: parent, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  const database = JSON.parse(await readFile(join(parent, 'dist/research-data.json'), 'utf8'))
  assert.equal(database.observations['obs:test-only'].value, 1200)
  assert.equal(database.incoming['material:test-added'].length, 2)
  assert.equal(database.outgoing['material:test-added'].length, 1)
  const nodeRoute = database.entities['material:test-added'].path
  const page = await readFile(join(parent, 'dist', nodeRoute), 'utf8')
  assert.match(page, /Test ingredient/)
  assert.match(await readFile(join(parent, 'dist/products/index.html'), 'utf8'), /Perfume/)
  assert.match(await readFile(join(parent, 'dist/materials/index.html'), 'utf8'), /Test ingredient/)
  assert.match(await readFile(join(parent, 'dist/agriculture/index.html'), 'utf8'), /Bamboo/)
  assert.match(await readFile(join(parent, 'dist/explorer/index.html'), 'utf8'), /data-loading-status/)
  assert.match(await readFile(join(parent, 'dist/index.html'), 'utf8'), /Your shortlist is empty/)
  assert.match(database.dossiers['dossier:test-cross-file'].html, /Test narrative/)
  assert(new Set(window.domain.neighbors(database, 'crop:patchouli').map(link => link.id)).has('material:test-added'))
})

test('rejects invalid and unresolved IDs, duplicate definitions and incompatible units', async context => {
  const parent = await fixtureDirectory(context)
  const directory = join(parent, 'content/research')
  const broken = structuredClone(fixture)
  broken.entities.push({ id: 'product:perfume', name: 'Conflict', type: 'finished_product' })
  broken.entities.push({ id: 'bad id', name: 'Invalid ID', type: 'crop' })
  broken.relationships[0].to = 'material:missing'
  broken.observations[0].unit = 'kg'
  await writeFile(join(directory, 'invalid.md'), markdown(broken))
  await assert.rejects(readResearch(directory), error => {
    for (const message of ['conflicting definition', 'invalid ID', 'unresolved entity', 'incompatible value']) {
      assert.match(error.message, new RegExp(message))
    }
    assert(error.report.unresolved.length >= 1)
    return true
  })
})

test('natural relationship phrasing, geographic perspectives and partner separation', () => {
  const indonesiaLinks = neighbors(initial, 'country:indonesia')
  const patchouliLink = indonesiaLinks.find(link => link.id === 'material:patchouli-oil')
  assert(patchouliLink)
  const descIndonesia = describeRelationship(initial, 'country:indonesia', patchouliLink)
  assert.equal(descIndonesia.groupTitle, 'Products India imports from Indonesia')
  assert.equal(descIndonesia.sentence, 'India imports Patchouli oil from Indonesia.')
  assert(!/incoming|outgoing|uses ingredient|imported from/i.test(descIndonesia.groupTitle + ' ' + descIndonesia.sentence))

  const perfumeLink = neighbors(initial, 'product:perfume').find(link => link.id === 'material:patchouli-oil')
  assert.equal(describeRelationship(initial, 'product:perfume', perfumeLink).groupTitle, 'Ingredients used in Perfume')

  const cocoaLinks = neighbors(initial, 'material:cocoa-butter')
  const cocoaSupply = cocoaLinks.find(link => link.id === 'country:indonesia')
  assert.equal(describeRelationship(initial, 'material:cocoa-butter', cocoaSupply).groupTitle, 'Countries supplying Cocoa butter to India')

  const patchouliObs = initial.byEntity['material:patchouli-oil'].observations.map(id => initial.observations[id])
  assert(filterObservationsByPerspective(initial, patchouliObs, 'india').length > 0)
  assert.equal(filterObservationsByPerspective(initial, patchouliObs, 'global').length, 0)
  assert.equal(filterObservationsByPerspective(initial, patchouliObs, 'country:indonesia').length, 1)
  assert.equal(filterObservationsByPerspective(initial, patchouliObs, 'country:china').length, 0)

  const summary = tradePartnerSummary(initial, 'material:patchouli-oil', 'country:indonesia', 'country:india')
  assert.equal(summary.partnerShare[0].value, 90.1)
  assert.equal(summary.partnerFlows.length, 0)
  assert.equal(summary.totalImportValue.value, 686)
})

test('pathway category filtering hides filtered edges without changing exploration state', () => {
  const expanded = new Set(['product:chocolate', 'material:cocoa-butter', 'country:indonesia'])
  const all = visibleGraph(initial, 'product:chocolate', expanded, new Map())
  assert(all.nodes.has('country:indonesia'))
  assert(all.nodes.has('material:patchouli-oil'))

  const materialOnly = visibleGraph(initial, 'product:chocolate', expanded, new Map(), 10, new Set(['material']))
  assert(materialOnly.nodes.has('material:cocoa-butter'))
  assert(!materialOnly.nodes.has('country:indonesia'))
  assert(!materialOnly.nodes.has('material:patchouli-oil'))

  const restored = visibleGraph(initial, 'product:chocolate', expanded, new Map())
  assert(restored.nodes.has('country:indonesia'))
  assert(restored.nodes.has('material:patchouli-oil'))
})

test('validates optional reportingCountry on trade relationships', async context => {
  const parent = await fixtureDirectory(context)
  const directory = join(parent, 'content/research')
  const doc = structuredClone(fixture)
  doc.relationships.push({
    from: 'material:test-added',
    type: 'exported_to',
    to: 'country:indonesia',
    reportingCountry: 'product:perfume',
    evidence: ['source:test-only']
  })
  await writeFile(join(directory, 'bad-reporter.md'), markdown(doc))
  await assert.rejects(readResearch(directory), /invalid reportingCountry/)
})
