# Cocoa research

Research leads from dossier 004. Recent nominal import growth was predominantly price-led. Check bean origin, processing capacity and price sensitivity before using these figures for plantation decisions.

```research-json
{
  "schema_version": 1,
  "dossier_id": "cocoa",
  "entities": [
    {
      "id": "product:chocolate",
      "type": "finished_product",
      "name": "Chocolate",
      "summary": "Trace cocoa butter back to processed beans and the cocoa tree."
    },
    {
      "id": "material:cocoa-butter",
      "type": "industrial_material",
      "name": "Cocoa butter",
      "profile": "004"
    },
    {
      "id": "processed:cocoa-liquor",
      "type": "processed_material",
      "name": "Cocoa liquor"
    },
    {
      "id": "part:cocoa-beans",
      "type": "plant_part",
      "name": "Cocoa beans"
    },
    {
      "id": "crop:cocoa",
      "type": "crop",
      "name": "Cocoa tree"
    },
    {
      "id": "species:theobroma-cacao",
      "type": "species",
      "name": "Theobroma cacao"
    },
    {
      "id": "industry:confectionery",
      "type": "industry",
      "name": "Confectionery"
    }
  ],
  "relationships": [
    {
      "type": "uses_ingredient",
      "to": "material:cocoa-butter",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "product:chocolate"
    },
    {
      "type": "used_by",
      "to": "industry:confectionery",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "product:chocolate"
    },
    {
      "type": "made_from",
      "to": "processed:cocoa-liquor",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "material:cocoa-butter"
    },
    {
      "type": "harvested_from",
      "to": "part:cocoa-beans",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "processed:cocoa-liquor"
    },
    {
      "type": "has_part",
      "to": "part:cocoa-beans",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "crop:cocoa"
    },
    {
      "type": "has_species",
      "to": "species:theobroma-cacao",
      "evidence": [
        "source:cocoa-historical"
      ],
      "from": "crop:cocoa"
    },
    {
      "type": "imported_from",
      "to": "country:indonesia",
      "evidence": [
        "source:cocoa-historical"
      ],
      "qualifier": "Reported dominant supplier in CY2025",
      "from": "material:cocoa-butter"
    }
  ],
  "observations": [
    {
      "evidence": [
        "source:cocoa-historical"
      ],
      "id": "obs:cocoa-import-2021",
      "entity": "material:cocoa-butter",
      "metric": "import_value",
      "value": 85.4,
      "period": "CY2021",
      "geography": "India",
      "scope": "Indian cocoa butter imports",
      "status": "reported_unverified",
      "hs": "180400",
      "nomenclature": "HS 6-digit",
      "unit": "million",
      "currency": "USD"
    },
    {
      "evidence": [
        "source:cocoa-historical"
      ],
      "id": "obs:cocoa-import-2025",
      "entity": "material:cocoa-butter",
      "metric": "import_value",
      "value": 404.48,
      "period": "CY2025",
      "geography": "India",
      "scope": "Indian cocoa butter imports",
      "status": "reported_unverified",
      "hs": "180400",
      "nomenclature": "HS 6-digit",
      "unit": "million",
      "currency": "USD"
    },
    {
      "evidence": [
        "source:cocoa-historical"
      ],
      "id": "obs:cocoa-import-quantity",
      "entity": "material:cocoa-butter",
      "metric": "import_quantity",
      "value": 19311,
      "period": "CY2025",
      "geography": "India",
      "scope": "Indian cocoa butter imports",
      "status": "reported_unverified",
      "unit": "t"
    },
    {
      "evidence": [
        "source:cocoa-historical"
      ],
      "id": "obs:cocoa-export-value",
      "entity": "material:cocoa-butter",
      "metric": "export_value",
      "value": 180.07,
      "period": "CY2025",
      "geography": "India",
      "scope": "Indian cocoa butter exports",
      "status": "reported_unverified",
      "hs": "180400",
      "nomenclature": "HS 6-digit",
      "unit": "million",
      "currency": "USD"
    },
    {
      "evidence": [
        "source:cocoa-historical"
      ],
      "id": "obs:cocoa-indonesia-share",
      "entity": "material:cocoa-butter",
      "metric": "supplier_share",
      "value": 99,
      "period": "CY2025",
      "geography": "India",
      "scope": "Approximate share of Indian import value",
      "status": "reported_unverified",
      "unit": "%",
      "partner": "country:indonesia"
    }
  ],
  "models": [],
  "sources": [
    {
      "id": "source:cocoa-historical",
      "name": "v0.1 dossier · Cocoa",
      "status": "reported_unverified",
      "note": "Historical secondary research. Verify underlying data and specifications before relying on it."
    }
  ]
}
```
