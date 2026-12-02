# India Materials Research — v0.2 redesign specification

**Repository:** `raju151606/farming-Rk`  
**Baseline:** v0.1 research library and `content/dossier.md`  
**Status:** agreed product direction and proposed implementation details; not an investment decision.

## 1. Purpose and scope

Transform the research library into a bidirectional, progressively expanding commercial knowledge graph and a shortlist-driven agricultural investment planner. Start from either a finished product or an agricultural source. Trace industrial ingredients, primary processed materials, plant parts, processes and species in either direction. Support investigation of consumption, import substitution, exports, companies, species suitability, biological productivity and financial feasibility.

Preserve the existing 19-chapter dossier, opportunity profiles, research limitations and source notes. This work remains independent of Semicolon. No new investment or cultivation decision is implied.

## 2. Page structure

| Destination | Purpose |
|---|---|
| Home / My shortlist | Only user-shortlisted opportunities, individual and combined production/investment scenarios. |
| Products | Finished products, industries, consumption, market size and CAGR, trade and upstream supply chains. |
| Industrial materials | Ingredients, processed intermediates, grades, oils, extracts, fibres, processing and sourcing. |
| Agriculture | Crops, species, varieties, plant parts, uses, cultivation and economics. |
| Explorer | Full-canvas radial knowledge graph, accessible directly from any entity. |

Keep detailed research chapters accessible as a secondary research library. Catalogues should have search, filters, linked detail records and shortlist actions. The homepage must not be a static developer-selected list, nor show the whole research universe.

## 3. Agreed radial interaction

- Question 1, Option B: the initially selected node remains the root. Clicking a related node expands its own local radial cluster in place, without recentering the entire graph.
- Question 2, Option A: reveal one wave of immediate relationships per deliberate expansion. Do not automatically explode the complete graph.
- Multiple branches may stay expanded. Preserve exploration history and the original root. Reuse canonical entity identities and show cross-links instead of creating unlimited duplicate nodes or cycles.
- Support explicit new-root/reset, local collapse, pan, zoom, fit-to-view and legible labels. Use subtle wave-like expansion transitions, collision avoidance, keyboard access, reduced-motion support and an accessible relationship-list alternative.
- Distinguish entity types, relationship types and direction. Do not use edge thickness or node size to imply unmeasured quantities.
- A node can open its own detail panel and be shortlisted; distinguish these actions from expansion. Large clusters may be grouped or paginated.

Example backward exploration: Perfume → Patchouli oil → Dried patchouli leaves → Patchouli plant. From patchouli oil, explore other downstream uses such as soap or incense without losing the perfume root.

Example forward exploration: Bamboo → species / plant parts → processed sticks, boards, pulp, charcoal, shoots → finished products and consuming industries. Each species must have its own evidence-supported suitability and production profile.

These are simplified paths, not exhaustive formulation bills of materials.

### Exploration dimensions

1. Backward: finished goods to agricultural origins.
2. Forward: agricultural origins to ingredients, processed and finished goods.
3. Horizontal: species, alternatives, grades, substitutes and processes.
4. Commercial: market size, historical/forecast CAGR, trade flows, countries, manufacturers and buyers.
5. Temporal: maturity, growth, recurring harvests and annual economics.

## 4. Product and industrial intelligence

Attach the following information to the correct entity, with supporting evidence:

- Indian consumption and market size; historical and forecast CAGR with dates and scope.
- Imports and exports by period, value, quantity, currency, unit and HS classification; country of origin and destination, supplier concentration, pricing and net trade.
- Documented importers, exporters, manufacturers, suppliers and industrial buyers. Clearly distinguish potential counterparties from confirmed trade/procurement relationships.
- Formulation roles, upstream/downstream relationships, processes, specifications, synthetic alternatives and quality requirements.
- Reasons for import dependence, realistically addressable substitution and export potential, where established.

Do not conflate countries with named importers/exporters, broad customs groups with individual crops, forecasts with observations, or value growth with volume growth. Missing data must be labelled as such, not invented.

## 5. Agricultural and species intelligence

A crop group (e.g. Bamboo) is distinct from individual species (e.g. Bambusa tulda, Bambusa balcooa and Bambusa nutans), varieties and plant parts. Record species-specific uses, suitability, climate/soil/water, propagation, planting density, establishment costs, maturity, harvest frequency, saleable output, processing recovery, productive life, labour and maintenance, prices and buyers. Show geographical applicability and evidence.

### Bamboo example: annual biological model

The user gave illustrative assumptions: 1 new shoot in the first year, 2–3 in the second, 4–5 in the third, commercial maturity around five years and subsequent recurring harvest. These are hypotheses for species-specific research, not verified biological or harvest rates.

