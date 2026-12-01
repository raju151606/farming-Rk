;(() => {
  const ws = window.workspace
  const explorer = document.getElementById('explorer')
  if (!ws || !ws.db || !window.domain || !explorer) {
    ws?.reportError?.('Explorer prerequisites failed to load.')
    return
  }
  const { db, esc, title, type, describeLink, groupRelationships, categoryMeta, observationValue,
    observationDetailsHTML, tradePartnerDetailsHTML, perspectiveUnavailableNotice, getPerspective,
    setPerspective, perspectiveLabel, perspectiveSelectHTML, evidence, fullRecordURL, exploreURL,
    shortlistButton, reportError } = ws
  const pageSize = 10
  const relations = id => domain.neighbors(db, id)
  const entities = Object.values(db.entities).sort((a, b) => a.name.localeCompare(b.name))
  if (!entities.length) {
    reportError('No entities found in research dataset.')
    return
  }
  const params = new URLSearchParams(location.search)
  const selectable = entities
  let rootId = db.entities[params.get('root')]?.id ?? (db.entities['product:perfume']?.id ?? entities[0].id)
  let selected = rootId
  const expanded = new Set()
  const counts = new Map()
  const positions = new Map([[rootId, { x: 0, y: 0 }]])
  const activeCategories = new Set(domain.categories.map(cat => cat.key))
  let current
  let camera = { x: 0, y: 0, zoom: 1 }
  let drag
  let dragMoved = false
  const category = type => {
    if (['crop', 'species', 'variety', 'plant_part'].includes(type)) return 'farm'
    if (['processed_material', 'industrial_material', 'process'].includes(type)) return 'material'
    if (['industry', 'finished_product'].includes(type)) return 'product'
    return 'market'
  }

  explorer.innerHTML = `<div class="explorer-layout">
    <div class="graph-workspace panel">
      <div class="map-toolbar">
        <label>Root <select id="graph-root">${selectable.map(item => `<option value="${item.id}">${esc(item.name)} · ${esc(type(item))}</option>`).join('')}</select></label>
        ${perspectiveSelectHTML(getPerspective())}
        <div class="actions"><button class="btn secondary" id="reset">Reset</button>
          <button class="btn secondary icon" id="out" aria-label="Zoom out">−</button>
          <button class="btn secondary icon" id="in" aria-label="Zoom in">+</button>
          <button class="btn secondary" id="fit">Fit</button></div>
      </div>
      <div class="map-legend">
        <span class="legend-group"><span class="dot product"></span>Products / industries <span class="dot material"></span>Materials / processes
        <span class="dot farm"></span>Agriculture <span class="dot market"></span>Countries / companies</span>
        <span class="legend-note">Arrows follow supply-chain links and goods flow (Supplier → Material on imports).</span>
      </div>
      <div class="pathway-filters" role="group" aria-label="Filter relationship pathways">
        <span class="pathway-label">Pathways:</span>
        ${domain.categories.map(cat => `<label class="pathway-chip" style="--edge-color:${cat.color}">
          <input type="checkbox" data-category="${cat.key}" checked>
          <span class="edge-swatch${cat.dash ? ' dashed' : ''}" aria-hidden="true"></span>
          <span>${esc(cat.short)}</span>
        </label>`).join('')}
        <button type="button" class="btn-link" id="all-pathways" hidden>Show all</button>
      </div>
      <div class="graph-stage">
        <svg id="graph" role="group" aria-label="Interactive radial supply-chain map" tabindex="0" viewBox="-480 -320 960 640">
          <defs>
            <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#adc3bc"/></pattern>
            ${domain.categories.map(cat => `<marker id="tip-${cat.key}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="${cat.color}"/>
            </marker>`).join('')}
          </defs>
          <rect id="grid" x="-20000" y="-20000" width="40000" height="40000" fill="url(#dots)"></rect>
          <g id="waves" aria-hidden="true"></g><g id="edges"></g><g id="nodes"></g>
        </svg>
        <p class="map-hint" aria-hidden="true">Drag to pan · Scroll to zoom</p>
      </div>
      <div id="graph-status" role="status" class="graph-status"></div>
    </div>
    <aside class="graph-side panel" id="graph-side" aria-label="Selected entity"></aside></div>`
  const graph = explorer.querySelector('#graph')
  const side = explorer.querySelector('#graph-side')
  const selector = explorer.querySelector('#graph-root')
  const perspectiveSelector = explorer.querySelector('#perspective')
  const allPathwaysBtn = explorer.querySelector('#all-pathways')
  selector.value = rootId

  function assignPositions(graphState) {
    const used = new Set(positions.keys())
    for (const [id, parent] of graphState.parents) {
      if (positions.has(id)) continue
      const center = positions.get(parent)
      const back = graphState.parents.get(parent)
      const outward = back ? Math.atan2(center.y - positions.get(back).y, center.x - positions.get(back).x) : -Math.PI / 2
      const siblings = graphState.waves.get(parent).filter((link, index, links) =>
        graphState.parents.get(link.id) === parent && links.findIndex(item => item.id === link.id) === index)
      const index = siblings.findIndex(link => link.id === id)
      const angle = outward + index * (2 * Math.PI / Math.max(siblings.length, 3))
      search: for (let radius = 148; ; radius += 68) {
        for (let attempt = 0; attempt < 16; attempt++) {
          const offset = (attempt % 2 ? 1 : -1) * Math.ceil(attempt / 2) * Math.PI / 16
          const point = { x: center.x + radius * Math.cos(angle + offset), y: center.y + radius * Math.sin(angle + offset) }
          const clear = [...used].every(other => {
            const existing = positions.get(other)
            return Math.abs(existing.x - point.x) >= 146 || Math.abs(existing.y - point.y) >= 95
          })
          if (!clear) continue
          positions.set(id, point)
          used.add(id)
          break search
        }
      }
    }
  }

  function labelLines(name) {
    const lines = ['']
    for (const word of name.split(/\s+/)) {
      if (lines.at(-1).length + word.length > 19 && lines.at(-1)) lines.push('')
      lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word
    }
    return lines.length > 2 ? [lines[0], lines[1].slice(0, 17) + '…'] : lines
  }

  function renderSidePanel(displayed, activeNeighbors, allNeighbors, isExpanded, shown) {
    const entity = db.entities[displayed]
    const perspective = getPerspective()
    const pLabel = perspectiveLabel(perspective)
    const allObs = (db.byEntity[displayed]?.observations ?? []).map(key => db.observations[key]).filter(Boolean)
    const filteredObs = domain.filterObservationsByPerspective(db, allObs, perspective)
    const suitabilityObs = allObs.filter(row => row.metric === 'application_suitability')
    const grouped = groupRelationships(displayed, allNeighbors)
    const hiddenCount = allNeighbors.length - activeNeighbors.length

    const tradeEdgeList = entity.type === 'country'
      ? (allNeighbors.filter(link => ['imported_from', 'exported_to'].includes(link.edge.type)).length
          ? allNeighbors.filter(link => ['imported_from', 'exported_to'].includes(link.edge.type))
          : (entity.id === 'country:india'
              ? Object.values(db.relationships)
                  .filter(edge => ['imported_from', 'exported_to'].includes(edge.type) && (edge.reportingCountry ?? 'country:india') === 'country:india')
                  .map(edge => ({ edge, id: edge.from, outgoing: false, indirect: true }))
              : []))
      : []
    const nonTradeNeighbors = entity.type === 'country'
      ? allNeighbors.filter(link => !['imported_from', 'exported_to'].includes(link.edge.type))
      : allNeighbors

    const crossIndustry = (entity.type === 'country' && tradeEdgeList.length > 1) ||
      (entity.type === 'industrial_material' && allNeighbors.filter(l => l.edge.type === 'uses_ingredient' && !l.outgoing).length > 1)

    const renderLinkItem = ({ link, info }) => {
      const cat = categoryMeta[info.category] ?? categoryMeta.material
      const partnerShare = link.edge.type === 'imported_from' && link.outgoing
        ? domain.tradePartnerSummary(db, displayed, link.id, info.reporterId ?? 'country:india').partnerShare.at(-1)
        : null
      return `<li>
        <div class="rel-row-head">
          <button type="button" class="relationship-button" data-visit="${esc(link.id)}">${esc(db.entities[link.id].name)}</button>
          <span class="cat-tag" style="--cat-color:${cat.color}">${esc(cat.short)}</span>
        </div>
        <small>${esc(info.sentence)}${link.edge.counterparty ? ' · ' + esc(title(link.edge.counterparty)) : ''}</small>
        ${partnerShare ? `<small>Share of ${esc(info.reporterName)} imports: <strong>${observationValue(partnerShare)}</strong> (${esc(partnerShare.period)} · ${esc(title(partnerShare.status))})</small>` : ''}
        ${link.edge.qualifier ? `<small>${esc(link.edge.qualifier)}</small>` : ''}
        <a href="${fullRecordURL(link.id)}">${esc(db.entities[link.id].name)} record</a>
      </li>`
    }

    const countryTradeSection = entity.type === 'country' ? `<div class="side-section">
      <div class="side-heading"><h3>${esc(entity.name)} — Trade relationships</h3><span>${tradeEdgeList.length}</span></div>
      <p class="secondary-text">Trade perspective: <strong>${esc(pLabel)}</strong></p>
      ${perspective === 'global' ? `<p class="notice"><strong>Global perspective:</strong> Worldwide demand, leading importers, exporters and global market shares for ${esc(entity.name)} are research pending. India-reported bilateral links in the dataset are shown below with India explicitly marked as the reporting country.</p>` : ''}
      ${perspective !== 'india' && perspective !== 'global'
        ? `<p class="notice"><strong>${esc(pLabel)} perspective:</strong> ${perspective === entity.id
            ? `${esc(entity.name)} as reporting country (total exports/imports and non-India markets) is research pending. India-reported bilateral flows are shown below.`
            : `Bilateral trade data between ${esc(pLabel)} and ${esc(entity.name)} is research pending.`}</p>`
        : ''}
      ${(perspective === 'india' || perspective === 'global' || perspective === entity.id) && tradeEdgeList.length
        ? groupRelationships(displayed, tradeEdgeList).map(group => `<h4 class="side-group-title">${esc(group.title)}</h4>
            <ul class="relationship-list">${group.items.map(({ link }) =>
              link.indirect
                ? `<li class="trade-card">
                    <div class="trade-card-head">${ws.entityLink(link.id)} <span class="cat-tag" style="--cat-color:${categoryMeta.trade.color}">${esc(type(db.entities[link.id]))}</span></div>
                    <p class="trade-sentence">${esc(describeLink(link.edge.to, { edge: link.edge, id: link.id, outgoing: false }).sentence)}</p>
                    ${evidence(link.edge.evidence)}
                    <div class="actions"><a class="btn secondary" href="${exploreURL(link.id)}">Explore</a><a class="btn secondary" href="${fullRecordURL(link.id)}">Research record</a></div>
                  </li>`
                : tradePartnerDetailsHTML(link.id, displayed, link, { inExplorer: true })
            ).join('')}</ul>`).join('')
        : (!tradeEdgeList.length ? '<p class="secondary-text">No bilateral trade links recorded yet.</p>' : '')}
    </div>` : ''

    const otherGroups = entity.type === 'country'
      ? groupRelationships(displayed, nonTradeNeighbors)
      : grouped

    const tradeAndMarketObs = filteredObs.filter(row => row.metric !== 'application_suitability')
    const hasPendingOnly = !tradeAndMarketObs.length && entity.type !== 'country'

    side.innerHTML = `<p class="kicker">${esc(type(entity))}</p><h2>${esc(entity.name)}</h2>
      ${entity.summary ? `<p>${esc(entity.summary)}</p>` : ''}
      <p class="perspective-pill">Trade perspective: <strong>${esc(pLabel)}</strong></p>
      ${crossIndustry ? `<p class="secondary-text">Cross-industry connector: links distinct product chains through shared ${entity.type === 'country' ? 'trade sourcing' : 'ingredients'}, rather than a single manufacturing line.</p>` : ''}
      ${displayed !== selected || hiddenCount > 0 ? `<div class="notice"><p>${displayed !== selected ? 'The previously selected node is hidden by active pathway filters. ' : ''}${hiddenCount > 0 ? `${hiddenCount} ${hiddenCount === 1 ? 'relationship is' : 'relationships are'} hidden by active pathway filters.` : ''}</p>
        <button type="button" class="btn secondary" data-command="show-all-paths">Show all pathways</button></div>` : ''}
      <div class="actions"><a class="btn solid" href="${fullRecordURL(entity.id)}">Research record</a>${shortlistButton(entity.id)}
      ${entity.id !== rootId ? '<button class="btn secondary" data-command="new-root">Use as new root</button>' : ''}</div>
      ${suitabilityObs.length ? `<div class="side-section"><div class="side-heading"><h3>Suitable industrial applications</h3><span>${suitabilityObs.length}</span></div>
        <ul class="observation-list">${suitabilityObs.map(observationDetailsHTML).join('')}</ul></div>` : ''}
      ${countryTradeSection}
      <div class="side-heading"><h3>${entity.type === 'country' ? 'Other connections' : 'Supply-chain & commercial relationships'}</h3><span>${otherGroups.reduce((n, g) => n + g.items.length, 0)}</span></div>
      <div class="actions">
      ${activeNeighbors.length ? `<button class="btn secondary" data-command="${isExpanded ? 'collapse' : 'expand'}">${isExpanded ? 'Collapse wave' : 'Expand wave'}</button>` : ''}
      ${isExpanded && shown < activeNeighbors.length ? '<button class="btn secondary" data-command="more">Show more</button>' : ''}
      </div>
      ${otherGroups.length ? otherGroups.map(group => `<h4 class="side-group-title">${esc(group.title)}</h4>
        <ul class="relationship-list">${group.items.map(renderLinkItem).join('')}</ul>`).join('')
        : (entity.type === 'country' ? '' : '<p>No structured relationships yet.</p>')}
      ${entity.type !== 'country' ? `<div class="side-section"><div class="side-heading"><h3>Commercial intelligence (${esc(pLabel)})</h3><span>${tradeAndMarketObs.length}</span></div>
        ${tradeAndMarketObs.length
          ? `<ul class="observation-list">${tradeAndMarketObs.slice(0, 6).map(observationDetailsHTML).join('')}</ul>
             ${tradeAndMarketObs.length > 6 ? `<p class="secondary-text"><a href="${fullRecordURL(entity.id)}">View all ${tradeAndMarketObs.length} observations on record page</a></p>` : ''}`
          : (hasPendingOnly ? perspectiveUnavailableNotice(entity, perspective) : '')}
        ${perspective !== 'india' && perspective !== 'global' && tradeAndMarketObs.length
          ? `<p class="secondary-text">${esc(pLabel)} as reporting country (domestic demand and total trade): Research pending.</p>` : ''}
      </div>` : ''}`
  }

  function render(focus = false, animateId = '') {
    const allActive = activeCategories.size === domain.categories.length
    allPathwaysBtn.hidden = allActive
    current = domain.visibleGraph(db, rootId, expanded, counts, pageSize, allActive ? null : activeCategories)
    const displayed = current.nodes.has(selected) ? selected : rootId
    assignPositions(current)
    const edges = [...current.edges].map(id => {
      const edge = db.relationships[id]
      const cat = domain.edgeCategory(edge.type)
      const meta = categoryMeta[cat] ?? categoryMeta.material
      const fromId = edge.type === 'imported_from' ? edge.to : edge.from
      const toId = edge.type === 'imported_from' ? edge.from : edge.to
      const start = positions.get(fromId)
      const end = positions.get(toId)
      const dx = end.x - start.x
      const dy = end.y - start.y
      const length = Math.hypot(dx, dy) || 1
      const startInset = fromId === rootId ? 38 : 28
      const endInset = toId === rootId ? 42 : 33
      const sentence = describeLink(edge.from, { edge, id: edge.to, outgoing: true }).sentence
      const dashAttr = edge.type === 'alternative_to' ? ' stroke-dasharray="2 4"' : (meta.dash ? ` stroke-dasharray="${meta.dash}"` : '')
      return `<path class="graph-edge edge-${cat}${edge.type.endsWith('_from') || edge.type.endsWith('_to') ? ' cross' : ''}"
        stroke="${meta.color}"${dashAttr}
        d="M ${start.x + startInset * dx / length},${start.y + startInset * dy / length}
        L ${end.x - endInset * dx / length},${end.y - endInset * dy / length}" marker-end="url(#tip-${cat})">
        <title>${esc(meta.label)} · ${esc(sentence)}</title></path>`
    })
    graph.querySelector('#edges').innerHTML = edges.join('')
    graph.querySelector('#waves').innerHTML = [...current.waves.keys()].map(id => {
      const { x, y } = positions.get(id)
      return `<circle class="wave-orbit${id === animateId ? ' new-wave' : ''}" cx="${x}" cy="${y}" r="148" style="transform-origin:${x}px ${y}px"></circle>`
    }).join('')
    graph.querySelector('#nodes').innerHTML = [...current.nodes].map(id => {
      const item = db.entities[id]
      const { x, y } = positions.get(id)
      const radius = id === rootId ? 36 : 27
      const monogram = item.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
      const mode = expanded.has(id) ? 'Expanded' : 'Expand'
      return `<g class="graph-node ${category(item.type)}${id === displayed ? ' selected' : ''}" transform="translate(${x},${y})"
        data-node="${id}" role="button" tabindex="0" aria-expanded="${expanded.has(id)}" aria-label="${esc(mode + ' ' + item.name)}">
        <title>${esc(item.name)} · ${esc(type(item))}</title>
        <circle class="focus-ring" r="${radius + 6}"></circle><circle class="node-circle" r="${radius}"></circle>
        <text class="node-monogram" text-anchor="middle" y="5">${esc(monogram)}</text>
        ${labelLines(item.name).map((line, index) => `<text class="node-label" text-anchor="middle" y="${radius + 19 + 15 * index}">${esc(line)}</text>`).join('')}
        ${id === rootId ? `<text class="root-label" text-anchor="middle" y="${-radius - 12}">ROOT</text>` : ''}
        </g>`
    }).join('')
    const allNeighbors = relations(displayed)
    const activeNeighbors = allNeighbors.filter(link => activeCategories.has(domain.edgeCategory(link.edge.type)))
    const isExpanded = expanded.has(displayed)
    const shown = current.waves.get(displayed)?.length ?? 0
    renderSidePanel(displayed, activeNeighbors, allNeighbors, isExpanded, shown)
    explorer.querySelector('#graph-status').textContent = `Root: ${db.entities[rootId].name} · Perspective: ${perspectiveLabel(getPerspective())} · ${current.nodes.size} entities · ${current.edges.size} connections`
    if (focus) [...graph.querySelectorAll('[data-node]')].find(node => node.dataset.node === displayed)?.focus?.()
  }

  function showAllPathways() {
    for (const cat of domain.categories) activeCategories.add(cat.key)
    explorer.querySelectorAll('[data-category]').forEach(input => { input.checked = true })
    render()
  }

  function expand(id, focus = false) {
    selected = id
    const changed = !expanded.has(id) && relations(id).length
    if (changed) expanded.add(id)
    render(focus, changed ? id : '')
  }
  function reset(id) {
    rootId = id
    selected = id
    expanded.clear()
    counts.clear()
    positions.clear()
    positions.set(rootId, { x: 0, y: 0 })
    camera = { x: 0, y: 0, zoom: 1 }
    const url = new URL(location.href)
    url.searchParams.set('root', id)
    try { history.replaceState(null, '', url) } catch { /* file URL */ }
    updateCamera()
    render()
  }

  function updateCamera() {
    const width = graph.clientWidth / camera.zoom
    const height = graph.clientHeight / camera.zoom
    if (!width || !height) return
    graph.setAttribute('viewBox', [camera.x - width / 2, camera.y - height / 2, width, height].join(' '))
  }
  function point(event) {
    const ctm = graph.getScreenCTM()
    if (!ctm) return { x: camera.x, y: camera.y }
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse())
  }
  function zoom(factor, center = { x: camera.x, y: camera.y }) {
    const next = Math.min(2.8, Math.max(.12, camera.zoom * factor))
    const ratio = camera.zoom / next
    camera.x = center.x + (camera.x - center.x) * ratio
    camera.y = center.y + (camera.y - center.y) * ratio
    camera.zoom = next
    updateCamera()
  }
  function fit() {
    const points = [...current.nodes].map(id => positions.get(id))
    const xs = points.map(item => item.x)
    const ys = points.map(item => item.y)
    const minX = Math.min(...xs), maxX = Math.max(...xs)
    const minY = Math.min(...ys), maxY = Math.max(...ys)
    camera = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 + 12,
      zoom: Math.min(1.25, graph.clientWidth / (maxX - minX + 165), graph.clientHeight / (maxY - minY + 155)) }
    updateCamera()
  }
  selector.addEventListener('change', () => reset(selector.value))
  perspectiveSelector.addEventListener('change', () => {
    setPerspective(perspectiveSelector.value)
    render()
  })
  explorer.querySelector('.pathway-filters').addEventListener('change', event => {
    const input = event.target.closest('[data-category]')
    if (!input) return
    if (input.checked) activeCategories.add(input.dataset.category)
    else activeCategories.delete(input.dataset.category)
    render()
  })
  allPathwaysBtn.addEventListener('click', showAllPathways)
  explorer.querySelector('#reset').addEventListener('click', () => reset(rootId))
  explorer.querySelector('#in').addEventListener('click', () => zoom(1.25))
  explorer.querySelector('#out').addEventListener('click', () => zoom(.8))
  explorer.querySelector('#fit').addEventListener('click', fit)
  graph.addEventListener('click', event => {
    const node = event.target.closest('[data-node]')
    if (node && !dragMoved) expand(node.dataset.node, true)
  })
  graph.addEventListener('keydown', event => {
    const node = event.target.closest('[data-node]')
    if (node && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      expand(node.dataset.node, true)
    }
    const deltas = { ArrowLeft: [-55, 0], ArrowRight: [55, 0], ArrowUp: [0, -55], ArrowDown: [0, 55] }
    if (Object.hasOwn(deltas, event.key)) {
      event.preventDefault()
      camera.x += deltas[event.key][0] / camera.zoom
      camera.y += deltas[event.key][1] / camera.zoom
      updateCamera()
    }
  })
  graph.addEventListener('wheel', event => {
    event.preventDefault()
    zoom(Math.exp(-event.deltaY * .002), point(event))
  }, { passive: false })
  graph.addEventListener('pointerdown', event => {
    dragMoved = false
    if (event.target.closest('[data-node]') || event.button !== 0) return
    drag = point(event)
    try { graph.setPointerCapture?.(event.pointerId) } catch {}
  })
  graph.addEventListener('pointermove', event => {
    if (!drag) return
    const next = point(event)
    dragMoved = true
    camera.x += drag.x - next.x
    camera.y += drag.y - next.y
    updateCamera()
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) graph.addEventListener(name, () => { drag = null })
  side.addEventListener('click', event => {
    const visit = event.target.closest('[data-visit]')
    const command = event.target.closest('[data-command]')?.dataset.command
    if (visit) {
      const currentId = current.nodes.has(selected) ? selected : rootId
      const targetId = visit.dataset.visit
      const allLinks = relations(currentId)
      const matching = allLinks.find(link => link.id === targetId)
      if (matching) {
        const cat = domain.edgeCategory(matching.edge.type)
        if (!activeCategories.has(cat)) {
          activeCategories.add(cat)
          const box = explorer.querySelector(`[data-category="${cat}"]`)
          if (box) box.checked = true
        }
      }
      const activeLinks = allLinks.filter(link => activeCategories.has(domain.edgeCategory(link.edge.type)))
      expanded.add(currentId)
      const index = activeLinks.findIndex(link => link.id === targetId)
      if (index >= 0) counts.set(currentId, Math.max(counts.get(currentId) ?? pageSize, index + 1))
      selected = targetId
      render(true, currentId)
    }
    const displayed = current.nodes.has(selected) ? selected : rootId
    if (command === 'show-all-paths') showAllPathways()
    if (command === 'new-root') {
      selector.value = displayed
      reset(displayed)
      selector.focus()
    }
    if (command === 'expand') expand(displayed, true)
    if (command === 'collapse') {
      expanded.delete(displayed)
      render(true)
    }
    if (command === 'more') {
      counts.set(displayed, (counts.get(displayed) ?? pageSize) + pageSize)
      render(true, displayed)
    }
  })
  new ResizeObserver(updateCamera).observe(graph)
  try {
    updateCamera()
    render()
    window.__explorerReady = true
  } catch (error) {
    reportError(error?.message || String(error))
  }
})()
