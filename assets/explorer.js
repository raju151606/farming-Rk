;(() => {
  const { db, esc, type, labelEdge, recordURL, shortlistButton, entityLink } = workspace
  const explorer = document.getElementById('explorer')
  const pageSize = 10
  const relations = id => domain.neighbors(db, id)
  const entities = Object.values(db.entities).sort((a, b) => a.name.localeCompare(b.name))
  const params = new URLSearchParams(location.search)
  const selectable = entities
  let rootId = db.entities[params.get('root')]?.id ?? (db.entities['product:perfume']?.id ?? entities[0].id)
  let selected = rootId
  const expanded = new Set()
  const counts = new Map()
  const positions = new Map([[rootId, { x: 0, y: 0 }]])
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
        <div class="actions"><button class="btn secondary" id="reset">Reset</button>
          <button class="btn secondary icon" id="out" aria-label="Zoom out">−</button>
          <button class="btn secondary icon" id="in" aria-label="Zoom in">+</button>
          <button class="btn secondary" id="fit">Fit</button></div>
      </div>
      <div class="map-legend"><span class="dot product"></span>Products / industries <span class="dot material"></span>Materials / processes
      <span class="dot farm"></span>Agriculture <span class="dot market"></span>Countries / companies</div>
      <div class="graph-stage">
        <svg id="graph" role="group" aria-label="Interactive radial supply-chain map" tabindex="0" viewBox="-480 -320 960 640">
          <defs>
            <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#adc3bc"/></pattern>
            <marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#668079"/>
            </marker>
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

  function render(focus = false, animateId = '') {
    current = domain.visibleGraph(db, rootId, expanded, counts, pageSize)
    if (!current.nodes.has(selected)) selected = rootId
    assignPositions(current)
    const edges = [...current.edges].map(id => {
      const edge = db.relationships[id]
      const start = positions.get(edge.from)
      const end = positions.get(edge.to)
      const dx = end.x - start.x
      const dy = end.y - start.y
      const length = Math.hypot(dx, dy) || 1
      const startInset = edge.from === rootId ? 38 : 28
      const endInset = edge.to === rootId ? 42 : 33
      return `<path class="graph-edge ${edge.type.endsWith('_from') || edge.type.endsWith('_to') ? 'cross' : ''}"
        d="M ${start.x + startInset * dx / length},${start.y + startInset * dy / length}
        L ${end.x - endInset * dx / length},${end.y - endInset * dy / length}" marker-end="url(#tip)">
        <title>${esc(db.entities[edge.from].name)} · ${esc(workspace.title(edge.type))} · ${esc(db.entities[edge.to].name)}</title></path>`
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
      return `<g class="graph-node ${category(item.type)}${id === selected ? ' selected' : ''}" transform="translate(${x},${y})"
        data-node="${id}" role="button" tabindex="0" aria-expanded="${expanded.has(id)}" aria-label="${esc(mode + ' ' + item.name)}">
        <title>${esc(item.name)} · ${esc(type(item))}</title>
        <circle class="focus-ring" r="${radius + 6}"></circle><circle class="node-circle" r="${radius}"></circle>
        <text class="node-monogram" text-anchor="middle" y="5">${esc(monogram)}</text>
        ${labelLines(item.name).map((line, index) => `<text class="node-label" text-anchor="middle" y="${radius + 19 + 15 * index}">${esc(line)}</text>`).join('')}
        ${id === rootId ? `<text class="root-label" text-anchor="middle" y="${-radius - 12}">ROOT</text>` : ''}
        </g>`
    }).join('')
    const entity = db.entities[selected]
    const neighbors = relations(selected)
    const isExpanded = expanded.has(selected)
    const shown = current.waves.get(selected)?.length ?? 0
    side.innerHTML = `<p class="kicker">${esc(type(entity))}</p><h2>${esc(entity.name)}</h2>
      ${entity.summary ? `<p>${esc(entity.summary)}</p>` : ''}
      <div class="actions"><a class="btn solid" href="${recordURL(entity.id)}">Research record</a>${shortlistButton(entity.id)}
      ${entity.id !== rootId ? '<button class="btn secondary" data-command="new-root">Use as new root</button>' : ''}</div>
      <div class="side-heading"><h3>Relationships</h3><span>${neighbors.length}</span></div>
      <div class="actions">
      ${neighbors.length ? `<button class="btn secondary" data-command="${isExpanded ? 'collapse' : 'expand'}">${isExpanded ? 'Collapse wave' : 'Expand wave'}</button>` : ''}
      ${isExpanded && shown < neighbors.length ? '<button class="btn secondary" data-command="more">Show more</button>' : ''}
      </div>
      ${neighbors.length ? `<ul class="relationship-list">${neighbors.map(link => `<li>
        <button class="relationship-button" data-visit="${link.id}">${esc(db.entities[link.id].name)}</button>
        <small>${esc(labelEdge(link))}</small>${link.edge.qualifier ? `<small>${esc(link.edge.qualifier)}</small>` : ''}
        ${entityLink(link.id).replace('</a>', ' record</a>')}</li>`).join('')}</ul>` : '<p>No structured relationships yet.</p>'}`
    explorer.querySelector('#graph-status').textContent = `Root: ${db.entities[rootId].name} · ${current.nodes.size} entities · ${current.edges.size} connections`
    if (focus) [...graph.querySelectorAll('[data-node]')].find(node => node.dataset.node === selected)?.focus()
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
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(graph.getScreenCTM().inverse())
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
    graph.setPointerCapture(event.pointerId)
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
      const currentId = selected
      const links = relations(currentId)
      expanded.add(currentId)
      const index = links.findIndex(link => link.id === visit.dataset.visit)
      counts.set(currentId, Math.max(counts.get(currentId) ?? pageSize, index + 1))
      selected = visit.dataset.visit
      render(true, currentId)
    }
    if (command === 'new-root') {
      selector.value = selected
      reset(selected)
      selector.focus()
    }
    if (command === 'expand') expand(selected, true)
    if (command === 'collapse') {
      expanded.delete(selected)
      render(true)
    }
    if (command === 'more') {
      counts.set(selected, (counts.get(selected) ?? pageSize) + pageSize)
      render(true, selected)
    }
  })
  new ResizeObserver(updateCamera).observe(graph)
  updateCamera()
  render()
})()
