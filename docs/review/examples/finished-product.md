# Finished product · Perfume

Standalone extraction of the existing Perfume research. The forecast and trade inputs were reported by the historical dossier and require verification. This teaching document reuses production IDs.

```research-json
{
  "schema_version": 1,
  "dossier_id": "finished-product",
  "entities": [
    {
      "id": "product:perfume",
      "type": "finished_product",
      "name": "Perfume",
      "summary": "Explore how aromatic oils connect perfumery with leaves, roots and heartwood."
    }
  ],
  "relationships": [],
  "observations": [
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
