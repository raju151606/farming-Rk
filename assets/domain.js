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

  function neighbors(db, id) {
    return [...(db.outgoing[id] ?? []), ...(db.incoming[id] ?? [])].map(edgeId => {
      const edge = db.relationships[edgeId]
      return { edge, id: edge.from === id ? edge.to : edge.from, outgoing: edge.from === id }
    })
  }

  function visibleGraph(db, root, expanded, counts, limit = 10) {
    const nodes = new Set([root])
    const edges = new Set()
    const parents = new Map()
    const waves = new Map()
    const queue = [root]
    for (const id of queue) {
      if (!expanded.has(id)) continue
      const links = neighbors(db, id)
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
      if (nodes.has(db.relationships[edgeId].to)) edges.add(edgeId)
    }
    return { nodes, edges, parents, waves }
  }

  return { yieldAt, simulate, combine, neighbors, visibleGraph }
}
if (typeof window !== 'undefined') window.domain = createDomain()
