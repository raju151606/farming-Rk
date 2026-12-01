import { mkdir, readFile, writeFile } from 'node:fs/promises'
import vm from 'node:vm'
import { marked } from 'marked'

const domainWindow = {}
vm.runInNewContext(await readFile(new URL('./assets/domain.js', import.meta.url), 'utf8'), { window: domainWindow })
const domain = domainWindow.domain

export const sections = [
  { key: 'products', label: 'Products', types: ['finished_product', 'industry'] },
  { key: 'materials', label: 'Industrial materials', types: ['industrial_material', 'processed_material', 'process'] },
  { key: 'agriculture', label: 'Agriculture', types: ['crop', 'species', 'variety', 'plant_part'] }
]
const catalogFile = section => section.key + '/index.html'
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])
const pathFor = id => 'records/' + id.replace(':', '/') + '.html'
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const bootHeadScript = `<script>
window.__bootErrors = [];
window.addEventListener('error', function (event) {
  var target = event.target;
  if (target && target.tagName === 'SCRIPT' && target.src) {
    window.__bootErrors.push('Failed to load script: ' + target.src);
  } else if (event.message) {
    window.__bootErrors.push(event.message);
  }
}, true);
window.addEventListener('unhandledrejection', function (event) {
  var reason = event.reason;
  window.__bootErrors.push(String((reason && reason.message) || reason || 'Unhandled promise rejection'));
});
</script>`
const bootCheckScript = `<script>
document.addEventListener('DOMContentLoaded', function () {
  var view = document.body.dataset.view;
  var ok = Boolean(window.research && window.domain && window.workspace) &&
    (view !== 'explorer' || Boolean(window.__explorerReady)) &&
    (view !== 'home' || Boolean(window.__plannerReady));
  if (ok && !window.__bootErrors.length) return;
  var main = document.getElementById('main');
  if (!main || document.getElementById('workspace-boot-error')) return;
  var reasons = window.__bootErrors.slice();
  if (!window.research) reasons.push('Research dataset (window.research from assets/graph-data.js) is unavailable.');
  if (!window.domain) reasons.push('Domain logic (window.domain from assets/domain.js) is unavailable.');
  if (!window.workspace) reasons.push('Workspace module (window.workspace from assets/workspace.js) failed to initialize.');
  if (view === 'explorer' && !window.__explorerReady) reasons.push('Explorer module (assets/explorer.js) failed to initialize.');
  if (view === 'home' && !window.__plannerReady) reasons.push('Planner module (assets/planner.js) failed to initialize.');
  var box = document.createElement('div');
  box.id = 'workspace-boot-error';
  box.className = 'notice';
  box.setAttribute('role', 'alert');
  var heading = document.createElement('strong');
  heading.textContent = 'Interactive workspace failed to initialize.';
  box.appendChild(heading);
  var list = document.createElement('ul');
  reasons.forEach(function (msg) {
    var li = document.createElement('li');
    li.textContent = msg;
    list.appendChild(li);
  });
  box.appendChild(list);
  var loading = main.querySelector('[data-loading-status]');
  if (loading) loading.textContent = 'Interactive mode unavailable; showing static content.';
  var intro = main.querySelector('.intro');
  if (intro && intro.nextSibling) main.insertBefore(box, intro.nextSibling);
  else main.prepend(box);
});
</script>`

