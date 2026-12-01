# Multi-entity research dossier

Replace the example entries. Record scope, exclusions, evidence and research gaps here. For trade relationships (`imported_from`, `exported_to`), specify optional `reportingCountry` when the reporting country is not India (`country:india`), and set `geoEntity` and `partner` on bilateral trade observations so partner figures stay separate from total national trade.

```research-json
{
  "schema_version": 1,
  "dossier_id": "multi-entity",
  "entities": [
    {
      "id": "product:linked-example",
      "type": "finished_product",
      "name": "Example finished product"
    },
    {
      "id": "material:linked-example",
      "type": "industrial_material",
      "name": "Example ingredient"
    },
    {
      "id": "processed:linked-example",
      "type": "processed_material",
      "name": "Example intermediate"
    },
    {
      "id": "part:linked-example",
      "type": "plant_part",
      "name": "Example plant part"
    },
    {
      "id": "crop:linked-example",
      "type": "crop",
      "name": "Example agricultural source"
    }
  ],
  "relationships": [
    {
      "from": "product:linked-example",
      "type": "uses_ingredient",
      "to": "material:linked-example",
      "evidence": [
        "source:linked-example"
      ]
    },
    {
      "from": "material:linked-example",
      "type": "made_from",
      "to": "processed:linked-example",
      "evidence": [
        "source:linked-example"
      ]
    },
    {
      "from": "processed:linked-example",
      "type": "harvested_from",
      "to": "part:linked-example",
      "evidence": [
        "source:linked-example"
      ]
    },
    {
      "from": "crop:linked-example",
      "type": "has_part",
      "to": "part:linked-example",
      "evidence": [
        "source:linked-example"
      ]
    }
  ],
  "observations": [
    {
      "id": "obs:linked-example",
      "entity": "material:linked-example",
      "metric": "processing_requirements",
      "value": "Pending verification.",
      "period": "Research baseline",
      "geography": "Research pending",
      "scope": "Example material",
      "status": "research_pending",
      "evidence": [
        "source:linked-example"
      ]
    }
  ],
  "models": [],
  "sources": [
    {
      "id": "source:linked-example",
      "name": "Replace with original evidence",
      "status": "research_pending"
    }
  ]
}
```
