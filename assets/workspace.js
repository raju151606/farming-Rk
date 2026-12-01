;(() => {
  const db = window.research
  const root = document.body.dataset.root
  const view = document.body.dataset.view
  const storageKey = 'farming-rk.workspace.v2'
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char])
  const title = value => String(value).replaceAll('_', ' ').replace(/^./, char => char.toUpperCase())
  const fmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
  const format = value => value === null || value === undefined ? 'Unavailable' : fmt.format(value)
  const money = value => value === null || value === undefined ? 'Unavailable' : currency.format(value)
  const type = entity => db.types[entity.type]
  const recordURL = id => root + db.entities[id].path
  const exploreURL = id => root + 'explorer/index.html?root=' + encodeURIComponent(id)
  let preferences = { ids: [], plans: {}, land: null }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved?.ids) && saved.plans && typeof saved.plans === 'object') {
      preferences = { ids: [...new Set(saved.ids.filter(id => typeof id === 'string'))],
        plans: saved.plans, land: saved.land ?? null }
    }
  } catch { /* Storage may be unavailable on file URLs or in private browsing. */ }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences))
    } catch {
      if (!document.getElementById('storage-error')) {
        const notice = document.createElement('p')
        notice.id = 'storage-error'
        notice.className = 'notice'
        notice.textContent = 'Browser storage is unavailable. This session’s edits may be lost on reload.'
        document.getElementById('main').prepend(notice)
      }
    }
  }
  function shortlisted(id) { return preferences.ids.includes(id) }
  function shortlistButton(id) {
    const active = shortlisted(id)
    return `<button type="button" class="btn secondary" data-shortlist="${esc(id)}" aria-pressed="${active}">${active ? 'Remove from shortlist' : 'Shortlist'}</button>`
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-shortlist]')
    if (!button) return
    const id = button.dataset.shortlist
    if (shortlisted(id)) preferences.ids = preferences.ids.filter(item => item !== id)
    else preferences.ids.push(id)
    save()
    document.querySelectorAll('[data-shortlist]').forEach(item => {
      if (item.dataset.shortlist !== id) return
      item.textContent = shortlisted(id) ? 'Remove from shortlist' : 'Shortlist'
      item.setAttribute('aria-pressed', shortlisted(id))
    })
    document.dispatchEvent(new CustomEvent('shortlistchange', { detail: id }))
  })

  function labelEdge(link) {
    return (link.outgoing ? 'Outgoing' : 'Incoming') + ' · ' + title(link.edge.type)
  }
  function evidence(ids) {
    return (ids ?? []).map(id => {
      const source = db.sources[id]
      const label = esc(source.name)
      return `<span class="evidence">${source.url ? `<a href="${esc(source.url)}">${label}</a>` : label}
        · ${esc(title(source.status))}${source.note ? ` · ${esc(source.note)}` : ''}</span>`
    }).join('')
  }

  function catalogue(section) {
    const page = document.getElementById('catalogue')
    const entities = Object.values(db.entities).filter(entity => section.types.includes(entity.type))
      .sort((a, b) => a.name.localeCompare(b.name))
    page.innerHTML = `<div class="filter-bar">
      <label>Search <input id="search" type="search" placeholder="Search names and aliases"></label>
      <label>Entity type <select id="entity-type"><option value="">All types</option>
      ${section.types.map(key => `<option value="${key}">${esc(db.types[key])}</option>`).join('')}</select></label>
      <span id="result-count" role="status"></span></div><div id="results" class="record-list"></div>`
    const search = page.querySelector('#search')
    const filter = page.querySelector('#entity-type')
    function update() {
      const query = search.value.trim().toLowerCase()
      const shown = entities.filter(entity => (!filter.value || entity.type === filter.value) &&
        [entity.name, ...(entity.aliases ?? [])].some(name => name.toLowerCase().includes(query)))
      page.querySelector('#result-count').textContent = shown.length + (shown.length === 1 ? ' record' : ' records')
      page.querySelector('#results').innerHTML = shown.map(entity => `<article class="catalog-row">
        <div><p class="kicker">${esc(type(entity))}</p><h2><a href="${recordURL(entity.id)}">${esc(entity.name)}</a></h2>
        ${entity.summary ? `<p>${esc(entity.summary)}</p>` : ''}</div><div class="actions">
        <a class="btn secondary" href="${exploreURL(entity.id)}">Explore</a>${shortlistButton(entity.id)}</div></article>`).join('') ||
        '<p class="notice">No matching records.</p>'
    }
    search.addEventListener('input', update)
    filter.addEventListener('change', update)
    update()
  }

  const observationGroups = [
    ['Market and consumption', ['market_size', 'consumption', 'historical_cagr', 'forecast_cagr']],
    ['Trade and sourcing', ['import_value', 'export_value', 'import_quantity', 'export_quantity', 'net_import_value', 'net_import_quantity', 'supplier_share', 'unit_price']],
    ['Manufacturers and buyers', ['manufacturer', 'buyer']],
    ['Processing and commercial opportunities', ['specifications', 'processing_requirements', 'substitution', 'export_potential', 'pricing_basis']],
    ['Cultivation and economics', ['suitability', 'application_suitability', 'planting_density', 'maturity', 'annual_growth', 'harvest_frequency', 'productive_life', 'saleable_yield', 'economics']]
  ]
  const observationValue = row => typeof row.value === 'string' ? esc(row.value) :
    esc([format(row.value), row.currency, row.unit === 'currency' ? '' : row.unit].filter(Boolean).join(' '))
  const entityLink = id => `<a href="${recordURL(id)}">${esc(db.entities[id].name)}</a>`

  function timeSeries(rows) {
    const groups = new Map()
    for (const row of rows) {
      if (typeof row.value !== 'number' || row.value < 0) continue
      const key = JSON.stringify([row.metric, row.geography, row.unit, row.currency, row.scope, row.hs,
        row.nomenclature, row.methodology, row.status, row.partner, row.forecast ?? (row.metric === 'forecast_cagr'),
        row.period.slice(0, 2) === 'FY' ? 'FY' : row.period.slice(0, 2) === 'CY' ? 'CY' : row.period])
      const values = groups.get(key) ?? []
      values.push(row)
      groups.set(key, values)
    }
    return [...groups.values()].filter(group => new Set(group.map(row => row.period)).size > 1
      && new Set(group.map(row => row.period)).size === group.length).map(group => {
      const max = Math.max(...group.map(row => row.value), 1)
      const [sample] = group
      return `<figure class="series"><figcaption>${esc(title(sample.metric))} · ${esc(sample.scope)} · ${esc(title(sample.status))}</figcaption>
      ${group.sort((a, b) => a.period.localeCompare(b.period)).map(row => `<div class="series-row">
      <span>${esc(row.period)}</span><span class="bar" aria-hidden="true"><span style="width:${100 * row.value / max}%"></span></span>
      <strong>${observationValue(row)}</strong></div>`).join('')}</figure>`
    }).join('')
  }
  function record(id) {
    const entity = db.entities[id]
    const dossier = db.dossiers[entity.dossierId]
    const neighbors = domain.neighbors(db, id)
    const observations = db.byEntity[id].observations.map(key => db.observations[key])
    const models = db.byEntity[id].models.map(key => db.models[key])
    const farm = ['crop', 'species', 'variety', 'plant_part'].includes(entity.type)
    const empty = 'Research pending for this entity.'
    document.getElementById('record').innerHTML = `
      <div class="actions record-actions"><a class="btn solid" href="${exploreURL(id)}">Open in explorer</a>${shortlistButton(id)}</div>
      <section class="panel section"><h2>Connected entities</h2>
      ${neighbors.length ? `<ul class="connection-list">${neighbors.map(link => `<li>
        <div>${entityLink(link.id)}<small>${esc(type(db.entities[link.id]))} · ${esc(labelEdge(link))}${link.edge.counterparty ? ' · ' + esc(title(link.edge.counterparty)) : ''}</small>
        ${link.edge.qualifier ? `<p>${esc(link.edge.qualifier)}</p>` : ''}${evidence(link.edge.evidence)}</div>
        <a class="btn secondary" href="${exploreURL(link.id)}">Explore</a></li>`).join('')}</ul>` : `<p>${empty}</p>`}</section>
      <section class="section"><h2>Commercial intelligence</h2><div class="info-grid">
      ${observationGroups.filter((_, index) => index < 4 || farm).map(([label, metrics]) => {
        const rows = observations.filter(row => metrics.includes(row.metric))
        const absent = metrics.filter(metric => !rows.some(row => row.metric === metric))
        const counterparties = label === 'Manufacturers and buyers' ? neighbors.filter(link =>
          db.entities[link.id].type === 'company') : []
        return `<section class="panel"><h3>${label}</h3>${timeSeries(rows)}
          ${counterparties.length ? `<ul class="observation-list">${counterparties.map(link =>
          `<li>${entityLink(link.id)}<small>${esc(labelEdge(link))} · ${esc(title(link.edge.counterparty))}</small>
          ${link.edge.qualifier ? `<p>${esc(link.edge.qualifier)}</p>` : ''}${evidence(link.edge.evidence)}</li>`).join('')}</ul>` : ''}
          ${rows.length ? `<ul class="observation-list">${rows.map(row => `<li><span class="kicker">${esc(title(row.metric))}</span>
            <strong>${observationValue(row)}</strong>
            <small>${esc(row.period)} · ${row.geoEntity ? entityLink(row.geoEntity) : esc(row.geography)}${row.partner ? ' · Partner: ' + entityLink(row.partner) : ''}
              · ${esc(title(row.status))}${row.forecast || row.metric === 'forecast_cagr' ? ' · Forecast' : ''}</small>
            <p>${esc(row.scope)}${row.hs ? ' · ' + esc(row.nomenclature ?? 'Customs code') + ' ' + esc(row.hs) : ''}</p>
            ${row.methodology ? `<p>${esc(row.methodology)}</p>` : ''}${evidence(row.evidence)}
          </li>`).join('')}</ul>` : (counterparties.length ? '' : `<p>${empty}</p>`)}
          ${farm && label === 'Cultivation and economics' && rows.length && absent.length
            ? `<p class="secondary-text">Research pending: ${esc(absent.map(title).join(', '))}.</p>` : ''}</section>`
      }).join('')}</div></section>
      ${farm ? `<section class="panel section"><h2>Production models</h2>
        ${models.length ? `<ul class="connection-list">${models.map(model => `<li><div><strong>${esc(model.name)}</strong><small>${esc(title(model.status))} · ${esc(model.unit)} per acre per year</small>${evidence(model.evidence)}</div></li>`).join('')}</ul>
        <p>Shortlist this opportunity to use its production models on Home.</p>` : `<p>${empty}</p>`}</section>` : ''}
      <section class="panel section prose"><h2>Research narrative</h2>
      ${entity.profile ? `<p><a href="${root}opportunities/${entity.profile}.html">Read the historical opportunity profile</a></p>` : ''}
      ${dossier.html}</section>`
  }

  window.workspace = { db, root, esc, title, type, money, format, labelEdge, evidence, recordURL, exploreURL,
    shortlistButton, preferences, save, entityLink }
  const section = db.sections.find(item => item.key === view)
  if (section) catalogue(section)
  if (view === 'record') record(document.body.dataset.entity)
})()
