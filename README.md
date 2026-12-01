# Farming-Rk · India Materials Research

A local research and investment workspace for agricultural and plant-derived industrial import substitution. The initial graph covers Perfume, Chocolate, Incense sticks and their representative supply chains, including Bamboo and its species.

## Run locally

Use Node.js 20 or later.

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. You can also run `npm run build` and open `dist/index.html` directly. Use the local server for reliable browser storage across pages. No hosted service is required.

## Explore and plan

- **Products**, **Industrial materials** and **Agriculture** offer searchable catalogues, type filters, records and shortlist actions.
- **Explorer** starts from the root selected in its toolbar or the source record. Click a node or focus it and press Enter or Space to open its next relationship wave. Incoming and outgoing links share the same nodes. Multiple waves stay open and the root stays fixed. Use the details panel to read or shortlist the entity, collapse a wave or choose a new root. Pan by dragging the background or using arrow keys with the graph focused. The panel also provides a keyboard-readable list of adjacent entities. **Fit** adjusts the camera to the visible set.
- **Home** begins empty and only shows selections made in the catalogues, records or Explorer. Shortlisted agricultural records with models can use research defaults or save separate scenario overrides. Changing assumptions updates annual flows and the portfolio. Shortlisting an end-use product does not add a plantation.
- **Research library** preserves the 19 original chapters, 15 opportunity profiles, historical inventory, caveats and sources.

The bamboo example uses illustrative figures. At ₹1,20,000 mature annual gross revenue per acre, a ₹12,00,000 annual gross target gives 10 acres. The acreage calculation uses the selected production year. Net income is modeled on a cash basis including the relevant costs that year. The portfolio aligns plans by calendar year and shows first revenue and the first recovery from a cumulative deficit. Overlapping plantation keys are counted once. Rows with unknown revenue or costs do not yield a complete net result. No disposal costs, financing, discounting, taxes, inflation or resale values are modeled. Operating expenses run through the selected horizon.

Shortlist selections and scenario inputs persist in this browser for the local site origin. The site never stores them in Markdown or uploads them.

## Add research

Copy a [Markdown template](templates/) to `content/research/` and follow the [research contribution guide](RESEARCH.md). Run `npm run validate` then `npm run build`, or restart the local server. The data validator generates a single dataset and reverse indexes for the catalogues, records, explorer and planning tools. Research that has not been migrated into structured records is still available in the historical library.

## Verify

```sh
npm run validate
npm test
npm run build
npm run test:browser
```

The browser checks require Python Playwright and Chromium. With no system Chromium on your path, install the Playwright browser via `python3 -m playwright install chromium`, or set `CHROMIUM_PATH` to a local Chromium executable. Set `SCREENSHOTS` to a folder to capture the test walkthrough.

- `research.mjs` validates Markdown manifests and derives indexes.
- `workspace.mjs` builds v0.2 pages and the dataset. `build.mjs` also renders the historical library using `inventory.mjs`.
- `assets/explorer.js` handles radial interactions. `assets/domain.js` contains graph visibility and cash-flow calculations. `assets/planner.js` manages controls, aggregate views and overrides through the shared browser state.
