# UED100 Assessment 2: Qantas booking prototype (Singh, P)

Student prototype built for UED100 User Experience Design. Not affiliated with Qantas Airways. All flight data and prices are sample data.

- **Repository:** https://github.com/peterandh001-blip/UED100_Singh_P_Assessment2
- **Wireframes / mockups (Figma):** https://www.figma.com/design/o447Yr2SmH4uaUm27C4Scl/Untitled?node-id=1-9409&t=f50xYJsKXvN6dyWB-1 (exported PNGs are in `docs/wireframes/`)
- **Testing log:** `docs/testing-log.md`


## How to run
Open `index.html` in a browser (no build step or server needed). "Search flights" opens `results.html` (the results page).

## Folder structure
| Path | Purpose |
|---|---|
| `index.html`, `css/home.css`, `js/home.js` | Home page: search panel, sample results, promotions, contact form |
| `results.html`, `css/style.css`, `js/main.js` | Flight results page: date strip, filters, sorting, fare selection, cart bar |
| `js/common.js` | Code shared by both pages: responsive menu, contact form validation, Express Checkout toggle, placeholder-link messages |
| `assets/` | Images, icons and logo (lazy-loaded below the fold) |
| `docs/` | Wireframes and testing evidence |

## Interactive components
1. Responsive menu (keyboard accessible, `aria-expanded` kept in sync)
2. Contact form with per-field validation and accessible error messages
3. Flight results with skeleton loaders, sorting, cabin filter, date strip and fare selection that updates the header total and cart bar
4. Express Checkout toggle that hides hotel and car cross-sells

## Known prototype limitations (deliberate)
- Filter pills (Price, Time, Stops, Duration, Airline) and the Rewards toggle only change their visual state; there is no real inventory to filter.
- The 2-second skeleton delay simulates a server response.
- The contact form validates but sends nothing anywhere.
- Links to pages outside the scope show a "not part of this prototype" message.
