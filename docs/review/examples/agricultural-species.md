# Agricultural species · Bambusa tulda

Standalone extraction from the Bamboo dossier. The end-use lead is reported and unverified. The custom model deliberately leaves missing yield and cost assumptions blank. This teaching document reuses production IDs.

```research-json
{
  "schema_version": 1,
  "dossier_id": "agricultural-species",
  "entities": [
    {
      "id": "species:bambusa-tulda",
      "type": "species",
      "name": "Bambusa tulda",
      "summary": "Candidate for incense sticks in historical MSME research."
    }
  ],
  "relationships": [],
  "observations": [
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
    }
  ],
  "models": [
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
    }
  ],
  "sources": [
    {
      "id": "source:bamboo-historical",
      "name": "v0.1 dossier · Bamboo",
      "status": "reported_unverified",
      "note": "Historical secondary research. Verify underlying data and specifications before relying on it."
    }
  ]
}
```
