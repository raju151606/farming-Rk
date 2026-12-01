# Farming-Rk v0.2 manual review

This branch adds review documentation and examples to the application at commit `9cbb62d`. The app and its active dataset are identical to `main` at that commit.

## Start on your Mac

From an extracted copy of the repository or this branch:

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000 in Chrome. If a previous version is running there, stop it with Control+C first. You can also run `npm start -- --port 3001` and open http://127.0.0.1:3001.

## Walkthrough

1. In **Products**, choose **Perfume** and **Open in explorer**. Click Perfume, Patchouli oil, Dried patchouli leaves, and Patchouli leaves to reach Patchouli plant. Open the oil's wave to also see connected Soap and Incense sticks. Expand Vetiver oil as well. Both paths should stay visible while the root label still reads Perfume.
2. In **Agriculture**, choose **Bamboo** and open its explorer. Expand Bamboo, Bambusa tulda, Bambusa tulda culms, Split and dried bamboo culms, and Bamboo sticks. Incense sticks appears while Bamboo remains the root. **Fit** brings the visible nodes into view if a branch extends outside the canvas.
3. Use **Research record**, **Connected entities**, and the catalogue tabs to move from a product to its materials and agricultural records, then in reverse. Trade evidence is on the relevant material record. For example, Patchouli oil's data is labelled Reported unverified.
4. Shortlist **Bamboo** from its record and **Perfume** from the explorer. **Home** shows both, with a simulator only for Bamboo. Reload to check persistence. Remove Perfume and reload again.
5. On Bamboo's labelled illustrative model, select **Base** and keep the gross annual target at ₹12 lakh with production year 5. The minimum reads 10 acres. Set acreage to 5, then 15. The mature-year revenue changes from ₹6 lakh to ₹18 lakh. Expand the annual cash-flow table and edit planting year to see the portfolio move with it. Shortlist Bambusa tulda as well to see that it is treated as an alternative for the same plantation and is excluded from combined totals by default.

## Templates and completed examples

| Type | Blank template | Completed example |
| --- | --- | --- |
| Finished product | [Template](../../templates/finished-product.md) | [Perfume](examples/finished-product.md) |
| Industrial material | [Template](../../templates/industrial-material.md) | [Patchouli oil](examples/industrial-material.md) |
| Agriculture and species | [Template](../../templates/agriculture.md) | [Bambusa tulda](examples/agricultural-species.md) |
| Multi-entity dossier | [Template](../../templates/multi-entity.md) | [Synthetic review fixture](examples/review-fixture.md) |

The first three examples extract existing research and reuse production IDs. They are intended as reading examples. Adding them alongside their defining production files would produce duplicate-ID validation errors. Only the synthetic fixture is designed to be copied directly into an existing v0.2 workspace.

## Demonstrate a one-file update

Use a disposable checkout or an extracted copy of the review branch. Start from the unchanged site if you want to compare before and after. Then stop the server and run:

```sh
cp docs/review/examples/review-fixture.md content/research/review-fixture.md
npm run validate
npm start -- --port 3001
```

Open http://127.0.0.1:3001. Because browser storage is scoped to the port, select your demo shortlist again.

- **Products → Perfume** and **Products → Soap** now link to **Review-only carrier**, which has a searchable Industrial Materials entry and an explicitly illustrative import observation.
- **Agriculture** lists **Review-only crop**. In the explorer, open the crop's wave and the carrier's wave to reach Perfume and Soap. Start from Perfume to follow the same edges in reverse.
- Add **Review-only crop** and **Bamboo** to Home. Set both planting years to 2026. At 10 acres each, the portfolio shows 20 acres and ₹22 lakh gross revenue in 2030. At 15 acres for the demo crop and 10 for Bamboo it shows 25 acres and ₹27 lakh gross revenue in 2030. The review-only model's ₹12 lakh target requires 12 acres at maturity. All values and relationships originating from the fixture are synthetic.
- The generated ingestion report rises from 56 to 58 entities, 58 to 61 edges, 30 to 31 observations, and 6 to 7 models. No templates, page code, or alias tables are edited.

Stop that server, then remove only the copied file and rebuild if you want to restore the disposable checkout:

```sh
rm content/research/review-fixture.md
npm run build
```