Distinguish clumps from culms; distinguish newly emerged shoots from saleable mature culms. Where supported, model annual new shoots, survival, culm-age cohorts, retention, harvest-eligible culms, harvest limits and eventual stabilisation. Do not extrapolate unlimited linear productivity. An editable annual yield schedule is acceptable when detailed cohort evidence is unavailable, explicitly labelled as a scenario. Only convert stalks to tonnes using a supported conversion; match price and yield units.

## 6. Homepage: shortlisted investment workspace

The homepage is the user's selected portfolio. Shortlist or remove crops, species, materials or finished products from catalogue/detail/explorer views. Persist selections and scenario settings across reloads; local storage is sufficient initially. New research must not automatically shortlist items. A research-only product without a selected agricultural production pathway must not receive fabricated acreage or returns.

### 6.1 Individual simulator

For each selected production plan, provide:

- Crop/species and production model selection, available conservative/base/optimistic scenarios, and editable assumptions separate from canonical research.
- Acreage numeric input and optional slider (5, 8, 10, 11, 15, 20 acres, etc.); planting/start year and planning horizon.
- User target annual gross revenue OR target annual net income, clearly distinguished.
- Minimum commercially meaningful acreage derived from the chosen target, supported yield/price/cost model and target production year, plus chosen acreage and target gap.
- Annual harvest/output, gross revenue, establishment costs, operating expenses, net cash flow, cumulative cash flow and break-even, where inputs are complete.
- Maturity period, recurring output, stabilisation, all relevant assumptions, sources and missing inputs.

**Illustrative example only:** if mature gross revenue were INR 120,000 per acre annually and the target were INR 1,200,000 annually, the calculated minimum area would be 10 acres under a proportional model. At 5 acres, INR 600,000; at 15 acres, INR 1,800,000. These are not validated bamboo forecasts. Ten acres is a possible commercial target, not a biological or universal agronomic minimum. Solve using the actual cost/yield model if non-linear; net-income targets require cost inputs.

### 6.2 Combined portfolio simulator

Aggregate selected production plans into total land, annual and cumulative cash flow, known costs, revenue, net income, time to first revenue and break-even. Optional available-land budget shows unallocated/excess acres. Compare annual outputs across different maturity periods rather than merely adding mature-year totals. Editing an individual area or start year immediately updates the portfolio. Flag incomplete totals and avoid double-counting the same plantation or feedstock through several downstream uses. Do not silently substitute zeros for missing costs or prices.

## 7. Markdown-first research ingestion

The central requirement is that adding or updating one structured Markdown research file should automatically update all related pages, graph paths and relevant calculations after rebuilding the site. Do not require routine manual edits to page templates, aliases or duplicated datasets.

Retain `content/dossier.md` as historical research. Introduce modular dossiers, for example under `content/research/`, containing narrative and a documented, machine-readable manifest (YAML front matter or fenced JSON). Select one schema and validate it. The current Markdown-table inventory extraction can assist migration, but must not remain the sole source of semantic identity. A generated JSON database is sufficient for v0.2; no database server is required.

Canonical records must distinguish industries, finished products, ingredients, processed materials, agricultural sources, plant parts, species/varieties, processes, countries, companies, trade/market observations, cultivation/economic models and sources. Give records stable IDs and use typed relationships with direction, evidence and relevant qualifiers. Build both incoming and outgoing indexes from the same relationship set; do not maintain two manually duplicated graphs. Support many-to-many associations and documented aliases.

Example manifest (illustrative, not a verified supply-chain claim):

```json
{
  "schema_version": 1,
  "dossier_id": "bamboo-research",
  "entities": [
    {"id":"crop:bamboo","type":"crop","name":"Bamboo"},
    {"id":"species:bambusa-tulda","type":"species","name":"Bambusa tulda"},
    {"id":"material:bamboo-sticks","type":"industrial_material","name":"Bamboo sticks"},
    {"id":"product:incense-sticks","type":"finished_product","name":"Incense sticks"}
  ],
  "relationships": [
    {"from":"crop:bamboo","type":"has_species","to":"species:bambusa-tulda","evidence":["source:example"]},
    {"from":"species:bambusa-tulda","type":"processed_into","to":"material:bamboo-sticks","evidence":["source:example"]},
    {"from":"product:incense-sticks","type":"uses_ingredient","to":"material:bamboo-sticks","evidence":["source:example"]}
  ],
  "observations": [],
  "models": [],
  "sources": [{"id":"source:example","status":"research_pending","note":"Replace with verified research evidence."}]
}
```

