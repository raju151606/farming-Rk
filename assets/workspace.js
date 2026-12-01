;(() => {
  const db = window.research
  const root = document.body?.dataset.root ?? './'
  const view = document.body?.dataset.view ?? ''
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char])
  function reportError(message, container = null) {
    window.__bootErrors = window.__bootErrors ?? []
    if (!window.__bootErrors.includes(message)) window.__bootErrors.push(message)
    const target = container ?? document.getElementById('main')
    if (!target) return
    const loading = target.querySelector?.('[data-loading-status]')
    if (loading) loading.textContent = 'Interactive mode unavailable; showing static content.'
    if (document.getElementById('workspace-boot-error')) return
    const box = document.createElement('div')
    box.id = 'workspace-boot-error'
    box.className = 'notice'
    box.setAttribute('role', 'alert')
    box.innerHTML = `<strong>Interactive workspace failed to initialize.</strong><p>${esc(message)}</p>`
    const intro = target.querySelector?.('.intro')
    if (intro && intro.nextSibling) target.insertBefore(box, intro.nextSibling)
    else target.prepend(box)
  }
  if (!db || !db.entities || !db.sections || !window.domain) {
    reportError(!db || !db.entities ? 'Research dataset (window.research) is unavailable.' : 'Domain logic (window.domain) is unavailable.')
    return
  }
  const storageKey = 'farming-rk.workspace.v2'
  const title = value => String(value).replaceAll('_', ' ').replace(/^./, char => char.toUpperCase())
  const fmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
  const format = value => value === null || value === undefined ? 'Unavailable' : fmt.format(value)
  const money = value => value === null || value === undefined ? 'Unavailable' : currency.format(value)
  const type = entity => db.types[entity.type]
  const recordURL = id => root + db.entities[id].path
  const exploreURL = (id, perspective = null) => {
    const active = perspective ?? getPerspective()
    const suffix = active && active !== 'india' ? '&perspective=' + encodeURIComponent(active) : ''
    return root + 'explorer/index.html?root=' + encodeURIComponent(id) + suffix
  }
  const fullRecordURL = (id, perspective = null) => {
    const active = perspective ?? getPerspective()
    const suffix = active && active !== 'india' ? '?perspective=' + encodeURIComponent(active) : ''
    return recordURL(id) + suffix
  }
  let preferences = { ids: [], plans: {}, land: null, perspective: 'india' }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved?.ids) && saved.plans && typeof saved.plans === 'object') {
      preferences = {
        ids: [...new Set(saved.ids.filter(id => typeof id === 'string'))],
        plans: saved.plans,
        land: saved.land ?? null,
        perspective: typeof saved.perspective === 'string' ? saved.perspective : 'india'
      }
    }
  } catch { /* Storage may be unavailable on file URLs or in private browsing. */ }

  function normalizePerspective(value) {
    if (!value || value === 'india' || value === 'country:india') return 'india'
    if (value === 'global') return 'global'
    if (db.entities[value]?.type === 'country') return value
    return 'india'
  }
  const urlPerspective = new URLSearchParams(location.search).get('perspective')
  let activePerspective = normalizePerspective(urlPerspective ?? preferences.perspective)
  function getPerspective() { return activePerspective }
  function perspectiveLabel(value = activePerspective) {
    if (value === 'global') return 'Global'
    if (value === 'india' || value === 'country:india') return db.entities['country:india']?.name ?? 'India'
    return db.entities[value]?.name ?? 'India'
  }
  function setPerspective(value) {
    const next = normalizePerspective(value)
    activePerspective = next
    preferences.perspective = next
    save()
    try {
      const url = new URL(location.href)
      if (next === 'india') url.searchParams.delete('perspective')
      else url.searchParams.set('perspective', next)
      history.replaceState(null, '', url)
    } catch { /* file URL */ }
    document.dispatchEvent(new CustomEvent('perspectivechange', { detail: next }))
  }
  function perspectiveSelectHTML(current = activePerspective) {
    const countries = Object.values(db.entities)
      .filter(entity => entity.type === 'country' && entity.id !== 'country:india')
      .sort((a, b) => a.name.localeCompare(b.name))
    return `<label>Trade perspective <select id="perspective" aria-label="Trade perspective">
      <option value="india"${current === 'india' ? ' selected' : ''}>India (default)</option>
      <option value="global"${current === 'global' ? ' selected' : ''}>Global</option>
      ${countries.length ? `<optgroup label="Country-specific">${countries.map(c =>
        `<option value="${esc(c.id)}"${current === c.id ? ' selected' : ''}>${esc(c.name)}</option>`
      ).join('')}</optgroup>` : ''}
    </select></label>`
  }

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

  const categoryMeta = Object.fromEntries(domain.categories.map(item => [item.key, item]))
  function describeLink(entityId, link) {
    return domain.describeRelationship(db, entityId, link)
  }
  function labelEdge(entityId, link) {
    if (link === undefined) return ''
    return describeLink(entityId, link).sentence
  }
  function evidence(ids) {
    return (ids ?? []).map(id => {
      const source = db.sources[id]
      if (!source) return ''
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
        <div><p class="kicker">${esc(type(entity))}</p><h2><a href="${fullRecordURL(entity.id)}">${esc(entity.name)}</a></h2>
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
    row.unit === '%' ? esc(format(row.value) + '%') :
    esc([format(row.value), row.currency, row.unit === 'currency' ? '' : row.unit].filter(Boolean).join(' '))
  const entityLink = (id, label = null) => `<a href="${fullRecordURL(id)}">${esc(label ?? db.entities[id].name)}</a>`

  function groupRelationships(entityId, links) {
    const groups = new Map()
    for (const link of links) {
      const info = describeLink(entityId, link)
      const list = groups.get(info.groupKey) ?? { key: info.groupKey, title: info.groupTitle, category: info.category, items: [] }
      list.items.push({ link, info })
      groups.set(info.groupKey, list)
    }
    return [...groups.values()]
  }

  function observationDetailsHTML(row) {
    const ctx = domain.observationContext(db, row)
    const partnerText = ctx.partnerId ? entityLink(ctx.partnerId) : (ctx.isTrade ? 'All partners' : '')
    const reporterText = ctx.reporterId ? entityLink(ctx.reporterId) : esc(ctx.reporterName)
    return `<li><span class="kicker">${esc(title(row.metric))}</span>
      <strong>${observationValue(row)}</strong>
      <small>Direction: ${esc(ctx.directionLabel)} · Reporting: ${reporterText}${partnerText ? ` · Partner: ${partnerText}` : ''} · Period: ${esc(row.period)}</small>
      <small>Scope: ${esc(row.scope)}${row.hs ? ' · ' + esc(row.nomenclature ?? 'Customs code') + ' ' + esc(row.hs) : ''} · Status: ${esc(title(row.status))}${row.forecast || row.metric === 'forecast_cagr' ? ' · Forecast' : ''}</small>
      ${row.methodology ? `<p>${esc(row.methodology)}</p>` : ''}${evidence(row.evidence)}
    </li>`
  }

  function tradePartnerDetailsHTML(materialId, partnerId, link, { inExplorer = false } = {}) {
    const material = db.entities[materialId]
    const partner = db.entities[partnerId]
    const info = describeLink(partnerId, link)
    const reporterId = info.reporterId ?? 'country:india'
    const reporterName = info.reporterName ?? 'India'
    const summary = domain.tradePartnerSummary(db, materialId, partnerId, reporterId)
    const shareObs = summary.partnerShare.at(-1)
    const primaryEvidence = shareObs?.evidence ?? summary.partnerFlows.at(-1)?.evidence ?? link.edge.evidence
    const totalParts = [
      summary.totalImportValue ? `${observationValue(summary.totalImportValue)} (${esc(summary.totalImportValue.period)})` : '',
      summary.totalImportQuantity ? `${observationValue(summary.totalImportQuantity)} (${esc(summary.totalImportQuantity.period)})` : ''
    ].filter(Boolean)
    return `<li class="trade-card">
      <div class="trade-card-head">
        ${inExplorer ? `<button type="button" class="relationship-button" data-visit="${esc(materialId)}">${esc(material.name)}</button>` : entityLink(materialId)}
        <span class="cat-tag" style="--cat-color:${categoryMeta.trade.color}">${esc(type(material))}</span>
      </div>
      <p class="trade-sentence">${esc(info.sentence)}</p>
      <ul class="trade-facts">
        ${shareObs ? `<li>Share of ${esc(reporterName)}'s import value: <strong>${observationValue(shareObs)}</strong> (${esc(shareObs.period)} · ${esc(shareObs.scope)}${shareObs.hs ? ` · ${esc(shareObs.nomenclature ?? 'Customs code')} ${esc(shareObs.hs)}` : ''})</li>`
          : `<li>Partner share: Research pending</li>`}
        ${summary.partnerFlows.length ? summary.partnerFlows.map(obs => `<li>Bilateral ${esc(title(obs.metric))}: <strong>${observationValue(obs)}</strong> (${esc(obs.period)} · ${esc(obs.scope)})</li>`).join('')
          : `<li>Bilateral value/quantity from ${esc(partner.name)} only: Research pending</li>`}
        ${totalParts.length ? `<li>${esc(reporterName)} total imports (all partners): ${totalParts.join(' · ')}</li>` : ''}
      </ul>
      ${link.edge.qualifier ? `<small>${esc(link.edge.qualifier)}</small>` : ''}
      ${evidence(primaryEvidence)}
      <div class="actions">
        ${inExplorer ? `<button type="button" class="btn secondary" data-visit="${esc(materialId)}">Explore</button>`
          : `<a class="btn secondary" href="${exploreURL(materialId)}">Explore</a>`}
        <a class="btn secondary" href="${fullRecordURL(materialId)}">Research record</a>
      </div>
    </li>`
  }

  function perspectiveUnavailableNotice(entity, perspective) {
    const pLabel = perspectiveLabel(perspective)
    if (perspective === 'global') {
      return `<p class="notice"><strong>Global perspective:</strong> Research pending. Worldwide demand, leading importers, exporters, producers and global market shares are not yet recorded for ${esc(entity.name)}. Indian figures are not relabelled as global data.</p>`
    }
    if (perspective !== 'india') {
      return `<p class="notice"><strong>${esc(pLabel)} perspective:</strong> Bilateral or ${esc(pLabel)}-reported trade statistics for ${esc(entity.name)} are research pending.</p>`
    }
    return '<p>Trade and market observations for India are research pending for this entity.</p>'
  }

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
      const ctx = domain.observationContext(db, sample)
      return `<figure class="series"><figcaption>${esc(title(sample.metric))} · Reporting: ${esc(ctx.reporterName)} · ${esc(sample.scope)} · ${esc(title(sample.status))}</figcaption>
      ${group.sort((a, b) => a.period.localeCompare(b.period)).map(row => `<div class="series-row">
      <span>${esc(row.period)}</span><span class="bar" aria-hidden="true"><span style="width:${100 * row.value / max}%"></span></span>
      <strong>${observationValue(row)}</strong></div>`).join('')}</figure>`
    }).join('')
  }
  function record(id) {
    const entity = db.entities[id]
    if (!entity) {
      reportError(`Unknown entity record: ${id}`)
      return
    }
    const perspective = getPerspective()
    const dossier = db.dossiers[entity.dossierId]
    const neighbors = domain.neighbors(db, id)
    const grouped = groupRelationships(id, neighbors)
    const allObservations = db.byEntity[id].observations.map(key => db.observations[key])
    const observations = domain.filterObservationsByPerspective(db, allObservations, perspective)
    const models = db.byEntity[id].models.map(key => db.models[key])
    const farm = ['crop', 'species', 'variety', 'plant_part'].includes(entity.type)
    const empty = 'Research pending for this entity.'
    const tradeLinks = entity.type === 'country'
      ? neighbors.filter(link => ['imported_from', 'exported_to'].includes(link.edge.type))
      : []
    const recordEl = document.getElementById('record')
    recordEl.innerHTML = `
      <div class="actions record-actions">
        <a class="btn solid" href="${exploreURL(id)}">Open in explorer</a>
        ${shortlistButton(id)}
        ${perspectiveSelectHTML(perspective)}
      </div>
      ${entity.type === 'country' ? `<section class="panel section">
        <h2>${esc(entity.name)} — Trade relationships</h2>
        <p class="secondary-text">Trade perspective: <strong>${esc(perspectiveLabel(perspective))}</strong></p>
        ${perspective === 'global' ? `<p class="notice"><strong>Global perspective:</strong> Worldwide trade flows and global market shares for ${esc(entity.name)} are research pending. India-reported bilateral links in the dataset are labelled below.</p>` : ''}
        ${perspective !== 'india' && perspective !== 'global' ? `<p class="notice"><strong>${esc(perspectiveLabel(perspective))} perspective:</strong> ${perspective === id ? `${esc(entity.name)} as a reporting country (domestic demand and exports to all markets) is research pending. Recorded India-reported bilateral flows are shown below.` : `Direct bilateral statistics between ${esc(perspectiveLabel(perspective))} and ${esc(entity.name)} are research pending.`}</p>` : ''}
        ${(perspective === 'india' || perspective === 'global' || perspective === id) && tradeLinks.length
          ? groupRelationships(id, tradeLinks).map(group => `<h3>${esc(group.title)}</h3><ul class="observation-list">${group.items.map(({ link }) => tradePartnerDetailsHTML(link.id, id, link, { inExplorer: false })).join('')}</ul>`).join('')
          : `<p>${empty}</p>`}
      </section>` : ''}
      <section class="panel section"><h2>Connected entities</h2>
      ${grouped.length ? grouped.map(group => `<h3>${esc(group.title)}</h3><ul class="connection-list">${group.items.map(({ link, info }) => `<li>
        <div>${entityLink(link.id)} <span class="cat-tag" style="--cat-color:${categoryMeta[info.category]?.color ?? '#17483c'}">${esc(categoryMeta[info.category]?.short ?? '')}</span>
        <small>${esc(type(db.entities[link.id]))} · ${esc(info.sentence)}${link.edge.counterparty ? ' · ' + esc(title(link.edge.counterparty)) : ''}</small>
        ${link.edge.qualifier ? `<p>${esc(link.edge.qualifier)}</p>` : ''}${evidence(link.edge.evidence)}</div>
        <a class="btn secondary" href="${exploreURL(link.id)}">Explore</a></li>`).join('')}</ul>`).join('') : `<p>${empty}</p>`}</section>
      <section class="section"><h2>Commercial intelligence (${esc(perspectiveLabel(perspective))} perspective)</h2>
      ${!observations.length ? perspectiveUnavailableNotice(entity, perspective) : ''}
      <div class="info-grid">
      ${observationGroups.filter((_, index) => index < 4 || farm).map(([label, metrics]) => {
        const rows = observations.filter(row => metrics.includes(row.metric))
        const absent = metrics.filter(metric => !rows.some(row => row.metric === metric))
        const counterparties = label === 'Manufacturers and buyers' ? neighbors.filter(link =>
          db.entities[link.id].type === 'company') : []
        return `<section class="panel"><h3>${label}</h3>${timeSeries(rows)}
          ${counterparties.length ? `<ul class="observation-list">${counterparties.map(link => {
            const info = describeLink(id, link)
            return `<li>${entityLink(link.id)}<small>${esc(info.sentence)} · ${esc(title(link.edge.counterparty))}</small>
            ${link.edge.qualifier ? `<p>${esc(link.edge.qualifier)}</p>` : ''}${evidence(link.edge.evidence)}</li>`
          }).join('')}</ul>` : ''}
          ${rows.length ? `<ul class="observation-list">${rows.map(observationDetailsHTML).join('')}</ul>` : (counterparties.length ? '' : `<p>${empty}</p>`)}
          ${farm && label === 'Cultivation and economics' && rows.length && absent.length
            ? `<p class="secondary-text">Research pending: ${esc(absent.map(title).join(', '))}.</p>` : ''}</section>`
      }).join('')}</div></section>
      ${farm ? `<section class="panel section"><h2>Production models</h2>
        ${models.length ? `<ul class="connection-list">${models.map(model => `<li><div><strong>${esc(model.name)}</strong><small>${esc(title(model.status))} · ${esc(model.unit)} per acre per year</small>${evidence(model.evidence)}</div></li>`).join('')}</ul>
        <p>Shortlist this opportunity to use its production models on Home.</p>` : `<p>${empty}</p>`}</section>` : ''}
      <section class="panel section prose"><h2>Research narrative</h2>
      ${entity.profile ? `<p><a href="${root}opportunities/${entity.profile}.html">Read the historical opportunity profile</a></p>` : ''}
      ${dossier?.html ?? ''}</section>`
    recordEl.querySelector('#perspective')?.addEventListener('change', event => {
      setPerspective(event.target.value)
      record(id)
    })
  }

  window.workspace = { db, root, esc, title, type, money, format, labelEdge, describeLink, groupRelationships,
    categoryMeta, observationValue, observationDetailsHTML, tradePartnerDetailsHTML, perspectiveUnavailableNotice,
    getPerspective, setPerspective, perspectiveLabel, perspectiveSelectHTML, evidence, recordURL, fullRecordURL,
    exploreURL, shortlistButton, preferences, save, entityLink, reportError }
  try {
    const section = db.sections.find(item => item.key === view)
    if (section) catalogue(section)
    if (view === 'record') record(document.body.dataset.entity)
  } catch (error) {
    reportError(error?.message || String(error))
  }
})()
