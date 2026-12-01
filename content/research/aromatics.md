# Aromatics research

Representative formulation paths from Chapters 10–11. The connected oils are examples rather than a complete bill of materials. Vetiver trade, verified buyers and species economics remain open research.

```research-json
{
  "schema_version": 1,
  "dossier_id": "aromatics",
  "entities": [
    {
      "id": "product:perfume",
      "type": "finished_product",
      "name": "Perfume",
      "summary": "Explore how aromatic oils connect perfumery with leaves, roots and heartwood."
    },
    {
      "id": "product:soap",
      "type": "finished_product",
      "name": "Soap"
    },
    {
      "id": "industry:fragrance",
      "type": "industry",
      "name": "Fragrance manufacturing"
    },
    {
      "id": "process:distillation",
      "type": "process",
      "name": "Distillation"
    },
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
    },
    {
      "id": "processed:patchouli-feedstock",
      "type": "processed_material",
      "name": "Dried patchouli leaves"
    },
    {
      "id": "part:patchouli-leaves",
      "type": "plant_part",
      "name": "Patchouli leaves"
    },
    {
      "id": "crop:patchouli",
      "type": "crop",
      "name": "Patchouli plant",
      "aliases": [
        "Patchouli"
      ]
    },
    {
      "id": "material:vetiver-oil",
      "type": "industrial_material",
      "name": "Vetiver oil"
    },
    {
      "id": "processed:vetiver-feedstock",
      "type": "processed_material",
      "name": "Prepared vetiver roots"
    },
    {
      "id": "part:vetiver-roots",
      "type": "plant_part",
      "name": "Vetiver roots"
    },
    {
      "id": "crop:vetiver",
      "type": "crop",
      "name": "Vetiver plant",
      "aliases": [
        "Vetiver"
      ]
    },
    {
      "id": "material:sandalwood-oil",
      "type": "industrial_material",
      "name": "Sandalwood oil",
      "profile": "006"
    },
    {
      "id": "processed:sandalwood-feedstock",
      "type": "processed_material",
      "name": "Sandalwood heartwood chips"
    },
    {
      "id": "part:sandalwood-heartwood",
      "type": "plant_part",
      "name": "Sandalwood heartwood"
    },
    {
      "id": "crop:sandalwood",
      "type": "crop",
      "name": "Sandalwood plant",
      "aliases": [
        "Sandalwood"
      ]
    },
    {
      "id": "species:pogostemon-cablin",
      "type": "species",
      "name": "Pogostemon cablin"
    }
  ],
  "relationships": [
    {
      "type": "used_by",
      "to": "industry:fragrance",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "product:perfume"
    },
    {
      "type": "uses_ingredient",
      "to": "material:patchouli-oil",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "product:perfume"
    },
    {
      "type": "made_from",
      "to": "processed:patchouli-feedstock",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:patchouli-oil"
    },
    {
      "type": "harvested_from",
      "to": "part:patchouli-leaves",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "processed:patchouli-feedstock"
    },
    {
      "type": "has_part",
      "to": "part:patchouli-leaves",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "crop:patchouli"
    },
    {
      "type": "uses_process",
      "to": "process:distillation",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:patchouli-oil"
    },
    {
      "type": "uses_ingredient",
      "to": "material:vetiver-oil",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "product:perfume"
    },
    {
      "type": "made_from",
      "to": "processed:vetiver-feedstock",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:vetiver-oil"
    },
    {
      "type": "harvested_from",
      "to": "part:vetiver-roots",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "processed:vetiver-feedstock"
    },
    {
      "type": "has_part",
      "to": "part:vetiver-roots",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "crop:vetiver"
    },
    {
      "type": "uses_process",
      "to": "process:distillation",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:vetiver-oil"
    },
    {
      "type": "uses_ingredient",
      "to": "material:sandalwood-oil",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "product:perfume"
    },
    {
      "type": "made_from",
      "to": "processed:sandalwood-feedstock",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:sandalwood-oil"
    },
    {
      "type": "harvested_from",
      "to": "part:sandalwood-heartwood",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "processed:sandalwood-feedstock"
    },
    {
      "type": "has_part",
      "to": "part:sandalwood-heartwood",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "crop:sandalwood"
    },
    {
      "type": "uses_process",
      "to": "process:distillation",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "material:sandalwood-oil"
    },
    {
      "type": "has_species",
      "to": "species:pogostemon-cablin",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "crop:patchouli"
    },
    {
      "type": "has_part",
      "to": "part:patchouli-leaves",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "species:pogostemon-cablin"
    },
    {
      "type": "uses_ingredient",
      "to": "material:patchouli-oil",
      "evidence": [
        "source:aromatics-historical"
      ],
      "from": "product:soap"
    },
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
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:sandalwood-import-value",
      "entity": "material:sandalwood-oil",
      "metric": "import_value",
      "value": 129.59,
      "period": "FY2024–25",
      "geography": "India",
      "scope": "Indian sandalwood oil imports",
      "status": "reported_unverified",
      "unit": "crore",
      "currency": "INR",
      "hs": "33012937",
      "nomenclature": "ITC-HS"
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:sandalwood-export-value",
      "entity": "material:sandalwood-oil",
      "metric": "export_value",
      "value": 15.89,
      "period": "FY2024–25",
      "geography": "India",
      "scope": "Indian sandalwood oil exports",
      "status": "reported_unverified",
      "unit": "crore",
      "currency": "INR",
      "hs": "33012937",
      "nomenclature": "ITC-HS"
    },
    {
      "id": "obs:perfume-import-2017",
      "entity": "product:perfume",
      "metric": "import_value",
      "value": 608,
      "period": "FY2017–18",
      "geography": "India",
      "scope": "Finished perfume imports as reported in dossier Chapter 7",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "methodology": "Attributed to Wazir Advisors by the v0.1 dossier. Underlying table pending.",
      "evidence": [
        "source:aromatics-historical"
      ]
    },
    {
      "id": "obs:perfume-import-2025",
      "entity": "product:perfume",
      "metric": "import_value",
      "value": 1847,
      "period": "FY2025–26",
      "geography": "India",
      "scope": "Finished perfume imports as reported in dossier Chapter 7",
      "status": "reported_unverified",
      "currency": "INR",
      "unit": "crore",
      "methodology": "Attributed to Wazir Advisors by the v0.1 dossier. Underlying table pending.",
      "evidence": [
        "source:aromatics-historical"
      ]
    },
    {
      "id": "obs:perfume-forecast-cagr",
      "entity": "product:perfume",
      "metric": "forecast_cagr",
      "value": 9.6,
      "unit": "%",
      "period": "2025–2030",
      "geography": "India",
      "scope": "Downstream finished perfume market estimate in dossier Chapter 7",
      "status": "reported_unverified",
      "forecast": true,
      "evidence": [
        "source:aromatics-historical"
      ]
    },
    {
      "evidence": [
        "source:aromatics-historical"
      ],
      "id": "obs:sandalwood-net-import-value",
      "entity": "material:sandalwood-oil",
      "metric": "net_import_value",
      "value": 113.7,
      "period": "FY2024–25",
      "geography": "India",
      "scope": "Indian sandalwood oil imports minus exports",
      "status": "reported_unverified",
      "unit": "crore",
      "currency": "INR",
      "hs": "33012937",
      "nomenclature": "ITC-HS",
      "methodology": "Net figure reported in opportunity dossier 006."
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
