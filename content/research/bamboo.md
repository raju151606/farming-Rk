# Bamboo research

Dossier 002 and inventory Chapter 11 provide the sector-level paths. The shoots-per-clump sequence (1, 2–3, 4–5 in years one to three) is a research hypothesis and is not a harvest schedule. The editable example uses saleable culms per acre; no stalk-to-tonne conversion is assumed. Planting density, survival, site suitability, productive lifespan and verified economics are pending for the individual species.

```research-json
{
  "schema_version": 1,
  "dossier_id": "bamboo",
  "entities": [
    {
      "id": "crop:bamboo",
      "type": "crop",
      "name": "Bamboo",
      "profile": "002",
      "summary": "Compare bamboo species and trace how harvested shoots and culms reach different markets."
    },
    {
      "id": "species:bambusa-tulda",
      "type": "species",
      "name": "Bambusa tulda",
      "summary": "Candidate for incense sticks in historical MSME research."
    },
    {
      "id": "species:bambusa-balcooa",
      "type": "species",
      "name": "Bambusa balcooa",
      "summary": "Candidate for industrial and structural applications."
    },
    {
      "id": "species:bambusa-nutans",
      "type": "species",
      "name": "Bambusa nutans",
      "summary": "Candidate for sticks and poles."
    },
    {
      "id": "species:bambusa-bambos",
      "type": "species",
      "name": "Bambusa bambos",
      "summary": "Candidate for industrial bamboo products."
    },
    {
      "id": "part:bamboo-culm",
      "type": "plant_part",
      "name": "Bamboo culms"
    },
    {
      "id": "part:bamboo-shoot",
      "type": "plant_part",
      "name": "Young bamboo shoots"
    },
    {
      "id": "part:tulda-culm",
      "type": "plant_part",
      "name": "Bambusa tulda culms"
    },
    {
      "id": "country:china",
      "type": "country",
      "name": "China"
    },
    {
      "id": "material:traded-bamboo",
      "type": "industrial_material",
      "name": "Traded bamboo · HS 140110",
      "profile": "002"
    },
    {
      "id": "product:incense-sticks",
      "type": "finished_product",
      "name": "Incense sticks",
      "aliases": [
        "Agarbatti"
      ],
      "summary": "Follow the bamboo core and fragrance materials used in incense sticks."
    },
    {
      "id": "material:bamboo-sticks",
      "type": "industrial_material",
      "name": "Bamboo sticks"
    },
    {
      "id": "processed:bamboo-sticks",
      "type": "processed_material",
      "name": "Split and dried bamboo culms"
    },
    {
      "id": "industry:incense-manufacturing",
      "type": "industry",
      "name": "Incense manufacturing"
    },
    {
      "id": "product:bamboo-boards",
      "type": "finished_product",
      "name": "Bamboo boards"
    },
    {
      "id": "material:board-stock",
      "type": "industrial_material",
      "name": "Bamboo board stock"
    },
    {
      "id": "processed:board-stock",
      "type": "processed_material",
      "name": "Laminated bamboo strips"
    },
    {
      "id": "industry:furniture-manufacturing",
      "type": "industry",
      "name": "Furniture manufacturing"
    },
    {
      "id": "product:paper",
      "type": "finished_product",
      "name": "Paper"
    },
    {
      "id": "material:bamboo-pulp",
      "type": "industrial_material",
      "name": "Bamboo cellulose pulp"
    },
    {
      "id": "processed:bamboo-pulp",
      "type": "processed_material",
      "name": "Prepared bamboo fibre"
    },
    {
      "id": "industry:paper-manufacturing",
      "type": "industry",
      "name": "Paper manufacturing"
    },
    {
      "id": "product:filtration-media",
      "type": "finished_product",
      "name": "Filtration media"
    },
    {
      "id": "material:bamboo-charcoal",
      "type": "industrial_material",
      "name": "Bamboo charcoal"
    },
    {
      "id": "processed:bamboo-charcoal",
      "type": "processed_material",
      "name": "Prepared bamboo feedstock"
    },
    {
      "id": "industry:filtration",
      "type": "industry",
      "name": "Filtration"
    },
    {
      "id": "product:processed-bamboo-shoots",
      "type": "finished_product",
      "name": "Processed bamboo shoots"
    },
    {
      "id": "material:bamboo-shoots",
      "type": "industrial_material",
      "name": "Edible bamboo shoots"
    },
    {
      "id": "processed:bamboo-shoots",
      "type": "processed_material",
      "name": "Prepared young shoots"
    },
    {
      "id": "industry:food-processing",
      "type": "industry",
      "name": "Food processing"
    }
  ],
  "relationships": [
    {
      "type": "has_species",
      "to": "species:bambusa-tulda",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "has_species",
      "to": "species:bambusa-balcooa",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "has_species",
      "to": "species:bambusa-nutans",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "has_species",
      "to": "species:bambusa-bambos",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "has_part",
      "to": "part:tulda-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "species:bambusa-tulda"
    },
    {
      "type": "has_part",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "has_part",
      "to": "part:bamboo-shoot",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "crop:bamboo"
    },
    {
      "type": "made_from",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:traded-bamboo"
    },
    {
      "type": "imported_from",
      "to": "country:china",
      "evidence": [
        "source:bamboo-historical"
      ],
      "qualifier": "Reported CY2025 supplier share for customs category, not an individual species",
      "from": "material:traded-bamboo"
    },
    {
      "type": "uses_ingredient",
      "to": "material:patchouli-oil",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:incense-sticks"
    },
    {
      "type": "harvested_from",
      "to": "part:tulda-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "processed:bamboo-sticks"
    },
    {
      "type": "made_from",
      "to": "processed:bamboo-sticks",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:bamboo-sticks"
    },
    {
      "type": "uses_ingredient",
      "to": "material:bamboo-sticks",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:incense-sticks"
    },
    {
      "type": "used_by",
      "to": "industry:incense-manufacturing",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:incense-sticks"
    },
    {
      "type": "harvested_from",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "qualifier": "General bamboo pathway; confirm grade and species",
      "from": "processed:bamboo-sticks"
    },
    {
      "type": "harvested_from",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "processed:board-stock"
    },
    {
      "type": "made_from",
      "to": "processed:board-stock",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:board-stock"
    },
    {
      "type": "uses_ingredient",
      "to": "material:board-stock",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:bamboo-boards"
    },
    {
      "type": "used_by",
      "to": "industry:furniture-manufacturing",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:bamboo-boards"
    },
    {
      "type": "harvested_from",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "processed:bamboo-pulp"
    },
    {
      "type": "made_from",
      "to": "processed:bamboo-pulp",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:bamboo-pulp"
    },
    {
      "type": "uses_ingredient",
      "to": "material:bamboo-pulp",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:paper"
    },
    {
      "type": "used_by",
      "to": "industry:paper-manufacturing",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:paper"
    },
    {
      "type": "harvested_from",
      "to": "part:bamboo-culm",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "processed:bamboo-charcoal"
    },
    {
      "type": "made_from",
      "to": "processed:bamboo-charcoal",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:bamboo-charcoal"
    },
    {
      "type": "uses_ingredient",
      "to": "material:bamboo-charcoal",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:filtration-media"
    },
    {
      "type": "used_by",
      "to": "industry:filtration",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:filtration-media"
    },
    {
      "type": "harvested_from",
      "to": "part:bamboo-shoot",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "processed:bamboo-shoots"
    },
    {
      "type": "made_from",
      "to": "processed:bamboo-shoots",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "material:bamboo-shoots"
    },
    {
      "type": "uses_ingredient",
      "to": "material:bamboo-shoots",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:processed-bamboo-shoots"
    },
    {
      "type": "used_by",
      "to": "industry:food-processing",
      "evidence": [
        "source:bamboo-historical"
      ],
      "from": "product:processed-bamboo-shoots"
    }
  ],
  "observations": [
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bamboo-import-2021",
      "entity": "material:traded-bamboo",
      "metric": "import_value",
      "value": 66.9,
      "period": "CY2021",
      "geography": "India",
      "scope": "HS 140110 imports; no species allocation",
      "status": "reported_unverified",
      "unit": "million",
      "currency": "USD",
      "hs": "140110",
      "nomenclature": "HS 6-digit"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bamboo-import-2024",
      "entity": "material:traded-bamboo",
      "metric": "import_value",
      "value": 70.67,
      "period": "CY2024",
      "geography": "India",
      "scope": "HS 140110 imports; no species allocation",
      "status": "reported_unverified",
      "unit": "million",
      "currency": "USD",
      "hs": "140110",
      "nomenclature": "HS 6-digit"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bamboo-import-2025",
      "entity": "material:traded-bamboo",
      "metric": "import_value",
      "value": 80.24,
      "period": "CY2025",
      "geography": "India",
      "scope": "HS 140110 imports; no species allocation",
      "status": "reported_unverified",
      "unit": "million",
      "currency": "USD",
      "hs": "140110",
      "nomenclature": "HS 6-digit"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bamboo-china-share",
      "entity": "material:traded-bamboo",
      "metric": "supplier_share",
      "value": 92.6,
      "period": "CY2025",
      "geography": "India",
      "scope": "Share of HS 140110 import value",
      "status": "reported_unverified",
      "unit": "%",
      "partner": "country:china",
      "hs": "140110",
      "nomenclature": "HS 6-digit"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bamboo-import-quantity",
      "entity": "material:traded-bamboo",
      "metric": "import_quantity",
      "value": 105741,
      "period": "CY2025",
      "geography": "India",
      "scope": "HS 140110 imports",
      "status": "reported_unverified",
      "unit": "t",
      "hs": "140110",
      "nomenclature": "HS 6-digit"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:tulda-use",
      "entity": "species:bambusa-tulda",
      "metric": "application_suitability",
      "value": "Potential for incense sticks according to earlier MSME research. Validate site suitability and buyer grade.",
      "period": "Research baseline",
      "geography": "India",
      "scope": "Industrial end use; no site-level agronomic evidence",
      "status": "reported_unverified"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:balcooa-use",
      "entity": "species:bambusa-balcooa",
      "metric": "application_suitability",
      "value": "Potential industrial and structural uses. Validate grade, site and supply pathway.",
      "period": "Research baseline",
      "geography": "India",
      "scope": "Industrial end use",
      "status": "reported_unverified"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:nutans-use",
      "entity": "species:bambusa-nutans",
      "metric": "application_suitability",
      "value": "Potential sticks and poles use. Validate grade and site.",
      "period": "Research baseline",
      "geography": "India",
      "scope": "Industrial end use",
      "status": "reported_unverified"
    },
    {
      "evidence": [
        "source:bamboo-historical"
      ],
      "id": "obs:bambos-use",
      "entity": "species:bambusa-bambos",
      "metric": "application_suitability",
      "value": "Potential industrial bamboo applications. Validate specific use and site.",
      "period": "Research baseline",
      "geography": "India",
      "scope": "Industrial end use",
      "status": "reported_unverified"
    }
  ],
  "models": [
    {
      "id": "model:bamboo-example",
      "entity": "crop:bamboo",
      "name": "Illustrative annual harvest",
      "plantation": "bamboo",
      "status": "illustrative",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-illustrative"
      ],
      "scenarios": {
        "conservative": {
          "maturity": 5,
          "harvestEvery": 1,
          "productiveYears": 15,
          "yieldSchedule": [
            0,
            0,
            0,
            0,
            750
          ],
          "stabilize": true,
          "price": 120,
          "establishment": 40000,
          "annualCost": 25000,
          "fixedCost": 0
        },
        "base": {
          "maturity": 5,
          "harvestEvery": 1,
          "productiveYears": 15,
          "yieldSchedule": [
            0,
            0,
            0,
            0,
            1000
          ],
          "stabilize": true,
          "price": 120,
          "establishment": 40000,
          "annualCost": 25000,
          "fixedCost": 0
        },
        "optimistic": {
          "maturity": 5,
          "harvestEvery": 1,
          "productiveYears": 15,
          "yieldSchedule": [
            0,
            0,
            0,
            0,
            1250
          ],
          "stabilize": true,
          "price": 120,
          "establishment": 40000,
          "annualCost": 25000,
          "fixedCost": 0
        }
      }
    },
    {
      "id": "model:bamboo-custom",
      "entity": "crop:bamboo",
      "name": "Custom assumptions",
      "plantation": "bamboo",
      "status": "research_pending",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-historical"
      ],
      "scenarios": {
        "base": {
          "maturity": null,
          "harvestEvery": null,
          "productiveYears": null,
          "yieldSchedule": [
            null
          ],
          "stabilize": false,
          "price": null,
          "establishment": null,
          "annualCost": null,
          "fixedCost": null
        }
      }
    },
    {
      "id": "model:bambusa-tulda-custom",
      "entity": "species:bambusa-tulda",
      "name": "Custom assumptions",
      "plantation": "bamboo",
      "status": "research_pending",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-historical"
      ],
      "scenarios": {
        "base": {
          "maturity": null,
          "harvestEvery": null,
          "productiveYears": null,
          "yieldSchedule": [
            null
          ],
          "stabilize": false,
          "price": null,
          "establishment": null,
          "annualCost": null,
          "fixedCost": null
        }
      }
    },
    {
      "id": "model:bambusa-balcooa-custom",
      "entity": "species:bambusa-balcooa",
      "name": "Custom assumptions",
      "plantation": "bamboo",
      "status": "research_pending",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-historical"
      ],
      "scenarios": {
        "base": {
          "maturity": null,
          "harvestEvery": null,
          "productiveYears": null,
          "yieldSchedule": [
            null
          ],
          "stabilize": false,
          "price": null,
          "establishment": null,
          "annualCost": null,
          "fixedCost": null
        }
      }
    },
    {
      "id": "model:bambusa-nutans-custom",
      "entity": "species:bambusa-nutans",
      "name": "Custom assumptions",
      "plantation": "bamboo",
      "status": "research_pending",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-historical"
      ],
      "scenarios": {
        "base": {
          "maturity": null,
          "harvestEvery": null,
          "productiveYears": null,
          "yieldSchedule": [
            null
          ],
          "stabilize": false,
          "price": null,
          "establishment": null,
          "annualCost": null,
          "fixedCost": null
        }
      }
    },
    {
      "id": "model:bambusa-bambos-custom",
      "entity": "species:bambusa-bambos",
      "name": "Custom assumptions",
      "plantation": "bamboo",
      "status": "research_pending",
      "unit": "culm",
      "currency": "INR",
      "evidence": [
        "source:bamboo-historical"
      ],
      "scenarios": {
        "base": {
          "maturity": null,
          "harvestEvery": null,
          "productiveYears": null,
          "yieldSchedule": [
            null
          ],
          "stabilize": false,
          "price": null,
          "establishment": null,
          "annualCost": null,
          "fixedCost": null
        }
      }
    }
  ],
  "sources": [
    {
      "id": "source:bamboo-historical",
      "name": "v0.1 dossier · Bamboo",
      "status": "reported_unverified",
      "note": "Historical secondary research. Verify underlying data and specifications before relying on it."
    },
    {
      "id": "source:bamboo-illustrative",
      "name": "v0.2 planning example",
      "status": "illustrative",
      "note": "Editable arithmetic example. Yield, price, costs and duration are assumptions, without species or site validation."
    }
  ]
}
```
