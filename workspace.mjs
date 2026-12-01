import { mkdir, writeFile } from 'node:fs/promises'
import { marked } from 'marked'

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
<title>${escape(title)} | Farming-Rk</title><link rel="stylesheet" href="${root}assets/workspace.css"></head>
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
</body></html>`
  const heading = (label, title, copy) => `<div class="intro"><p class="kicker">${label}</p><h1>${title}</h1><p>${copy}</p></div>`
  const folders = ['explorer', ...sections.map(section => section.key), ...new Set(Object.values(entities).map(entity => entity.path.split('/').slice(0, -1).join('/')))]
  await Promise.all(folders.map(folder => mkdir('dist/' + folder, { recursive: true })))
  await emit('research-data.json', JSON.stringify(payload, null, 2) + '\n')
  await emit('ingestion-report.json', JSON.stringify(database.report, null, 2) + '\n')
  await emit('assets/graph-data.js', 'window.research = ' + json(payload) + '\n')

  await emit('index.html', page('My shortlist', 'home', `
    ${heading('Investment workspace', 'My shortlist', 'Plan acreage and compare annual cash flow for the opportunities you choose.')}
    <div id="shortlist"></div><section id="portfolio"></section>`, './'))
  for (const section of sections) {
    const descriptions = {
      products: 'Trace finished goods and industries back to their commercial ingredients.',
      materials: 'Follow industrial ingredients through processing and sourcing.',
      agriculture: 'Explore crops, species and usable plant parts.'
    }
    await emit(catalogFile(section), page(section.label, section.key, `
      ${heading('Research catalogue', section.label, descriptions[section.key])}
      <section class="catalogue" id="catalogue" aria-label="${section.label} catalogue"></section>`))
  }
  await emit('explorer/index.html', page('Explorer', 'explorer', `
    ${heading('Supply-chain graph', 'Explorer', 'Choose a starting point, then expand one relationship wave at a time.')}
    <section id="explorer" aria-label="Supply-chain explorer"></section>`))
  for (const entity of Object.values(entities)) {
    await emit(entity.path, page(entity.name, 'record', `
      ${heading(database.types[entity.type], escape(entity.name), escape(entity.summary ?? ''))}
      <section id="record" aria-label="Entity research"></section>`, '../../', entity.id))
  }
}
