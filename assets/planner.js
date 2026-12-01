;(() => {
  const ws = window.workspace
  const shortlist = document.getElementById('shortlist')
  const portfolio = document.getElementById('portfolio')
  if (!ws || !ws.db || !window.domain || !shortlist || !portfolio) {
    ws?.reportError?.('Planner prerequisites failed to load.')
    return
  }
  const { db, esc, title, type, money, format, preferences, save, entityLink, exploreURL, shortlistButton, evidence, reportError } = ws
  const defaultYear = new Date().getFullYear()
  const acreage = value => value === null ? 'Unavailable' : format(value) + ' acres'
  const attrs = record => Object.entries(record).map(([key, value]) => ` ${key}="${esc(value)}"`).join('')
  const field = (label, name, value, settings = {}) => `<label>${label}<input name="${name}" type="number" value="${esc(value)}"
    ${attrs(settings)}></label>`
  const select = (label, name, value, options) => `<label>${label}<select name="${name}">${options.map(([key, text]) =>
    `<option value="${esc(key)}"${key === value ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`
  const planningFields = [
    ['Plantation acreage', 'acres', { min: .01, step: 'any' }],
    ['Planting year', 'start', { min: 1, max: 9999, step: 1 }],
    ['Horizon (years)', 'horizon', { min: 1, max: 100, step: 1 }],
    ['Target (₹ per year)', 'target', { min: 0, step: 'any' }],
    ['Target production year', 'targetAge', { min: 1, max: 100, step: 1 }]
  ]
  function assumptionFields(unit) {
    return [
      ['Maturity (production year)', 'maturity', { min: 1, max: 100, step: 1 }],
      ['Harvest interval (years)', 'harvestEvery', { min: 1, max: 100, step: 1 }],
      ['Productive life after maturity (years)', 'productiveYears', { min: 1, max: 100, step: 1 }],
      [`Selling price (₹ / ${esc(unit)})`, 'price', { min: 0, step: 'any' }],
      ['Establishment cost (₹ / acre)', 'establishment', { min: 0, step: 'any' }],
      ['Operating cost (₹ / acre / year)', 'annualCost', { min: 0, step: 'any' }],
      ['Fixed operating cost (₹ / year)', 'fixedCost', { min: 0, step: 'any' }]
    ]
  }
  function modelsFor(id) {
    const owners = [id, ...domain.neighbors(db, id).filter(link =>
      link.outgoing && ['has_species', 'has_variety'].includes(link.edge.type)).map(link => link.id)]
    return owners.flatMap(owner => db.byEntity[owner].models.map(key => db.models[key]))
  }

  function effectivePlan(id) {
    const models = modelsFor(id)
    if (!models.length) return null
    const stored = Object.hasOwn(preferences.plans, id) ? preferences.plans[id] : {}
    const selected = models.find(model => model.id === stored.model)
    const model = selected ?? models[0]
    const stale = Boolean(stored.model && !selected)
    const variant = Object.hasOwn(model.scenarios, stored.variant) ? stored.variant : 'base'
    const scope = model.id + '/' + variant
    const overrides = stored.overrides?.[scope] ?? {}
    const assumptions = { ...model.scenarios[variant], ...overrides }
    return {
      id, models, model, stale, variant, scope, assumptions, overrides,
      include: true, acres: 10, start: defaultYear, horizon: 15, target: 1200000, targetMode: 'gross',
      ...Object.fromEntries(Object.entries(stored).filter(([key]) => ['include', 'acres', 'start', 'horizon', 'target', 'targetMode'].includes(key))),
      targetAge: Object.hasOwn(stored, 'targetAge') ? stored.targetAge : model.scenarios[variant].maturity
    }
  }

  function setPlan(id, fields) {
    preferences.plans[id] = { ...preferences.plans[id], ...fields }
    save()
  }

  function table(rows, portfolio = false, unit = '') {
    const heading = portfolio ? ['Active acres', 'Known costs (subtotal)'] : [`Saleable output (${esc(unit)})`, 'Establishment']
    return `<div class="table-wrap" tabindex="0" role="region" aria-label="Annual cash-flow table">
      <table><thead><tr><th>Year</th><th>${heading[0]}</th><th>Revenue</th><th>${heading[1]}</th>
      <th>Operating</th><th>Total costs</th><th>Net cash flow</th><th>Cumulative</th></tr></thead>
      <tbody>${rows.map(row => `<tr><th scope="row">${row.year}</th><td>${format(portfolio ? row.acres : row.output)}</td>
      <td>${money(row.revenue)}</td><td>${money(portfolio ? row.knownCosts : row.establishment)}</td><td>${money(row.operations)}</td>
      <td>${money(row.costs)}</td><td>${money(row.net)}</td><td>${money(row.cumulative)}</td></tr>`).join('')}</tbody></table></div>`
  }
  function stat(label, value) { return `<div class="stat"><span>${label}</span><strong>${value}</strong></div>` }
  function recovery(result) {
    if (result.breakEven !== null) return result.breakEven
    if (!result.rows.length || result.rows.some(row => row.cumulative === null)) return 'Unavailable'
    return result.rows.every(row => row.cumulative >= 0) ? 'No deficit' : 'Outside horizon'
  }
  function firstSales(result) {
    if (result.firstRevenue !== null) return result.firstRevenue
    return result.rows.length && result.rows.every(row => row.revenue !== null) ? 'No revenue in horizon' : 'Unavailable'
  }

  function modelForm(plan, open) {
    const { model, assumptions, overrides } = plan
    return `<div class="plan-form" data-plan="${plan.id}">
      ${plan.stale ? '<p class="notice">The previously selected model is unavailable. Choose a current model before including this plan.</p>' : ''}
      <div class="fields">
        ${select('Selected species / crop and model', 'model', plan.stale ? '' : model.id, [
          ...(plan.stale ? [['', 'Choose a replacement model']] : []),
          ...plan.models.map(row => [row.id, db.entities[row.entity].name + ' · ' + row.name])
        ])}
        ${select('Scenario', 'variant', plan.variant, Object.keys(model.scenarios).map(key => [key, title(key)]))}
        ${planningFields.map(([label, name, settings]) => field(label, name, plan[name], settings)).join('')}
        ${select('Target basis', 'targetMode', plan.targetMode, [['gross', 'Gross revenue'], ['net', 'Net income (cash basis)']])}
      </div>
      <p class="model-state"><strong>${esc(title(model.status))}</strong>${plan.stale ? ' · Model unavailable' : ''}<span data-override-note>
        ${Object.keys(overrides).length ? ' · User overrides applied' : ''}</span>${evidence(model.evidence)}</p>
      <details class="assumption-panel"${open ? ' open' : ''}><summary>Harvest and cost assumptions</summary>
        <div class="fields">${assumptionFields(model.unit).map(([label, name, settings]) => field(label, name, assumptions[name], settings)).join('')}</div>
        <label class="schedule-label">Annual saleable yield (${esc(model.unit)} / acre) by production year
          <input name="yieldSchedule" type="text" value="${esc(assumptions.yieldSchedule.map(value => value ?? '').join(', '))}" aria-describedby="schedule-help-${plan.id}">
        </label>
        <p class="secondary-text" id="schedule-help-${plan.id}">Enter one number per year, separated by commas. Leave unknown years blank. Before maturity and between scheduled harvests, saleable output is zero.</p>
        <label class="check"><input name="stabilize" type="checkbox"${assumptions.stabilize ? ' checked' : ''}>Repeat the last scheduled yield through productive life</label>
        <button class="btn secondary" data-reset-overrides="${plan.id}">Use research defaults</button>
      </details>
      <label class="check"><input name="include" type="checkbox"${plan.include ? ' checked' : ''}>Include this physical production plan in the portfolio</label>
      <div class="plan-result"></div></div>`
  }

  function render(idToFocus, fieldToFocus) {
    const entries = preferences.ids.map(id => {
      const item = db.entities[id]
      if (!item) return `<article class="panel section"><h2>Unavailable saved record</h2><p>${esc(id)}</p>${shortlistButton(id)}</article>`
      const plan = effectivePlan(id)
      const isFarm = ['crop', 'species', 'variety'].includes(item.type)
      return `<article class="panel plan-card" data-shortlist-record="${id}">
        <div class="plan-heading"><div><p class="kicker">${esc(type(item))}</p><h2>${entityLink(id)}</h2></div>
        <div class="actions"><a class="btn secondary" href="${exploreURL(id)}">Explore</a>${shortlistButton(id)}</div></div>
        ${plan ? modelForm(plan, false) : `<p>${isFarm ? 'A production model is pending for this opportunity.' : 'Research record. No agricultural production plan is attached.'}</p>`}</article>`
    })
    shortlist.innerHTML = entries.join('') || `<div class="empty-state">
      <div class="empty-symbol" aria-hidden="true">＋</div><h2>Your shortlist is empty</h2>
      <p>Save an opportunity from a catalogue, research record, or the Explorer.</p>
      <a class="btn solid" href="./agriculture/index.html">Browse agriculture</a></div>`
    update()
    if (idToFocus) [...shortlist.querySelectorAll('[data-plan]')].find(form => form.dataset.plan === idToFocus)
      ?.querySelector(`[name="${fieldToFocus}"]`)?.focus()
  }

  function update() {
    const selected = []
    const excluded = []
    const groups = new Map()
    for (const form of shortlist.querySelectorAll('[data-plan]')) {
      const plan = effectivePlan(form.dataset.plan)
      const result = domain.simulate(plan)
      const { minimum, gap } = result
      form.querySelector('[data-override-note]').textContent = Object.keys(plan.overrides).length ? ' · User overrides applied' : ''
      form.querySelector('.plan-result').innerHTML = `<div class="stats">
        ${stat('Minimum target acreage', acreage(minimum.acres === null ? null : Math.ceil((minimum.acres - 1e-9) * 100) / 100))}
        ${stat('Selected acreage', acreage(plan.acres))}
        ${stat('Annual target gap', money(gap))}
        ${stat('Break-even year', recovery(result))}
        </div>${minimum.reason ? `<p class="notice">${esc(minimum.reason)}</p>` : ''}
        <p class="secondary-text">First revenue: ${firstSales(result)}. A positive gap means the target is exceeded.</p>
        ${result.rows.length ? `<details class="cashflow"><summary>Annual production and cash flow</summary>${table(result.rows, false, plan.model.unit)}</details>` : ''}`
      if (!plan.include || plan.stale) continue
      const prior = groups.get(plan.model.plantation)
      if (prior) {
        excluded.push(db.entities[plan.id].name + ' overlaps ' + db.entities[prior.id].name)
        continue
      }
      groups.set(plan.model.plantation, plan)
      selected.push({ plan, result })
    }
    const total = domain.combine(selected)
    portfolio.innerHTML = selected.length ? `<div class="section panel portfolio">
      <div class="plan-heading"><div><p class="kicker">Combined scenarios</p><h2>Portfolio cash flow</h2></div>
        ${field('Available land (acres)', 'land', preferences.land, { min: 0, step: 'any' })}</div>
      <div class="stats">${stat('Planned land', acreage(total.acreage))}
        ${stat('First revenue', firstSales(total))}${stat('Break-even year', recovery(total))}
        ${preferences.land !== null && total.acreage !== null ? stat(preferences.land >= total.acreage ? 'Unallocated land' : 'Land over budget',
          acreage(Math.abs(preferences.land - total.acreage))) : ''}</div>
      ${total.incomplete ? '<p class="notice">Portfolio totals are incomplete. Known costs are a subtotal. Cash flow and break-even are unavailable wherever required inputs are missing.</p>' : ''}
      ${excluded.length ? `<p class="notice">Excluded overlapping plans: ${esc(excluded.join('; '))}. Uncheck the earlier plan to include an alternative using the same plantation.</p>` : ''}
      ${total.rows.length ? table(total.rows, true) : ''}</div>` : ''
  }

  shortlist.addEventListener('input', event => {
    const control = event.target
    const form = control.closest('[data-plan]')
    if (!form || !control.name) return
    const id = form.dataset.plan
    const plan = effectivePlan(id)
    const { name } = control
    const value = control.type === 'checkbox' ? control.checked :
      control.type === 'number' ? (control.value === '' || !control.validity.valid || !Number.isFinite(control.valueAsNumber) ? null : control.valueAsNumber) : control.value
    if (['model', 'variant'].includes(name)) {
      if (!value) return
      setPlan(id, name === 'model' ? { model: value, variant: 'base' } : { variant: value })
      render(id, name)
      return
    }
    if (Object.hasOwn(plan.assumptions, name)) {
      const fields = preferences.plans[id]?.overrides ?? {}
      let override = value
      if (name === 'yieldSchedule') {
        override = value.split(',').slice(0, 100).map(part => {
          const parsed = Number(part.trim())
          return part.trim() && Number.isFinite(parsed) && parsed >= 0 ? parsed : null
        })
      }
      setPlan(id, { overrides: { ...fields, [plan.scope]: { ...plan.overrides, [name]: override } } })
    } else {
      setPlan(id, { [name]: value })
    }
    const cashflowOpen = form.querySelector('.cashflow')?.open
    const land = portfolio.querySelector('[name="land"]')
    const editingLand = land && document.activeElement === land
    update()
    const cashflow = form.querySelector('.cashflow')
    if (cashflow && cashflowOpen) cashflow.open = true
    if (editingLand) portfolio.querySelector('[name="land"]')?.focus()
  })
  shortlist.addEventListener('click', event => {
    const id = event.target.closest('[data-reset-overrides]')?.dataset.resetOverrides
    if (!id) return
    const overrides = { ...preferences.plans[id]?.overrides }
    delete overrides[effectivePlan(id).scope]
    setPlan(id, { overrides })
    render(id, 'model')
  })
  portfolio.addEventListener('change', event => {
    if (event.target.name !== 'land') return
    preferences.land = event.target.value && event.target.validity.valid ? event.target.valueAsNumber : null
    save()
    update()
    portfolio.querySelector('[name="land"]')?.focus()
  })
  document.addEventListener('shortlistchange', render.bind(null, null, null))
  try {
    render()
    window.__plannerReady = true
  } catch (error) {
    reportError(error?.message || String(error))
  }
})()
