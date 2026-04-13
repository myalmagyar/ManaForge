# Mana Forge

Mana Forge is a lightweight MTG web app for players who want to upload a mana box or staples collection, see which decks they are closest to building, and get recommendations for the next cards to buy, entirely offline.

## Features

- Paste a collection as plain text, CSV-style rows, or JSON
- Import `.txt`, `.csv`, or `.json` collection files directly in the browser
- Score best-fit Commander, Pioneer, and casual 60-card archetypes from the uploaded collection
- Suggest likely commanders for Commander shells
- Show missing core pieces and budget-aware upgrade buys
- Tag the collection by themes like spells, sacrifice, tokens, control, and graveyard

## Run locally

```bash
cd /Users/myamagyar/projects/mtg-mana-forge
npm start
```

Open `http://localhost:3000`.

## Collection input formats

Plain text:

```text
1 Sol Ring
1 Arcane Signet
4 Plains
```

CSV-style:

```text
2, Sol Ring, ramp, C
1, Hallowed Fountain, land, W/U
```

JSON:

```json
[
  { "name": "Sol Ring", "quantity": 1, "category": "ramp", "colors": ["C"] },
  { "name": "Command Tower", "quantity": 1, "category": "land", "colors": ["W", "U", "B", "R", "G"] }
]
```

## Notes

This app no longer depends on any external API. All recommendations come from the local heuristic engine and built-in archetype dataset.
