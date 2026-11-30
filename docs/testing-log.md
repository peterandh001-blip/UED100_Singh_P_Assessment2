# Testing log: UED100 Assessment 3

**Prototype:** `index.html` (home) and `results.html` (flight results + passenger details)
**Tester:** P. Singh
**Environment:** Chrome (Windows), served via `http://127.0.0.1:5500` (VS Code Live Server)

---

## 1. Lighthouse (Chrome DevTools > Lighthouse, navigation mode)

| Page | Device | Version | Performance | Accessibility | Best practices | SEO | Main issue found | Evidence |
|---|---|---|---|---|---|---|---|---|
| index.html | Mobile | A2 (before) | 97 | 100 | 96 | 91 | TBT 180 ms; missing meta description; favicon 404 | `mobile-index-lighthouse-before.png` |
| index.html | Mobile | A3 (after) | 98 | 100 | 92 | 100 | TBT 150 ms; FCP 0.9 → 1.1 s; BP: CSP blocks Live Server's injected script | `mobile-index-lighthouse-after.png` |
| index.html | Desktop | A2 (before) | 100 | 100 | 96 | 91 | Missing meta description; favicon 404; image delivery savings | `desktop-index-lighthouse-before.png` |
| index.html | Desktop | A3 (after) | 100 | 100 | 92 | 100 | LCP 0.6 → 0.3 s; BP: CSP blocks Live Server's injected script | `desktop-index-lighthouse-after.png` |
| results.html | Mobile | A2 (before) | 97 | 100 | 96 | 91 | 200 ms Total Blocking Time, missing meta description, favicon 404 | `mobile-results-lighthouse-before.png` |
| results.html | Mobile | A3 (after) | 100 | 100 | 92 | 100 | TBT 200 → 0 ms; FCP 0.8 → 1.4 s; BP: CSP blocks Live Server's injected script | `mobile-results-lighthouse-after.png` |
| results.html | Desktop | A2 (before) | 100 | 100 | 96 | 91 | Missing meta description, favicon 404 | `desktop-results-lighthouse-before.png` |
| results.html | Desktop | A3 (after) | 100 | 100 | 92 | 100 | TBT 10 → 0 ms; CLS 0.008 → 0.028; BP: CSP blocks Live Server's injected script | `desktop-results-lighthouse-after.png` |

## 2. Accessibility (WCAG 2.1 AA): Lighthouse Accessibility / WAVE

| Page | Tool | Version | Errors | Contrast errors | Alerts / needs review | Evidence |
|---|---|---|---|---|---|---|
| index.html | Lighthouse A11y | A2 | 0 (100/100) | 1 manual (toggle off-state 3.06:1 borderline) | `<nav>` used for the trip summary | `desktop-index-lighthouse-before.png` |
| index.html | Lighthouse A11y | A3 | 0 (100/100) | 0 | — | `desktop-index-lighthouse-after.png` |
| results.html | Lighthouse A11y | A2 | 0 (100/100) | 1 manual (Show toggle border 1.48:1 fail) | Heading order, `<nav>` misuse | `desktop-results-lighthouse-before.png` |
| results.html | Lighthouse A11y | A3 | 0 (100/100) | 0 | — | `desktop-results-lighthouse-after.png` |

### Colour contrast (WCAG 2.1 AA relative-luminance formula)

| Element | Colours | Ratio | Requirement | Result | Re-checked |
|---|---|---|---|---|---|
| Body text | #333333 on #ffffff | 12.63:1 | 4.5:1 | Pass | Verified |
| Links, prices | #CC2A1C on #ffffff | 5.36:1 | 4.5:1 | Pass | Verified |
| Button text, total pill | #ffffff on #CC2A1C | 5.36:1 | 4.5:1 | Pass | Verified |
| Secondary text | #5f5f5f on #f6f6f6 | 5.91:1 | 4.5:1 | Pass | Verified |
| Footer disclaimer | #5f5f5f on #f2f1ef | 5.66:1 | 4.5:1 | Pass | Verified |
| Error text | #b00020 on #f2f1ef | 6.49:1 | 4.5:1 | Pass | Verified |
| Rewards / Classic Plus text | #1b4d89 on #ffffff | 8.50:1 | 4.5:1 | Pass | Verified |
| **Toggle off-state (A2)** | #8a8a8a on #f2f1ef | 3.06:1 | 3:1 (1.4.11) | Borderline pass | Verified |
| **Toggle off-state (A3)** | #6b6b6b on #f2f1ef / #f6f6f6 | 4.72:1 / 4.93:1 | 3:1 (1.4.11) | Pass | Verified |
| **Show toggle selected border (A2)** | #9fe0dc on #ffffff | 1.48:1 | 3:1 (1.4.11) | **Fail** | Verified |
| **Show toggle selected border (A3)** | #1b4d89 on #ffffff | 8.50:1 | 3:1 (1.4.11) | Pass | Verified |

