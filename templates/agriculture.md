# Agricultural and species research

Replace the example entries. Record scope, exclusions, evidence and research gaps here.

```research-json
{
  "schema_version": 1,
  "dossier_id": "agriculture",
  "entities": [
    {
      "id": "crop:example-crop",
      "type": "crop",
      "name": "Example crop"
    },
    {
      "id": "species:example-species",
      "type": "species",
      "name": "Example species"
    }
  ],
  "relationships": [
    {
      "from": "crop:example-crop",
      "type": "has_species",
      "to": "species:example-species",
      "evidence": [
        "source:example-crop"
      ]
    }
  ],
  "observations": [],
  "models": [
    {
      "id": "model:example-plantation",
      "entity": "species:example-species",
      "name": "Custom assumptions",
      "currency": "INR",
      "unit": "kg",
      "plantation": "unique-example-asset",
      "status": "research_pending",
      "evidence": [
        "source:example-crop"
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
      "id": "source:example-crop",
      "name": "Replace with original evidence",
      "status": "research_pending"
    }
  ]
}
```
