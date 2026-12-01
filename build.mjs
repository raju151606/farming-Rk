import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { marked } from 'marked'
import { expandInventory } from './inventory.mjs'

const dossier = await readFile('content/dossier.md', 'utf8')
const { shortlist, products, materials } = JSON.parse(await readFile('content/catalog.json', 'utf8'))
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])
const slug = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const tokens = marked.lexer(dossier)
const chapterStarts = tokens.flatMap((token, index) => token.type === 'heading' && token.depth === 2 ? [index] : [])
const frontMatter = tokens.slice(1, chapterStarts[0])
const chapters = chapterStarts.map((start, index) => {
  const heading = tokens[start].text
  return {
    title: heading.replace(/^\d+\. /, ''),
    slug: slug(heading),
    tokens: tokens.slice(start + 1, chapterStarts[index + 1])
  }
})
const inventoryGroups = expandInventory(chapters, products, materials, slug)
const profiles = new Map()
for (const chapter of chapters) {
  chapter.tokens.forEach((token, index) => {
    const id = token.type === 'heading' && token.depth === 3 && token.text.match(/^(\d{3}) — /)?.[1]
    if (!id) return
    const next = chapter.tokens.findIndex((item, position) => position > index && item.type === 'heading' && item.depth <= 3)
    profiles.set(id, {
      title: token.text.replace(/^\d{3} — /, ''),
      tokens: chapter.tokens.slice(index + 1, next === -1 ? undefined : next)
    })
  })
}

const chapterPath = chapter => '../research/' + chapter.slug + '.html'
const productPath = id => '../products/' + id + '.html'
const materialPath = id => '../materials/' + id + '.html'
const researchIndex = 'research/index.html'
const catalogIndex = 'catalog/index.html'
const dossierIndex = 'opportunities/index.html'
const dossierPath = id => '../opportunities/' + id + '.html'
const namedLinks = (entries, route) => entries.map(([id, item]) =>
  `<li><a href="${route(id)}">${escape(item.name ?? item.title)}</a></li>`
).join('')
const chapterList = (base = '') => chapters.map(chapter => `<li><a href="${base}${chapter.slug}.html">${escape(chapter.title)}</a></li>`).join('')
const productCard = id => {
  const product = products[id]
  return `<a class="product-card" href="products/${id}.html"><span class="eyebrow">${escape(product.sector)}</span><h3>${escape(product.name)}</h3><p>${escape(product.description)}</p><span class="card-meta">${product.materials.length} mapped ${product.materials.length === 1 ? 'ingredient' : 'ingredients'}</span></a>`
}
const sourceChain = material => `<ol class="chain">
  <li><span class="eyebrow">Tier 2 · Processed material</span><strong>${escape(material.processed ?? 'Processing intermediate unspecified')}</strong></li>
  <li><span class="eyebrow">Tier 3 · Agricultural source</span><strong>${escape(material.source)}</strong>${material.harvestedPart ? `<span>Harvested part: ${escape(material.harvestedPart)}</span>` : ''}${material.botanical ? `<span>${escape(material.botanical)}</span>` : ''}</li>
</ol>`
const tableRenderer = new marked.Renderer()
const renderTable = tableRenderer.table.bind(tableRenderer)
tableRenderer.table = token => `<div class="table-scroll" tabindex="0" role="region" aria-label="Research data table">${renderTable(token)}</div>`
const markdown = tokenList => marked.parser(tokenList, { renderer: tableRenderer })