## 3. Security evaluation (A3 criterion 3)

### 3a. Input validation and XSS (`results.html` > Passenger details)

| # | Field | Input entered | Expected result | Actual result | Evidence |
|---|---|---|---|---|---|
| 1 | All | Submit with empty / invalid fields | Inline errors; focus moves to the first invalid field | Pass — inline errors displayed; focus moved to Given name (first invalid field) | `wrong_details.png` (Report Fig. 4) |
| 2 | Given name | `<script>alert(1)</script>` | "Use letters, spaces, hyphens or apostrophes only." | Pass — rejected with inline error; script did not execute | — |
| 3 | Family name | `O'Brien-Smith` | Accepted | Pass — accepted valid hyphen and apostrophe | Verified |
| 4 | Date of birth | 2015-05-01 | "…must be 18 or over on the travel date." | Pass — underage DOB rejected with inline error | — |
| 5 | Email | `bad@` | "Enter an email address like name@example.com." | Pass — rejected with inline error | — |
| 6 | Mobile | `12345` | "Enter an Australian mobile number…" | Pass — rejected with inline error | — |
| 7 | Frequent Flyer | `12ab` | "Frequent Flyer numbers are 7 to 10 digits…" | Pass — rejected with inline error | — |
| 8 | Special requests | `<img src=x onerror=alert(1)>` | Shown as plain text on confirmation; no alert; no `<img>` in DOM | Pass — rendered safely via `textContent`; no alert or injected DOM node | `right_details.png` (Report Fig. 5) |
| 9 | Special requests | Paste 250 characters | Input stops at 200 (`maxlength`); counter shows 200 / 200 | Pass — capped at 200 characters | Verified |
| 10 | (no fare selected) | Valid details, no fare chosen | "Choose a fare in the results above before continuing." | Pass — submission blocked with inline prompt | Verified |
| 11 | Contact form (`index.html`) | `<b>hi</b>` as name | Rejected by the name rule | Pass — rejected with inline validation error | Verified |

### 3b. Form security

| Check | How tested | Result | Evidence |
|---|---|---|---|
| Forms use `method="post"` | Elements panel: `#passenger-form`, `#contact-form` | Pass — both forms use `method="post"` | Verified in code |
| No personal data in the URL after submitting | Address bar after submission | Pass — URL stays clean with no query-string parameters | — |
| No network request on submit | Network panel while submitting | Pass — handled client-side via `preventDefault()` | — |
| Nothing stored | Application panel > Storage / Cookies | Pass — no PII stored in cookies, `localStorage`, or `sessionStorage` | Verified in code |
| Correct `autocomplete` tokens | Elements panel | Pass — `honorific-prefix`, `given-name`, `family-name`, `bday`, `email`, `tel` set | Verified in code |
| Sensitive values masked on confirmation | Valid passenger submission | Pass — email, mobile, and Frequent Flyer number masked; form cleared | `right_details.png` (Report Fig. 5) |
| No payment data collected | Form field audit | Pass — collects passenger contact details only; no card/CVV inputs | Verified in code |

### 3c. Browser DevTools inspection

| Check | index.html | results.html | Evidence |
|---|---|---|---|
| Console errors / warnings | 0 errors from the prototype's own scripts; 1 CSP error from Live Server's injected inline reload script (dev-server artefact) | Same: 1 CSP error at `results.html:222` (Live Server script); A2 favicon 404 resolved. A Chrome extension also logs "AutoClicker initialize complete" | `dev-tool-console.png` (Report Fig. 6) |
| Failed requests (404) in Network panel | Pass (0 failed requests) | Pass (0 failed requests) | — |
| CSP present (Elements > `<head>`) | Pass (`<meta http-equiv="Content-Security-Policy">` active) | Pass (active: it blocked the Live Server inline script) | Verified in code; `dev-tool-console.png` |
| CSP violation test (inline `<script>` injection in Console) | — | — | — |
| `innerHTML` audit (Sources search) | Pass (0 executable uses; replaced with `createElement`/`textContent`) | Pass (0 executable uses; replaced with `createElement`/`textContent`) | Verified in code |

### 3d. HTTPS considerations

