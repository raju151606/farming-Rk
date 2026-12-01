# Multi-entity review fixture

Synthetic QA data for a disposable checkout. All crop, material and trade claims on this fixture are fictional. The illustrative cash-flow inputs exercise two independent plantation plans alongside the built-in Bamboo example.

```research-json
{
  "schema_version": 1,
  "dossier_id": "review-fixture",
  "entities": [
    {
      "id": "crop:review-demo",
      "type": "crop",
      "name": "Review-only crop"
    },
    {
      "id": "material:review-carrier",
      "type": "industrial_material",
      "name": "Review-only carrier"
    }
  ],
  "relationships": [
    {
      "from": "product:perfume",
      "type": "uses_ingredient",
      "to": "material:review-carrier",
      "evidence": [
        "source:review-fixture"
      ],
      "qualifier": "Synthetic link for review only"
    },
    {
      "from": "product:soap",
      "type": "uses_ingredient",
      "to": "material:review-carrier",
      "evidence": [
        "source:review-fixture"
      ],
      "qualifier": "Synthetic link for review only"
    },
    {
      "from": "material:review-carrier",
      "type": "made_from",
      "to": "crop:review-demo",
      "evidence": [
        "source:review-fixture"
      ],
      "qualifier": "Synthetic link for review only"
    }
  ],
  "observations": [
    {
      "id": "obs:review-value",
      "entity": "material:review-carrier",
      "metric": "import_value",
      "value": 125000,
      "currency": "INR",
      "unit": "currency",
      "period": "CY2025",
      "geography": "Test geography",
      "scope": "Synthetic import observation",
      "status": "illustrative",
      "evidence": [
        "source:review-fixture"
      ]
    }
  ],
  "models": [
    {
      "id": "model:review-demo",
      "entity": "crop:review-demo",
      "name": "Illustrative review-only model",
      "currency": "INR",
      "unit": "kg",
      "plantation": "review-demo",
      "status": "illustrative",
      "evidence": [
        "source:review-fixture"
      ],
      "scenarios": {
        "base": {
          "maturity": 2,
          "harvestEvery": 1,
          "productiveYears": 10,
          "yieldSchedule": [
            0,
            500
          ],
          "stabilize": true,
          "price": 200,
          "establishment": 10000,
          "annualCost": 5000,
          "fixedCost": 0
        }
      }
    }
  ],
  "sources": [
    {
      "id": "source:review-fixture",
      "name": "Synthetic review fixture",
      "status": "illustrative",
      "note": "Demonstration inputs only. No real trade, yield, prices, buyers or growing assumptions."
    }
  ]
}
```