function page(title, body, { section = 'home', root = '../' } = {}) {
  const nav = (label, url, active) => `<a href="${root}${url}"${active ? ' aria-current="page"' : ''}>${label}</a>`
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | India Materials Research</title><link rel="stylesheet" href="${root}assets/site.css"></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="shell header-inner"><a class="brand" href="${root}index.html"><span class="brand-mark" aria-hidden="true">✳</span> India Materials Research</a>
<nav aria-label="Main navigation">${nav('Shortlist', 'index.html', section === 'home')}${nav('Supply chains', catalogIndex, section === 'catalog')}${nav('Opportunity dossiers', dossierIndex, section === 'opportunities')}${nav('Research chapters', researchIndex, section === 'research')}</nav></div></header>
<main class="shell" id="main">${body}</main>
<footer class="shell footer"><span>India Materials Research</span><span>Exploratory dossier · v0.1</span></footer>
</body></html>`
}

async function emit(path, html) {
  await writeFile('dist/' + path, html)
}

for (const id of shortlist) {
  if (!Object.hasOwn(products, id)) throw new Error('Unknown shortlisted product: ' + id)
}
for (const [id, product] of Object.entries(products)) {
  for (const material of product.materials) {
    if (!Object.hasOwn(materials, material)) throw new Error(`Unknown material ${material} in ${id}`)
  }
}
for (const material of Object.values(materials)) {
  if (material.dossier && !profiles.has(material.dossier)) throw new Error('Missing dossier: ' + material.dossier)
}
await rm('dist', { recursive: true, force: true })
await Promise.all(['dist', 'dist/products', 'dist/materials', 'dist/research', 'dist/catalog', 'dist/opportunities'].map(directory => mkdir(directory, { recursive: true })))
await cp('assets', 'dist/assets', { recursive: true })

await emit('index.html', page('Shortlist', `
<section class="hero"><div><p class="eyebrow">Agricultural &amp; industrial import substitution</p>
<h1>From finished product<br>to farm source.</h1>
<p>Explore the ingredients behind India’s finished goods and the agricultural sources that supply them.</p></div></section>
<section class="section"><h2>Product shortlist</h2>
<div class="product-grid">${shortlist.map(productCard).join('')}</div></section>
<section class="section chapter-preview"><div><h2>Supply-chain catalog</h2><p>Browse the full inventory by industry and end use.</p></div><a class="button" href="${catalogIndex}">Browse supply chains</a></section>
<section class="section chapter-preview"><div><h2>Research chapters</h2><p>Explore the methodology, trade data, opportunity dossiers and source notes.</p></div><a class="button" href="${researchIndex}">Browse all ${chapters.length} chapters</a></section>
`, { root: './' }))

for (const [id, product] of Object.entries(products)) {
  const branchMaterials = product.materials.map(id => [id, materials[id]])
  const names = new Map()
  for (const [, material] of branchMaterials) {
    names.set(material.name, (names.get(material.name) ?? 0) + 1)
  }
  const branches = branchMaterials.map(([materialId, material]) => {
    const label = names.get(material.name) > 1 ? material.name + ' · ' + material.source : material.name
    return `<details name="supply-chain"><summary>${escape(label)}</summary><div class="branch-body">
      ${sourceChain(material)}<a class="record-link" href="${materialPath(materialId)}">Read ingredient record</a>
    </div></details>`
  }).join('')
  await emit(`products/${id}.html`, page(product.name, `
  <div class="page-intro"><a class="back" href="../catalog/index.html">Supply chains</a><p class="eyebrow">${escape(product.sector)} · Tier 0</p>
  <h1>${escape(product.name)}</h1>${product.description ? `<p>${escape(product.description)}</p>` : ''}</div>
  <section class="explorer"><h2>Supply chain</h2><p>Select a Tier 1 ingredient to expand its branch.</p>
  <div class="map"><div class="map-root"><span class="eyebrow">Tier 0 · Finished product</span><strong>${escape(product.name)}</strong></div>
  <div class="map-stem"></div><p class="map-label eyebrow">Tier 1 · Industrial ingredients</p><div class="branches${product.materials.length > 3 ? ' branches-many' : ''}">${branches}</div></div></section>
  `, { section: 'product' }))
}

for (const [id, material] of Object.entries(materials)) {
  const usedIn = Object.entries(products).filter(([, product]) => product.materials.includes(id))
  const inventory = material.inventory?.map(row => `<li><strong>${escape(row.group)}</strong>
    <span>${escape(row.source)} · ${escape(row.ingredient)}${row.part ? ` · ${escape(row.part)}` : ''}</span>
    <span>${escape(row.uses.join(', '))}${row.role ? ` · ${escape(row.role)}` : ''}</span></li>`).join('')
  await emit(`materials/${id}.html`, page(material.name, `
  <div class="page-intro"><a class="back" href="../catalog/index.html">Supply chains</a><p class="eyebrow">Tier 1 · Industrial ingredient</p><h1>${escape(material.name)}</h1></div>
  <div class="record-grid"><section><h2>Agricultural origins</h2>${sourceChain(material)}</section>
  <section><h2>Used in</h2><ul class="plain-links">${usedIn.map(([key, product]) => `<li><a href="${productPath(key)}">${escape(product.name)}</a></li>`).join('')}</ul></section></div>
  ${inventory ? `<section class="section"><h2>Inventory entries</h2><ul class="inventory-entries">${inventory}</ul></section>` : ''}
  <section class="section prose"><h2>Research notes</h2>${material.dossier
    ? '<p class="note">Preliminary findings from the v0.1 dossier. Trade figures and assumptions require original-source verification.</p>' + `<p><a href="${dossierPath(material.dossier)}">Read the opportunity dossier</a></p>` + markdown(profiles.get(material.dossier).tokens)
    : '<p>This material is mapped in the supply chain. An individual research dossier is pending.</p>'}
  </section><section class="section"><h2>Research references</h2><ul class="plain-links">
  ${chapters.filter(chapter => /^(10|11|18)-/.test(chapter.slug)).map(chapter => `<li><a href="${chapterPath(chapter)}">${escape(chapter.title)}</a></li>`).join('')}</ul></section>
  `, { section: 'material' }))
}

await emit(catalogIndex, page('Supply chains', `
<div class="page-intro"><h1>Supply chains</h1>
<p>Browse ${inventoryGroups.reduce((total, group) => total + group.rows, 0)} inventory rows across ${inventoryGroups.length} research areas. Some entries describe an industry or application where the dossier gives no specific finished product.</p></div>
<div class="catalog-grid">${inventoryGroups.map(group => `
<section class="catalog-group"><h2>${escape(group.name)}</h2><ul class="plain-links">
${namedLinks([...group.uses].map(id => [id, products[id]]).sort((a, b) => a[1].name.localeCompare(b[1].name)), productPath)}
</ul></section>`).join('')}</div>`, { section: 'catalog' }))

await emit(dossierIndex, page('Opportunity dossiers', `
<div class="page-intro"><h1>Opportunity dossiers</h1>
<p>Preliminary research from the v0.1 dossier. Trade figures and assumptions require original-source verification.</p></div>
<ol class="chapter-index">${namedLinks([...profiles], dossierPath)}</ol>`, { section: 'opportunities' }))

for (const [id, profile] of profiles) {
  const related = Object.entries(materials).filter(([, material]) => material.dossier === id)
  await emit(`opportunities/${id}.html`, page(profile.title, `
  <div class="page-intro"><a class="back" href="index.html">All opportunity dossiers</a>
  <h1>${escape(profile.title)}</h1><p>Preliminary research · v0.1 dossier</p></div>
  <article class="prose">${markdown(profile.tokens)}</article>
  ${related.length ? `<section class="section"><h2>Related ingredients</h2><ul class="plain-links">${namedLinks(related, materialPath)}</ul></section>` : ''}
  `, { section: 'opportunities' }))
}

await emit(researchIndex, page('Research chapters', `
<div class="page-intro"><p class="eyebrow">Working dossier · v0.1</p><h1>Research chapters</h1>
</div>
<div class="prose">${markdown(frontMatter)}</div>
<ol class="chapter-index">${chapterList()}</ol>`, { section: 'research' }))

for (const [index, chapter] of chapters.entries()) {
  await emit(`research/${chapter.slug}.html`, page(chapter.title, `
  <div class="page-intro"><a class="back" href="index.html">All research chapters</a><p class="eyebrow">Working dossier · v0.1</p><h1>${escape(chapter.title)}</h1></div>
  <article class="prose">${markdown(chapter.tokens)}</article>
  <nav class="chapter-pagination" aria-label="Adjacent chapters">
  ${chapters.slice(Math.max(0, index - 1), index + 2).filter(item => item !== chapter).map(item => `<a class="button" href="${item.slug}.html">${escape(item.title)}</a>`).join('')}
  </nav>`, { section: 'research' }))
}
console.log(`Built ${chapters.length} chapters, ${Object.keys(products).length} product pages and ${Object.keys(materials).length} ingredient pages.`)
