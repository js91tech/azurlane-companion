# Azur Lane Companion

Web / PWA helper for Azur Lane: full ship/gear catalog, inventory-aware fits, fleets, and stage clears.

## Live site

- **App:** https://azurlane-companion.vercel.app  
- **Source:** https://github.com/js91tech/azurlane-companion  

On Android/Windows: open the site → Install app / Add to Home screen.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`).

- **PC:** browser or install as PWA
- **Android:** Chrome → **Add to Home screen**

```bash
npm run build
npm run preview
```

## Inventory for large docks (300+ ships)

1. Open **Inventory**
2. Paste ship names (one per line or comma-separated)
3. Click **Mark pasted as owned**
4. Or filter by faction/hull/rarity → **Own all filtered**

Export/import JSON anytime for backup.

## Catalog data

Built from community dumps (not live game account data):

- Ships: Lycoris-AzurAPI + AzurAPI merge (~790 unique EN names)
- Gear: Fernando2603/AzurLane equipment (~928 pieces)

Refresh generated files:

```bash
# after updating scripts/raw-*.json
npm run data:build
```

## Account sync

Azur Lane has no official player API. Unofficial account scraping usually violates ToS — inventory stays manual on-device.

## Stack

React + TypeScript + Vite + PWA

Fan-made · not affiliated with Yostar / Manjuu.