The final schema should support distinct processing stages and harvested parts in the actual chain. The example is deliberately abbreviated. Create reusable templates for product, material and agricultural research, including optional multi-entity dossiers.

### Ingestion and consistency rules

1. Discover modular Markdown files, parse manifests, validate schema and resolve IDs across files. Preserve narrative research and source links.
2. Detect duplicate/conflicting definitions, missing references and incompatible units. Define deterministic ownership/merge rules; report conflicts instead of silently overwriting evidence. Allow new dossiers to reference existing IDs without duplicating their records.
3. Generate canonical entities, typed relationships, reverse indexes, search data, time series and model inputs. Generate pages and graph data from the same canonical records.
4. If a new ingredient links to an existing crop and multiple products, it must be discoverable from all of them. If an observation changes, refresh its charts and associated records. If a production model changes, update applicable shortlist simulations unless the user has explicitly overridden an assumption.
5. Store user preferences separately. Preserve stable IDs and selections during a rebuild; identify stale selections rather than silently deleting them.
6. Provide a documented validation/build command and an ingestion report with files, record counts, unresolved references and errors. A rebuild is sufficient initially; don't claim live ingestion unless implemented.

## 8. Data integrity and evidence

Preserve existing research caveats. Label observations as verified, reported/unverified, illustrative, research pending or user override as appropriate. Retain period, geography, currency, original units, customs nomenclature, source and methodology. Never fabricate buyers, trade series, crop yields, species suitability, profitability or forecasts to complete a visual. Missing is not zero. Do not attribute entire HS groups to individual species, sum overlapping categories, or convert downstream CAGR directly into crop demand. Keep historical and projected data distinct. Show discrepancies rather than silently reconciling conflicting sources.

## 9. Implementation sequence

1. Inspect and run the current repository (`README.md`, `build.mjs`, `inventory.mjs`, `content/catalog.json`, `content/dossier.md`, styling and scripts). Establish baseline routes, content and build behaviour.
2. Introduce the canonical schema, migration, validation and modular research templates without losing the v0.1 dossier.
3. Implement the three catalogues/detail views and consistent shortlist actions. Build the radial explorer on the same dataset.
4. Implement the shortlist-only homepage, persistent scenarios, time-dependent production models and portfolio simulation.
5. Perfect the experience with the small initial set: perfume, chocolate, incense sticks, bamboo and associated materials such as patchouli, vetiver and sandalwood. Bamboo is an agricultural starting point. Preserve other research without pretending it is fully structured or complete. Use labelled test assumptions where real economic data is missing.
6. Update the README, contributor guide and tests. Review actual rendered screens and responsive behaviour, not just source code.

## 10. Acceptance criteria

- Begin at Perfume, expand patchouli oil locally, reach its agricultural origin and explore another downstream use while Perfume remains the root. Repeat from Bamboo, including a species-specific path. Expand one wave per click, retain multiple branches, support collapse/reset and prevent repeated expansion from creating duplicates.
- Product, material and agriculture records are navigable in both directions. Trade origins/destinations and documented counterparties appear at the correct entity. Unverified/missing information is visible as such.
- Add one valid Markdown test dossier linking existing and new entities and adding a trade or cultivation observation. Rebuild without editing any template or alias code. Confirm affected pages, both directions of the explorer and relevant metrics update. Test invalid IDs and conflicts. Remove the test dossier or retain it as an explicitly named fixture.
- Shortlist from detail pages or explorer; only selected items appear on Home. Remove a selection, reload and verify persistence. New research is not silently shortlisted. A product without an agricultural pathway is not assigned fictional acreage.
- In the labelled INR 120,000/acre scenario, INR 1,200,000 gross target implies 10 acres. Adjust acreage to 5, 8, 11, 15 and 20 and confirm revenue and target gaps. Change target and maturity year. Test missing inputs, cost-dependent net-income targets, delayed first harvest and stabilised yield. Validate annual/cumulative portfolio arithmetic and avoid shared-crop double-counting.
- Build succeeds; existing research and source notes remain accessible; generated links work; test desktop/mobile, keyboard and reduced-motion behaviours. Report actual test results, gaps and assumptions.

## 11. Decision boundaries

Agreed: bidirectional exploration, original root preserved, local expansion, progressive waves, modular Markdown research updating all related views, shortlist-only home with simulators, minimum acreage derived from commercial income objectives.

Proposed engineering defaults: five logical destinations, validated manifests, stable IDs, generated JSON, local persistence, graph controls, and implementation sequence. These may be adjusted if necessary, with documented reasons. No crop selection, validated bamboo income, production rate, minimum acreage or capital commitment is approved. No live external data service, authentication, deployment or integration with another project is required in this revision.
