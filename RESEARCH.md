# Contributing research

Copy a file from [templates](templates/) into `content/research/` and replace the example IDs and entries. Use one top-level fenced block marked `research-json`. It contains strict JSON, even though the rest of the file is Markdown. Keep research notes, caveats and links outside the block. Run `npm run validate` and `npm run build`. Open `dist/ingestion-report.json` for file and record counts. Invalid builds report the file, error and unresolved references before changing the generated site.

## Ownership and identifiers

Use `namespace:stable-slug` IDs with lowercase letters, digits and single hyphens. Give each entity, source, observation and production model one defining file. The file's unique `dossier_id` is the suffix for its `dossier:` ID. A later dossier can reference existing records and add observations or relations without re-declaring the underlying entity. Edit a definition in its owning file. Duplicate definitions and duplicate directed relationship triples fail validation, regardless of file ordering. Put alternate search names in an entity's optional `aliases` array. Aliases never replace canonical IDs.

Every record page renders the defining file's narrative. Relationships, observations, models and evidence from other files also surface on the referenced records. The preserved v0.1 Markdown remains the source of the historical library. An optional three-digit `profile` on an entity links to an existing v0.1 opportunity profile.

## Manifest fields

| Array | Required fields and purpose |
| --- | --- |
| `entities` | `id`, `type`, `name`. Optional `summary`, `aliases` and legacy `profile`. |
| `relationships` | `from`, `type`, `to`, `evidence` (source IDs). Optional `qualifier`. Company relationships also require `counterparty` as `potential`, `confirmed` or `research_pending`. Trade relationships (`imported_from`, `exported_to`) support optional `reportingCountry` (country ID; defaults to `country:india` when omitted). |
| `sources` | `id` using `source:`, `name`, `status`. Optional HTTP(S) `url` and `note`. |
| `observations` | `id` using `obs:`, `entity`, `metric`, `value`, `period`, `geography`, `scope`, `status`, `evidence`. Include `unit` and `currency` where applicable. Optional `geoEntity` (reporting country ID), `partner` (trading partner country ID), `hs`, `nomenclature`, `methodology`, `forecast`. |
| `models` | `id` using `model:`, agricultural `entity`, `name`, `plantation`, `unit`, `currency` (INR), `status`, `evidence`, `scenarios`. |

Supported entity types are `finished_product`, `industry`, `industrial_material`, `processed_material`, `crop`, `species`, `variety`, `plant_part`, `process`, `country` and `company`.

### Relationship direction

Use the documented direction even when the intended browsing starts at the other end. The build derives both incoming and outgoing indexes. For example, a product points to its ingredient with `uses_ingredient`; the same edge lets the ingredient open the product. A typical backward path continues with `made_from` to a processed material, then `harvested_from` to a plant part. The source crop or species points to its part with `has_part`. A crop can point to a species with `has_species`; a species can point to a variety with `has_variety`.

Additional supported relations include `processed_into`, `uses_process`, `used_by`, `alternative_to`, `manufactured_by`, `supplied_by`, `buys`, `exported_to` and `imported_from`. See [the validator](research.mjs) for allowed endpoint types. A country is a trading geography, and a named company is a counterparty only when evidence supports it.

For bilateral trade relationships (`imported_from` and `exported_to`), `from` is the traded product, material or crop and `to` is the trading partner country. Use optional `reportingCountry` (a `country:` ID) when the reporting jurisdiction is not India; when omitted, India is assumed as the reporting country in display views. Similarly, set `geoEntity` on trade observations to the reporting country ID, `geography` to `"Global"` for worldwide series, and `partner` to the partner country ID for bilateral shares, values or quantities so partner-specific figures remain distinct from total national imports or exports.

### Observations and units

Use `verified`, `reported_unverified`, `illustrative` or `research_pending` for source and record status. User overrides live in browser storage and are separately labelled in the simulator. For unknown observations, omit the row or add a textual research note when supported. Use numeric zero only when the evidence supports it.

Keep original units. Examples include INR `crore`, USD `million`, `t`, `%`, `currency/kg`, `clumps/acre` and `culm/acre/year`. Use `unit: "currency"` for an unscaled amount. The validator checks metric and unit compatibility. Include trade coverage, customs nomenclature, fiscal or calendar period, and whether a source is secondary. Historical and forecast CAGR use distinct metric keys. Conflicting figures can coexist as separately identified observations with their own sources and methodologies. Only compatible time series are charted together.

### Production models

Each model has a `base` scenario and optional `conservative` and `optimistic` variants. Scenario fields are `maturity` (first harvest-eligible production year), `harvestEvery` (years), `productiveYears` (duration beginning at maturity), `yieldSchedule` (saleable output per acre indexed from planting year), `stabilize`, `price` (INR per output unit), `establishment` (INR/acre in year one), `annualCost` (INR/acre/year), and `fixedCost` (INR per plan/year). Set unknown values to `null`, including unknown schedule entries. Declare zero operating overhead explicitly if justified. Before maturity and between harvests the model records zero saleable output if the schedule is known. Repeating the last scheduled yield is optional and ends after productive life. The schedule models saleable output rather than shoots or standing biomass.

Use the same `plantation` key for alternative models of the same physical land or feedstock. Only one included plan per key contributes to a portfolio. Give genuinely independent production assets different keys in their research. Model definitions remain separate from scenario inputs and overrides stored in the browser.
