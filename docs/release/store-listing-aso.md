# StowCue Store Listing ASO

This file records the search strategy to preserve when preparing TestFlight, App Store, or Google Play releases.

## Search Goals

StowCue should be relevant for users searching for:

- garage storage
- storage organizer
- home inventory
- box organizer
- pantry inventory
- food management
- food expiration tracker
- barcode inventory

## Apple App Store

Apple metadata lives in `store.config.json`.

| Field | Value |
|---|---|
| Title | StowCue Storage Finder |
| Subtitle | Garage & Food Organizer |
| Keywords | pantry,inventory,boxes,bins,labels,barcode,shelf,home,closet,item,locator,stock,expiry,manage |
| Primary category | Productivity |
| Secondary category | Utilities |

Rationale:

- `Storage Finder` in the title covers the strongest generic storage-search intent while keeping the StowCue brand first.
- `Garage & Food Organizer` in the subtitle targets the user's requested garage and food search terms.
- Hidden keywords avoid repeating title/subtitle terms and stay under Apple's 100-character keyword limit.

## Google Play

Google Play listing copy lives in `store.google-play.json`.

| Field | Value |
|---|---|
| App name | StowCue Storage Finder |
| Short description | Find boxes, pantry items, and household storage fast. |
| Category | Productivity |

Recommended tag candidates in Play Console:

1. Inventory
2. Home organization
3. Productivity
4. Food management
5. Barcode scanner

Google Play tags are selected from the tags available in Play Console. If an exact candidate is unavailable, choose the closest relevant tag Google suggests. Do not pick unrelated tags.

## Policy Guardrails

- Do not stuff keyword lists into the public description.
- Keep copy accurate to the app's actual local-first features.
- Do not use claims like "best", "#1", "free", or competitor names in titles/descriptions.
- Revisit tags only when the app's functionality changes significantly.

## Source Notes

- Apple documents a 30-character limit for app name and subtitle in App Store Connect.
- Google Play documents 30 characters for app name, 80 for short description, and 4,000 for full description.
- Google Play allows up to five tags and says they should be obviously relevant to the app.
