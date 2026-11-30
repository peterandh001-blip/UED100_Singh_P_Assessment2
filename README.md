# UED100 Assessment 3: Qantas booking prototype, revised (Singh, P)

> **Student Prototype — Not Affiliated with Qantas.** Built for UED100 User Experience Design (Torrens University Australia). All flights, prices, offers and points are sample data. "Qantas" and the Qantas logo are trademarks of Qantas Airways Limited. The logo, photographs and category icons are © Qantas Airways Limited and are used for non-commercial academic prototyping only (see [Media credits](#media-credits)).

- **Repository:** https://github.com/peterandh001-blip/UED100_Singh_P_Assessment2
- **Wireframes / mockups (Figma):** https://www.figma.com/design/o447Yr2SmH4uaUm27C4Scl/Untitled?node-id=1-9409&t=f50xYJsKXvN6dyWB-1 (exported PNGs are in `docs/wireframes/`)
- **Testing log:** `docs/testing-log.md`
- **Change log (A2 → A3):** `CHANGELOG.md`

## How to run
Open `index.html` in a browser (no build step needed). For Lighthouse and the network panel, serve the folder over HTTP instead, e.g. VS Code Live Server or `python3 -m http.server 8000` and open `http://localhost:8000/`. "Search flights" opens `results.html`; ticking **Rewards** first opens it in Rewards view (`results.html?show=rewards`).

## Folder structure
| Path | Purpose |
|---|---|
| `index.html`, `css/home.css`, `js/home.js` | Home page: search panel, sample results, promotions, contact form |
| `results.html`, `css/style.css`, `js/main.js` | Results page: date strip, working filters, sorting, Rewards view, fare selection, cart bar, passenger details step |
| `js/common.js` | Shared code: safe DOM helpers (`el()`, `svgIcon()`), reusable form validation, responsive menu, Express Checkout toggle |
| `assets/` | Credited Qantas logo, photos and icons; original car illustration and favicon |
| `docs/` | Wireframes and testing evidence |
| `CHANGELOG.md` | Every A3 change mapped to A2 feedback or A3 criteria |

## Interactive components
1. Responsive menu (keyboard accessible, `aria-expanded` kept in sync, Escape closes it)
2. Flight results with skeleton loaders (`aria-busy`), a live results count, sorting (price, time, duration), cabin filter, date strip and fare selection that updates the header total and cart bar
3. **Working filters (A3):** Price, Time, Stops, Duration and Airline pills open panels of real controls; pills show the active value; an empty state offers "Clear all filters"
4. **Rewards view (A3):** shows only flights with Classic Reward seats and their points price; can also be opened from the home page
5. **Selectable extras (A3):** Add Hotel and Add Car Hire are toggle buttons (any combination); the header total, cart bar, passenger summary and confirmation include them
6. Express Checkout toggle that hides the extras and removes any already added
7. **Passenger details step (A3):** `method="post"` form with `autocomplete` tokens, inline validation and a masked confirmation summary
8. Contact form (both pages) with per-field validation

## Security measures (for A3 evaluation)
| Area | Implementation |
|---|---|
| XSS prevention | No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` or `eval`. All dynamic content uses `createElement` + `textContent`, so user input renders as text. |
| Content Security Policy | `<meta http-equiv="Content-Security-Policy">` on both pages: `default-src 'self'`, no inline scripts or styles, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`. The page has no inline `style=""` attributes, so the policy produces no console warnings. |
| Input validation | Allow-list patterns (names: letters, spaces, `-` `'` `.`; AU mobile; 7–10 digit Frequent Flyer number), length limits (`maxlength` and JS checks), date-of-birth range and 18+ check, required consent checkbox. Error messages appear next to each field, are linked with `aria-describedby`, and focus moves to the first error. |
| Form security | `method="post"` (no personal data in the URL); nothing is sent, stored, logged or written to `localStorage`; payment details are deliberately not collected; email, mobile and Frequent Flyer number are masked on the confirmation; the form is cleared after use. |
| Referrer | `strict-origin-when-cross-origin` meta tag. |

Client-side validation is for usability only. A production build would repeat every check on the server, serve over HTTPS with the CSP as an HTTP header (adding `frame-ancestors 'none'`, which a meta tag can't set), and add CSRF protection to POST forms.

## Media credits
The Qantas logo, photographs and category icons are reproduced from qantas.com for this non-commercial academic prototype. They remain the property of Qantas Airways Limited; no endorsement or affiliation is implied. All other visual assets are original.

| File | Description | Credit / source |
|---|---|---|
| `assets/qantas-logo.png` | Qantas logo (header and footer) | © Qantas Airways Limited, qantas.com. Trademark of Qantas Airways Limited. |
| `assets/sale-gardens.jpg` | Supertree Grove walkway (sale banner) | © Qantas Airways Limited, qantas.com |
| `assets/deal-ballina.jpg` | Surfers at a Byron Bay beach | © Qantas Airways Limited, qantas.com |
| `assets/deal-brisbane.jpg` | Brisbane skyline and river | © Qantas Airways Limited, qantas.com |
| `assets/deal-melbourne.jpg` | Melbourne skyline and Princes Bridge | © Qantas Airways Limited, qantas.com |
| `assets/promo-gifts.jpg` | Family opening gifts by a Christmas tree | © Qantas Airways Limited, qantas.com |
| `assets/promo-malta.jpg` | Rooftop pool overlooking Valletta | © Qantas Airways Limited, qantas.com |
| `assets/promo-economy.jpg` | Passenger in an Economy seat | © Qantas Airways Limited, qantas.com |
| `assets/promo-paris.jpg` | Paris balcony view of the Eiffel Tower | © Qantas Airways Limited, qantas.com |
| `assets/business.jpg` | Business traveller with a laptop | © Qantas Airways Limited, qantas.com |
| `assets/icon-hotels.png`, `icon-holidays.png`, `icon-insurance.png`, `icon-shopping.png`, `icon-cards.png`, `icon-wine.png` | Category icons | © Qantas Airways Limited, qantas.com |
| `assets/car.svg` | Hire car illustration | Original (created for this project) |
| `assets/favicon.svg` | Favicon | Original (created for this project) |
| Inline SVG sprite in `results.html` (medal, plane, pencil, tag) | UI icons | Original (created for this project) |
| Fonts | System font stack (Segoe UI / Helvetica Neue / Arial) | No web fonts loaded |

## Known prototype limitations (deliberate)
- Flight data is a fixed sample of 8 SYD–MEL flights; each date scales the Economy fares so the cheapest matches the date strip.
- The 2-second skeleton delay simulates a server response. Filters apply instantly because the data is already loaded.
- Home-page booking tabs (Hotels, Cars, Insurance) and Discover chips only change their selected state.
- Forms validate but send nothing. Log in, check-in, flight status and payment are out of scope, so their A2 placeholder links were removed rather than left as dead ends.