export async function writeWorkspace(database) {
  const renderer = new marked.Renderer()
  renderer.html = token => escape(token.text)
  const link = renderer.link.bind(renderer)
  renderer.link = token => /^(?:https?:\/\/|mailto:|#|\.{1,2}\/)/i.test(token.href) ? link(token) : escape(token.text)
  renderer.image = token => escape(token.text)
  const dossiers = Object.fromEntries(Object.entries(database.dossiers).map(([id, entry]) =>
    [id, { ...entry, html: marked.parse(entry.narrative, { renderer }) }]
  ))
  const entities = Object.fromEntries(Object.entries(database.entities).map(([id, entry]) => [id, { ...entry, path: pathFor(id) }]))
  const payload = { ...database, dossiers, entities, sections }
  const fallbackNav = sections.map(section => [section.label, catalogFile(section), section.key])
  const links = [['Home', 'index.html', 'home'], ...fallbackNav, ['Explorer', 'explorer/index.html', 'explorer'],
    ['Research library', 'research/index.html', 'research']]
  const emit = (path, value) => writeFile('dist/' + path, value)
  const page = (title, view, body, root = '../', id = '') => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Farming-Rk</title><link rel="stylesheet" href="${root}assets/workspace.css">${bootHeadScript}</head>
<body data-view="${view}" data-root="${root}" data-entity="${escape(id)}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="app-header"><div class="header-inner">
<a class="identity" href="${root}index.html"><span class="mark" aria-hidden="true">⌘</span><span>Farming-Rk<small>India Materials Research</small></span></a>
<nav aria-label="Primary navigation">${links.map(([label, path, key]) => `<a${view === key ? ' aria-current="page"' : ''} href="${root}${path}">${label}</a>`).join('')}</nav>
</div></header>
<main id="main" class="${view === 'explorer' ? 'wide' : 'container'}">${body}</main>
<footer class="app-footer"><span>Farming-Rk · Research workspace</span><a href="${root}research/18-source-directory-and-validation-notes.html">Sources and limitations</a></footer>
<script src="${root}assets/graph-data.js" defer></script><script src="${root}assets/domain.js" defer></script>
<script src="${root}assets/workspace.js" defer></script>
${view === 'explorer' ? `<script src="${root}assets/explorer.js" defer></script>` : ''}
${view === 'home' ? `<script src="${root}assets/planner.js" defer></script>` : ''}
${bootCheckScript}
</body></html>`
  const heading = (label, title, copy) => `<div class="intro"><p class="kicker">${label}</p><h1>${title}</h1><p>${copy}</p></div>`
  const sortedEntities = Object.values(entities).sort((a, b) => a.name.localeCompare(b.name))
  const staticCatalogue = section => {
    const rows = sortedEntities.filter(entity => section.types.includes(entity.type))
    const countLabel = rows.length + (rows.length === 1 ? ' record' : ' records')
    return `<p class="secondary-text" data-loading-status>Showing ${countLabel}. Loading search, type filters and shortlist controls…</p>
      <noscript><p class="notice">JavaScript is disabled. Showing the static ${escape(section.label.toLowerCase())} catalogue.</p></noscript>
      <div id="results" class="record-list">${rows.map(entity => `<article class="catalog-row">
        <div><p class="kicker">${escape(database.types[entity.type])}</p><h2><a href="../${entity.path}">${escape(entity.name)}</a></h2>
        ${entity.summary ? `<p>${escape(entity.summary)}</p>` : ''}</div>
        <div class="actions"><a class="btn secondary" href="../explorer/index.html?root=${encodeURIComponent(entity.id)}">Explore</a></div>
      </article>`).join('') || '<p class="notice">No records in this section yet.</p>'}</div>`
  }
  const staticNeighbors = id => [...(database.outgoing[id] ?? []), ...(database.incoming[id] ?? [])].map(edgeId => {
    const edge = database.relationships[edgeId]
    const targetId = edge.from === id ? edge.to : edge.from
    const outgoing = edge.from === id
    const info = domain.describeRelationship(payload, id, { edge, id: targetId, outgoing })
    return { edge, outgoing, target: entities[targetId], info }
  }).filter(link => link.target)
  const folders = ['explorer', ...sections.map(section => section.key), ...new Set(Object.values(entities).map(entity => entity.path.split('/').slice(0, -1).join('/')))]
  await Promise.all(folders.map(folder => mkdir('dist/' + folder, { recursive: true })))
  await emit('research-data.json', JSON.stringify(payload, null, 2) + '\n')
  await emit('ingestion-report.json', JSON.stringify(database.report, null, 2) + '\n')
  await emit('assets/graph-data.js', 'window.research = ' + json(payload) + '\n')

  await emit('index.html', page('My shortlist', 'home', `
    ${heading('Investment workspace', 'My shortlist', 'Plan acreage and compare annual cash flow for the opportunities you choose.')}
    <div id="shortlist"><div class="empty-state" data-static-fallback>
      <div class="empty-symbol" aria-hidden="true">＋</div><h2>Your shortlist is empty</h2>
      <p>Save an opportunity from a catalogue, research record, or the Explorer.</p>
      <p class="secondary-text" data-loading-status>Loading saved shortlist and scenario planner…</p>
      <noscript><p class="notice">JavaScript is required to load saved selections and compute interactive cash-flow scenarios.</p></noscript>
      <div class="actions"><a class="btn solid" href="./agriculture/index.html">Browse agriculture</a>
      <a class="btn secondary" href="./products/index.html">Browse products</a></div></div></div><section id="portfolio"></section>`, './'))
  for (const section of sections) {
    const descriptions = {
      products: 'Trace finished goods and industries back to their commercial ingredients.',
      materials: 'Follow industrial ingredients through processing and sourcing.',
      agriculture: 'Explore crops, species and usable plant parts.'
    }
    await emit(catalogFile(section), page(section.label, section.key, `
      ${heading('Research catalogue', section.label, descriptions[section.key])}
      <section class="catalogue" id="catalogue" aria-label="${section.label} catalogue">${staticCatalogue(section)}</section>`))
  }
  await emit('explorer/index.html', page('Explorer', 'explorer', `
    ${heading('Supply-chain graph', 'Explorer', 'Choose a starting point, then expand one relationship wave at a time.')}
    <section id="explorer" aria-label="Supply-chain explorer"><div class="panel" data-static-fallback>
      <p class="secondary-text" data-loading-status>Loading interactive supply-chain graph…</p>
      <noscript><p class="notice">JavaScript is required for the interactive radial graph. Browse entity records directly below.</p></noscript>
      <h2>Research entities</h2>
      <ul class="connection-list">${sortedEntities.map(entity => `<li>
        <div><a href="../${entity.path}">${escape(entity.name)}</a><small>${escape(database.types[entity.type])}</small></div>
        <a class="btn secondary" href="?root=${encodeURIComponent(entity.id)}">Open root</a></li>`).join('')}</ul>
    </div></section>`))
  for (const entity of Object.values(entities)) {
    const linksList = staticNeighbors(entity.id)
    await emit(entity.path, page(entity.name, 'record', `
      ${heading(database.types[entity.type], escape(entity.name), escape(entity.summary ?? ''))}
      <section id="record" aria-label="Entity research">
        <p class="secondary-text" data-loading-status>Loading commercial intelligence, charts and shortlist controls…</p>
        <noscript><p class="notice">JavaScript is disabled. Showing static connections and research narrative.</p></noscript>
        <div class="actions record-actions"><a class="btn solid" href="../../explorer/index.html?root=${encodeURIComponent(entity.id)}">Open in explorer</a></div>
        <section class="panel section"><h2>Connected entities</h2>
          ${linksList.length ? `<ul class="connection-list">${linksList.map(link => `<li>
            <div><a href="../../${link.target.path}">${escape(link.target.name)}</a><small>${escape(database.types[link.target.type])} · ${escape(link.info.sentence)}</small></div>
            <a class="btn secondary" href="../../explorer/index.html?root=${encodeURIComponent(link.target.id)}">Explore</a></li>`).join('')}</ul>` : '<p>Research pending for this entity.</p>'}
        </section>
        <section class="panel section prose"><h2>Research narrative</h2>
          ${entity.profile ? `<p><a href="../../opportunities/${entity.profile}.html">Read the historical opportunity profile</a></p>` : ''}
          ${dossiers[entity.dossierId]?.html ?? ''}
        </section>
      </section>`, '../../', entity.id))
  }
}
