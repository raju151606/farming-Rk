// The inventory tables use different column orders. Keep each mapping explicit.
const columns = {
  '11.1': { source: 0, part: 1, ingredient: 2, use: 3 },
  '11.2': { source: 0, part: 1, ingredient: 2, group: 'Cosmetics and personal care' },
  '11.3': { source: 0, part: 1, ingredient: 2, group: 'Cosmetics' },
  '11.4': { source: 0, part: 1, ingredient: 2, group: 'Pharmaceutical formulations' },
  '11.5': { source: 0, ingredient: 1, role: 2, group: 'Pharmaceutical formulations' },
  '11.6': { source: 0, part: 1, ingredient: 2, group: 'Ayurveda and nutraceuticals' },
  '11.7': { source: 0, ingredient: 1, use: 2 },
  '11.8': { source: 2, ingredient: 1, use: 0 },
  '11.9': { source: 0, ingredient: 1, use: 2 },
  '11.10': { source: 0, ingredient: 1, use: 2 }
}

const useAliases = {
  perfumes: 'perfume',
  incense: 'incense-sticks'
}

const materialAliases = {
  'Patchouli|Oil, patchoulol': 'patchouli-oil',
  'Vetiver|Oil, khusimol': 'vetiver-oil',
  'Sandalwood|Oil, santalols': 'sandalwood-oil',
  'Cocoa|Cocoa butter': 'cocoa-butter',
  'Bamboo|Processed sticks': 'bamboo-sticks'
}

const profileLinks = {
  'Lemon|Oil': '007',
  'Mint (natural route)|Menthol': '008',
  'Mint|Menthol': '008',
  'Licorice|Glycyrrhizin': '009',
  'Licorice|Glabridin, extract': '009',
  'Guggul|Extract': '010',
  'Coconut|Shell carbon': '011',
  'Citrus|Pectin, oils': '012',
  'Apple|Pomace pectin': '012',
  'Citrus|Peel pectin': '012',
  'Jojoba|Liquid wax esters': '015'
}

export function expandInventory(chapters, products, materials, slug) {
  const inventory = chapters.find(chapter => chapter.slug.startsWith('11-'))
  if (!inventory) throw new Error('Missing reverse supply-chain inventory chapter')
  const groups = new Map()
  let group
  let schema

  for (const token of inventory.tokens) {
    if (token.type === 'heading' && token.depth === 3) {
      const key = token.text.match(/^11\.\d+/)?.[0]
      schema = columns[key]
      if (!schema) throw new Error('Unmapped inventory section: ' + token.text)
      group = { name: token.text.replace(/^11\.\d+ /, ''), rows: 0, uses: new Set() }
      groups.set(key, group)
    }
    if (token.type !== 'table' || !schema) continue
    for (const row of token.rows) {
      const source = row[schema.source].text
      const ingredient = row[schema.ingredient].text
      const key = source + '|' + ingredient
      const materialId = materialAliases[key] ?? slug(source + ' ' + ingredient)
      const material = materials[materialId] ??= {
        name: ingredient,
        source,
        harvestedPart: row[schema.part]?.text,
        dossier: profileLinks[key]
      }
      const uses = schema.group ? [schema.group] : row[schema.use].text.split(/,\s*/).filter(Boolean)
      const occurrence = { group: group.name, ingredient, source, part: row[schema.part]?.text, role: row[schema.role]?.text, uses }
      const occurrences = material.inventory ??= []
      occurrences.push(occurrence)
      group.rows++
      for (const name of uses) {
        const id = useAliases[slug(name)] ?? slug(name)
        const product = products[id] ??= { name, sector: group.name, materials: [] }
        if (!product.materials.includes(materialId)) product.materials.push(materialId)
        group.uses.add(id)
      }
    }
  }
  if (groups.size !== Object.keys(columns).length || [...groups.values()].some(group => !group.rows)) {
    throw new Error('A supply-chain inventory section is missing or empty')
  }
  return [...groups.values()]
}
