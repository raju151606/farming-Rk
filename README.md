# India Materials Research

An internal website for exploring India's agricultural and plant-derived industrial import substitution opportunities.

## Run locally

With Node.js 20 or later:

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. Run `npm run build` to regenerate the static pages in `dist/`. You can also open `dist/index.html` directly after building.

## Update the research

- Replace or edit `content/dossier.md` as the research develops. Each level-two Markdown heading creates a chapter page.
- Edit `content/catalog.json` to add end-use products and ingredient relationships. The ordered `shortlist` array controls the homepage.
- The ten tables in Chapter 11 generate the supply-chain catalog. Where the dossier gives an application or industry rather than a finished product, the site uses that description. Tier 2 is marked unspecified when the source does not identify a processed intermediate.
- Chapter 10 generates standalone opportunity pages. Reuse a material ID across products so all paths lead to the same ingredient record. An optional `dossier` ID links to a level-three heading beginning with that three-digit number and an em dash. Leave it out when a standalone profile is pending.
- Restart the site or rebuild after editing the source.
