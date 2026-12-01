# Industrial material · Patchouli oil

Standalone extraction of the historical Patchouli oil data, preserving scope, reporting periods, and evidence status. This teaching document reuses production IDs.

```research-json
{
  "schema_version": 1,
  "dossier_id": "industrial-material",
  "entities": [
    {
      "id": "country:indonesia",
      "type": "country",
      "name": "Indonesia"
    },
    {
      "id": "country:india",
      "type": "country",
      "name": "India"
    },
    {
      "id": "material:patchouli-oil",
      "type": "industrial_material",
      "name": "Patchouli oil",
      "profile": "001"
    }
  ],
  "relationships": [
    {
      "type": "imported_from",
      "to": "country:indonesia",
      "evidence": [
        "source:aromatics-historical"
      ],
      "qualifier": "Reported leading supplier by import expenditure in FY2025–26",
      "from": "material:patchouli-oil"
    }
  ],
  "observations": [
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2020-21",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 248,
      "period": "FY2020-21",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2021-22",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 295,
      "period": "FY2021-22",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2022-23",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 229,
      "period": "FY2022-23",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2023-24",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 305,
      "period": "FY2023-24",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2024-25",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 586,
      "period": "FY2024-25",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-2025-26",
      "entity": "material:patchouli-oil",
      "metric": "import_value",
      "value": 686,
      "period": "FY2025-26",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "hs": "33012934",
      "nomenclature": "ITC-HS",
      "geoEntity": "country:india",
      "methodology": "RasayanXchange secondary compilation of DGCI&S records; primary extraction pending."
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-indonesia-share",
      "entity": "material:patchouli-oil",
      "metric": "supplier_share",
      "value": 90.1,
      "period": "FY2025–26",
      "geography": "India",
      "scope": "Share of Indian import expenditure",
      "status": "reported_unverified",
      "unit": "%",
      "partner": "country:indonesia",
      "hs": "33012934",
      "nomenclature": "ITC-HS"
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-import-quantity",
      "entity": "material:patchouli-oil",
      "metric": "import_quantity",
      "value": 1083,
      "period": "FY2025–26",
      "geography": "India",
      "scope": "Indian patchouli oil imports",
      "status": "reported_unverified",
      "unit": "t",
      "hs": "33012934",
      "nomenclature": "ITC-HS"
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-export-quantity",
      "entity": "material:patchouli-oil",
      "metric": "export_quantity",
      "value": 12,
      "period": "FY2025–26",
      "geography": "India",
      "scope": "Indian patchouli oil exports",
      "status": "reported_unverified",
      "unit": "t",
      "hs": "33012934",
      "nomenclature": "ITC-HS"
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:patchouli-specification",
      "entity": "material:patchouli-oil",
      "metric": "specifications",
      "value": "Verify patchoulol requirements and batch composition with target buyers.",
      "period": "Research baseline",
      "geography": "India",
      "scope": "Buyer-specific commercial grade",
      "status": "reported_unverified"
    }
  ],
  "models": [],
  "sources": [
    {
      "id": "source:aromatics-historical",
      "name": "v0.1 dossier · Aromatics",
      "status": "reported_unverified",
      "note": "Historical secondary research. Verify underlying data and specifications before relying on it."
    }
  ]
}
```
