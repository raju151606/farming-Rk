function createDomain() {
  const positive = value => Number.isFinite(value) && value > 0
  const available = value => Number.isFinite(value) && value >= 0
  const sum = (a, b) => a === null || b === null ? null : a + b

  function yieldAt(assumptions, year) {
    const { maturity, productiveYears, harvestEvery, yieldSchedule, stabilize } = assumptions
    if (!positive(maturity)) return null
    if (year < maturity) return 0
    if (!positive(productiveYears) || !positive(harvestEvery)) return null
    if (year >= maturity + productiveYears || (year - maturity) % harvestEvery !== 0) return 0
    if (year <= yieldSchedule.length) return yieldSchedule[year - 1]
    return stabilize ? yieldSchedule.at(-1) : null
  }

  function cashAt(plan, age) {
    const { assumptions, acres } = plan
    const yieldPerAcre = yieldAt(assumptions, age)
    const output = available(yieldPerAcre) ? yieldPerAcre * acres : null
    const revenue = output === 0 ? 0 : output !== null && available(assumptions.price) ? output * assumptions.price : null
    const establishment = age === 1 ? (available(assumptions.establishment) ? assumptions.establishment * acres : null) : 0
    const annual = available(assumptions.annualCost) ? assumptions.annualCost * acres : null
    const fixed = available(assumptions.fixedCost) ? assumptions.fixedCost : null
    const operations = sum(annual, fixed)
    const costs = sum(establishment, operations)
    return { year: plan.start + age - 1, output, revenue, establishment, operations, costs,
      knownCosts: (establishment ?? 0) + (annual ?? 0) + (fixed ?? 0),
      net: revenue === null || costs === null ? null : revenue - costs }
  }

  function addCumulative(rows) {
    let cumulative = 0
    return rows.map(row => {
      cumulative = sum(cumulative, row.net)
      return { ...row, cumulative }
    })
  }

  function minimumArea(plan) {
    if (!available(plan.target)) return { acres: null, reason: 'Enter an income target.' }
    if (!Number.isInteger(plan.targetAge) || plan.targetAge < 1 || plan.targetAge > plan.horizon) {
      return { acres: null, reason: 'Target production year must be inside the investment horizon.' }
    }
    const one = cashAt({ ...plan, acres: 1 }, plan.targetAge)
    if (one.revenue === null) return { acres: null, reason: 'Saleable yield and price are required.' }
    if (plan.targetMode === 'net' && one.net === null) return { acres: null, reason: 'Complete the cost assumptions for a net-income target.' }
    const fixedCost = plan.targetMode === 'net' ? plan.assumptions.fixedCost : 0
    const contribution = plan.targetMode === 'net' ? one.net + fixedCost : one.revenue
    if (contribution <= 0) return { acres: null, reason: 'No positive per-acre contribution in the target year.' }
    return { acres: (plan.target + fixedCost) / contribution, reason: '' }
  }

  function simulate(plan) {
    if (!positive(plan.acres) || !Number.isInteger(plan.horizon) || plan.horizon < 1 || plan.horizon > 100 ||
        !Number.isInteger(plan.start) || plan.start < 1 || plan.start > 9999) {
      return { rows: [], minimum: { acres: null, reason: 'Enter positive acreage, a planting year and a 1–100 year horizon.' },
        firstRevenue: null, breakEven: null, gap: null }
    }
    const rows = addCumulative(Array.from({ length: plan.horizon }, (_, index) => cashAt(plan, index + 1)))
    const minimum = minimumArea(plan)
    const row = rows[plan.targetAge - 1]
    const achieved = plan.targetMode === 'net' ? row?.net : row?.revenue
    return { rows, minimum, gap: available(plan.target) && Number.isFinite(achieved) ? achieved - plan.target : null,
      ...milestones(rows) }
  }

  function milestones(rows) {
    let deficit = false
    let breakEven = null
    for (const row of rows) {
      if (row.cumulative < 0) deficit = true
      if (deficit && row.cumulative !== null && row.cumulative >= 0 && breakEven === null) breakEven = row.year
    }
    const first = rows.findIndex(row => row.revenue > 0)
    const firstRevenue = first >= 0 && rows.slice(0, first).every(row => row.revenue !== null) ? rows[first].year : null
    return { breakEven, firstRevenue }
  }

  function combine(plans) {
    const years = new Map()
    let acreage = 0
    const withheld = plans.some(({ result }) => !result.rows.length)
    for (const { plan, result } of plans) {
      acreage = sum(acreage, positive(plan.acres) ? plan.acres : null)
      for (const row of result.rows) {
        const total = years.get(row.year) ?? { year: row.year, acres: 0, revenue: 0, establishment: 0,
          operations: 0, costs: 0, knownRevenue: 0, knownCosts: 0, net: 0 }
        total.acres += plan.acres
        for (const key of ['revenue', 'establishment', 'operations', 'costs', 'net']) total[key] = sum(total[key], row[key])
        total.knownRevenue += row.revenue ?? 0
        total.knownCosts += row.knownCosts
        years.set(row.year, total)
      }
    }
    const totals = [...years.values()]
    if (totals.length) {
      const first = Math.min(...years.keys())
      const last = Math.max(...years.keys())
      for (let year = first; year <= last; year++) {
        if (!years.has(year)) totals.push({ year, acres: 0, revenue: 0, establishment: 0,
          operations: 0, costs: 0, knownRevenue: 0, knownCosts: 0, net: 0 })
      }
    }
    if (withheld) for (const row of totals) {
      for (const key of ['revenue', 'establishment', 'operations', 'costs', 'net']) row[key] = null
    }
    const rows = addCumulative(totals.sort((a, b) => a.year - b.year))
    return { rows, acreage, incomplete: withheld || rows.some(row => row.revenue === null || row.costs === null), ...milestones(rows) }
  }

  const categories = [
    { key: 'agriculture', label: 'Agricultural origins and species', short: 'Agriculture & species', color: '#2e674b', dash: '' },
    { key: 'processing', label: 'Industrial processing', short: 'Processing', color: '#236c73', dash: '6 3' },
    { key: 'material', label: 'Material and ingredient relationships', short: 'Materials & ingredients', color: '#795528', dash: '' },
    { key: 'application', label: 'Finished-product applications', short: 'Product applications', color: '#305d83', dash: '' },
    { key: 'trade', label: 'Import and export relationships', short: 'Imports & exports', color: '#655188', dash: '8 4' },
    { key: 'counterparty', label: 'Manufacturers, suppliers and buyers', short: 'Manufacturers & buyers', color: '#9b4436', dash: '7 3 2 3' }
  ]

  const categoryByEdge = {
    has_species: 'agriculture',
    has_variety: 'agriculture',
    has_part: 'agriculture',
    harvested_from: 'agriculture',
    processed_into: 'processing',
    uses_process: 'processing',
    uses_ingredient: 'material',
    made_from: 'material',
    alternative_to: 'material',
    used_by: 'application',
    imported_from: 'trade',
    exported_to: 'trade',
    manufactured_by: 'counterparty',
    supplied_by: 'counterparty',
    buys: 'counterparty'
  }

  function edgeCategory(edgeType) {
    return categoryByEdge[edgeType] ?? 'material'
  }

  function reportingCountry(db, row) {
    if (row && (row.type === 'imported_from' || row.type === 'exported_to')) {
      const id = row.reportingCountry ?? (db.entities['country:india'] ? 'country:india' : null)
      const name = (id && db.entities[id]?.name) || 'India'
      return { id, name }
    }
    if (row?.geoEntity && db.entities[row.geoEntity]) {
      return { id: row.geoEntity, name: db.entities[row.geoEntity].name }
    }
    const text = String(row?.geography ?? '').trim()
    const matched = text
      ? Object.values(db.entities).find(item => item.type === 'country' && item.name.toLowerCase() === text.toLowerCase())
      : null
    if (matched) return { id: matched.id, name: matched.name }
    return { id: null, name: text || 'Unspecified' }
  }

  function describeRelationship(db, entityId, link) {
    const entity = db.entities[entityId]
    const other = db.entities[link.id]
    const { edge, outgoing } = link
    const category = edgeCategory(edge.type)
    const reporter = reportingCountry(db, edge)
    const eName = entity?.name ?? entityId
    const oName = other?.name ?? link.id

    const map = {
      uses_ingredient: outgoing
        ? { groupKey: 'ingredients_used', groupTitle: `Ingredients used in ${eName}`, sentence: `${eName} uses ${oName} as an ingredient.` }
        : {
            groupKey: other?.type === 'finished_product' ? 'products_using' : 'materials_using',
            groupTitle: other?.type === 'finished_product' ? `Products manufactured using ${eName}` : `Materials formulated with ${eName}`,
            sentence: `${oName} is manufactured using ${eName}.`
          },
      made_from: outgoing
        ? { groupKey: 'raw_materials_required', groupTitle: 'Agricultural and intermediate feedstocks required', sentence: `${eName} is made from ${oName}.` }
        : { groupKey: 'derived_materials', groupTitle: `Downstream materials derived from ${eName}`, sentence: `${oName} is made from ${eName}.` },
      harvested_from: outgoing
        ? { groupKey: 'raw_harvested_from', groupTitle: 'Agricultural raw materials required', sentence: `${eName} is processed from ${oName}.` }
        : { groupKey: 'processed_from_part', groupTitle: `Processed feedstocks derived from ${eName}`, sentence: `${oName} is processed from ${eName}.` },
      has_species: outgoing
        ? { groupKey: 'species', groupTitle: `Commercially relevant ${eName} species`, sentence: `${oName} is a species of ${eName}.` }
        : { groupKey: 'parent_crop', groupTitle: 'Parent crop', sentence: `${eName} is a species of ${oName}.` },
      has_variety: outgoing
        ? { groupKey: 'varieties', groupTitle: `Cultivated varieties of ${eName}`, sentence: `${oName} is a variety of ${eName}.` }
        : { groupKey: 'parent_species', groupTitle: 'Parent species', sentence: `${eName} is a variety of ${oName}.` },
      has_part: outgoing
        ? { groupKey: 'plant_parts', groupTitle: 'Usable plant parts', sentence: `${oName} is harvested from ${eName}.` }
        : { groupKey: 'source_crops', groupTitle: 'Source crops and species', sentence: `${eName} is harvested from ${oName}.` },
      processed_into: outgoing
        ? { groupKey: 'processed_outputs', groupTitle: `Processed outputs from ${eName}`, sentence: `${eName} is processed into ${oName}.` }
        : { groupKey: 'processed_inputs', groupTitle: `Source inputs processed into ${eName}`, sentence: `${oName} is processed into ${eName}.` },
      uses_process: outgoing
        ? { groupKey: 'processes', groupTitle: 'Industrial processing methods', sentence: `${eName} uses ${oName}.` }
        : { groupKey: 'processed_materials', groupTitle: `Materials produced via ${eName}`, sentence: `${oName} uses ${eName}.` },
      used_by: outgoing
        ? { groupKey: 'end_use_industries', groupTitle: 'End-use industries and buyers', sentence: `${eName} is used in ${oName}.` }
        : { groupKey: 'industry_products', groupTitle: `Products and materials in ${eName}`, sentence: `${oName} is used in ${eName}.` },
      alternative_to: { groupKey: 'alternatives', groupTitle: 'Substitute and alternative materials', sentence: `${eName} is an alternative to ${oName}.` },
      manufactured_by: outgoing
        ? { groupKey: 'manufacturers', groupTitle: 'Known manufacturers', sentence: `${eName} is manufactured by ${oName}.` }
        : { groupKey: 'manufactured_items', groupTitle: `Products manufactured by ${eName}`, sentence: `${eName} manufactures ${oName}.` },
      supplied_by: outgoing
        ? { groupKey: 'suppliers', groupTitle: 'Reported suppliers', sentence: `${eName} is supplied by ${oName}.` }
        : { groupKey: 'supplied_items', groupTitle: `Materials supplied by ${eName}`, sentence: `${eName} supplies ${oName}.` },
      buys: outgoing
        ? { groupKey: 'purchases', groupTitle: 'Products and materials purchased', sentence: `${eName} buys ${oName}.` }
        : { groupKey: 'buyers', groupTitle: 'Reported commercial buyers', sentence: `${oName} buys ${eName}.` },
      imported_from: outgoing
        ? {
            groupKey: `imports_into_${reporter.id ?? reporter.name}`,
            groupTitle: `Countries supplying ${eName} to ${reporter.name}`,
            sentence: `${reporter.name} imports ${eName} from ${oName}.`,
            tradeDirection: 'import'
          }
        : {
            groupKey: `imported_from_${entityId}_by_${reporter.id ?? reporter.name}`,
            groupTitle: `Products ${reporter.name} imports from ${eName}`,
            sentence: `${reporter.name} imports ${oName} from ${eName}.`,
            tradeDirection: 'import'
          },
      exported_to: outgoing
        ? {
            groupKey: `exports_from_${reporter.id ?? reporter.name}`,
            groupTitle: `Export markets from ${reporter.name}`,
            sentence: `${reporter.name} exports ${eName} to ${oName}.`,
            tradeDirection: 'export'
          }
        : {
            groupKey: `exported_to_${entityId}_by_${reporter.id ?? reporter.name}`,
            groupTitle: `Products ${reporter.name} exports to ${eName}`,
            sentence: `${reporter.name} exports ${oName} to ${eName}.`,
            tradeDirection: 'export'
          }
    }

    const details = map[edge.type] ?? {
      groupKey: edge.type,
      groupTitle: 'Related entities',
      sentence: `${eName} relates to ${oName}.`
    }
    return {
      ...details,
      category,
      reporterId: reporter.id,
      reporterName: reporter.name
    }
  }

  function observationContext(db, row) {
    const reporter = reportingCountry(db, row)
    const partner = row.partner && db.entities[row.partner] ? db.entities[row.partner] : null
    const isGlobal = String(row.geography ?? '').trim().toLowerCase() === 'global'
    const tradeMetrics = ['import_value', 'export_value', 'import_quantity', 'export_quantity', 'net_import_value', 'net_import_quantity', 'supplier_share', 'unit_price']
    const directionMap = {
      import_value: `Import into ${reporter.name}`,
      import_quantity: `Import into ${reporter.name}`,
      export_value: `Export from ${reporter.name}`,
      export_quantity: `Export from ${reporter.name}`,
      net_import_value: `Net imports into ${reporter.name}`,
      net_import_quantity: `Net imports into ${reporter.name}`,
      supplier_share: `Share of ${reporter.name} imports`,
      unit_price: `Trade unit price (${reporter.name})`
    }
    return {
      reporterId: reporter.id,
      reporterName: reporter.name,
      partnerId: partner?.id ?? null,
      partnerName: partner?.name ?? null,
      isGlobal,
      isTrade: tradeMetrics.includes(row.metric),
      directionLabel: directionMap[row.metric] ?? 'Market / research context'
    }
  }

  function filterObservationsByPerspective(db, observations, perspective = 'india') {
    if (perspective === 'global') {
      return observations.filter(row => observationContext(db, row).isGlobal)
    }
    if (perspective === 'india' || perspective === 'country:india') {
      return observations.filter(row => {
        const ctx = observationContext(db, row)
        return ctx.reporterId === 'country:india' || ctx.reporterName.toLowerCase() === 'india'
      })
    }
    return observations.filter(row => {
      const ctx = observationContext(db, row)
      return ctx.reporterId === perspective || ctx.partnerId === perspective
    })
  }

  function tradePartnerSummary(db, materialId, partnerId, reporterId = 'country:india') {
    const obsList = (db.byEntity[materialId]?.observations ?? []).map(id => db.observations[id]).filter(Boolean)
    const forReporter = obsList.filter(row => {
      const ctx = observationContext(db, row)
      return ctx.reporterId === reporterId || (!ctx.reporterId && ctx.reporterName.toLowerCase() === (db.entities[reporterId]?.name ?? 'india').toLowerCase())
    })
    const partnerShare = forReporter.filter(row => row.partner === partnerId && row.metric === 'supplier_share')
    const partnerFlows = forReporter.filter(row => row.partner === partnerId && ['import_value', 'import_quantity', 'export_value', 'export_quantity'].includes(row.metric))
    const latest = metric => {
      const rows = forReporter.filter(row => !row.partner && row.metric === metric).sort((a, b) => a.period.localeCompare(b.period))
      return rows.at(-1) ?? null
    }
    return {
      partnerShare,
      partnerFlows,
      totalImportValue: latest('import_value'),
      totalImportQuantity: latest('import_quantity'),
      totalExportValue: latest('export_value'),
      totalExportQuantity: latest('export_quantity')
    }
  }

  function neighbors(db, id) {
    return [...(db.outgoing[id] ?? []), ...(db.incoming[id] ?? [])].map(edgeId => {
      const edge = db.relationships[edgeId]
      return { edge, id: edge.from === id ? edge.to : edge.from, outgoing: edge.from === id }
    })
  }

  function visibleGraph(db, root, expanded, counts, limit = 10, categoriesFilter = null) {
    const allowed = link => !categoriesFilter || categoriesFilter.has(edgeCategory(link.edge.type))
    const nodes = new Set([root])
    const edges = new Set()
    const parents = new Map()
    const waves = new Map()
    const queue = [root]
    for (const id of queue) {
      if (!expanded.has(id)) continue
      const links = neighbors(db, id).filter(allowed)
      const shown = links.slice(0, counts.get(id) ?? limit)
      waves.set(id, shown)
      for (const link of shown) {
        edges.add(link.edge.id)
        if (nodes.has(link.id)) continue
        nodes.add(link.id)
        parents.set(link.id, id)
        queue.push(link.id)
      }
    }
    for (const id of nodes) for (const edgeId of db.outgoing[id] ?? []) {
      const edge = db.relationships[edgeId]
      if (nodes.has(edge.to) && (!categoriesFilter || categoriesFilter.has(edgeCategory(edge.type)))) edges.add(edgeId)
    }
    return { nodes, edges, parents, waves }
  }

  return { yieldAt, simulate, combine, neighbors, visibleGraph, categories, edgeCategory,
    reportingCountry, describeRelationship, observationContext, filterObservationsByPerspective, tradePartnerSummary }
}
if (typeof window !== 'undefined') window.domain = createDomain()