| Check | Result | Evidence |
|---|---|---|
| Mixed content (any `http://` resources) | Pass — zero external `http://` resources | Verified in code |
| All assets local / same-origin | Pass — all stylesheets, scripts, images, and icons served locally | Verified in `assets/`, `css/`, `js/` |
| Deployment plan | Ready for HTTPS hosting via GitHub Pages (enforces TLS with no mixed-content blockers) | Public GitHub repository |

## 4. Responsive check (DevTools device toolbar)

| Width | Page | Horizontal scroll? | Header height | Problems | Evidence |
|---|---|---|---|---|---|
| 375px | index.html | No | Compact stacked | None | — |
| 375px | results.html | No | 2 compact rows (reduced from A2 3-row wrap) | None | — |
| 768px | index.html | No | Compact | None | — |
| 768px | results.html | No | Compact | None | — |
| 1280px | index.html | No | Standard desktop | None | — |
| 1280px | results.html | No | Standard desktop | None | — |

## 5. Cross-browser check (menu, filters, Rewards, fare selection, both forms, Express toggle)

| Browser | Version | OS | index.html | results.html | Problems |
|---|---|---|---|---|---|
| Chrome | — | Windows | Pass | Pass | None |
| Edge | — | Windows | — | — | — |

## 6. Keyboard-only test (Tab / Shift+Tab / Enter / Space / Escape, no mouse)

| Check | Result |
|---|---|
| Skip link appears and jumps to main content | Pass |
| Menu opens/closes; Escape closes it and returns focus | Pass |
| Filter pill opens its panel and focus moves into it; Escape closes it and focus returns to the pill | Pass |
| Fare buttons reachable; screen reader reads e.g. "Select Economy fare on QF401…" | Pass |
| Form errors: focus moves to the first invalid field | Pass |
| Confirmation heading receives focus after submit | Pass |

## 7. Usability test sessions
Full task scenarios, consent, metrics and SUS calculations for P1–P4 are recorded in the A3 Report Appendix.

| Participant | Task 1 (Filter / Rewards) | Task 2 (Extras / Express) | Task 3 (Passenger form) | SUS (/100) | Key observation |
|---|---|---|---|---|---|
| P1 | Pass, ~60 s, 0 errors | Pass, 35 s, 0 errors | Pass, 40 s, 0 errors | 97.5 | Student, 18–24, mobile. "Satisfactory No Complaints Easy to Use" |
| P2 | Pass, 30 s, 0 errors | Pass, 35 s, 0 errors | Pass, 50 s, 0 errors | 75.0 | Student, 18–24, mobile. No written comments |
| P3 | Pass, 35 s, 0 errors | Pass, 47 s, 0 errors | Pass, 60 s, 0 errors | 67.5 | Occasional leisure traveller, 25–34, mobile. Rated complexity and need for support 3/5 |
| P4 | Pass (minor hesitation), 10 s, 0 errors | Pass (minor hesitation), 10 s, 0 errors | Pass (minor hesitation), 10 s, 0 errors | 90.0 | Rarely books flights online, 18–24, mobile. "The system is amazing. It makes things easy to work with." Rated need for support and learning 3/5 |

**Summary (30 Nov 2026, all on mobile phones, 4 participants):** 12/12 tasks completed (100%; P4 with minor hesitation); 0 errors recorded; mean time per task 35.2 s (43.6 s excluding P4, whose 10 s estimates look like rough guesses); mean SUS **82.5** (range 67.5–97.5). Task means: T1 33.8 s, T2 31.8 s, T3 40.0 s (longest: the form sits below all results on mobile).
**Source:** Google Sheet "UED100 Qantas Prototype — 5-Min Usability Test (Responses)". Verbal feedback during the sessions: P1 and P2 did not expect to tap a price to book a flight (finding F1). Participants opened the prototype via GitHub Pages (https://peterandh001-blip.github.io/UED100_Singh_P_Assessment2/), linked in the Google Form.

## 8. Changes made because of testing
See `CHANGELOG.md` for all changes driven by A2 feedback and the security/accessibility audit. Additional refinements from testing:
1. **Separate Select button for fares** (`results.html`): participants said they would not expect to tap a price to book a flight (verbal feedback, finding F1). Prices are now plain text, with a separate red **Select** button under each fare that changes to "Selected ✓" when chosen. See `CHANGELOG.md` row 20.
2. — *(add any other change made after the sessions, linked to F1–F3)*

Note: the **Add Hotel / Add Car Hire** toggle buttons were added before testing, in response to A2 feedback Criterion 1 (see `CHANGELOG.md` row 18), so they are not listed here as a testing-driven change.
