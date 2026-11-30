/* ===== common.js: code shared by index.html and results.html =====
   Loaded BEFORE the page script (home.js / main.js). Keeping shared behaviour in
   one file means a fix (e.g. to form validation) only has to be made once.

   A3 security note: no script in this prototype uses innerHTML, outerHTML,
   insertAdjacentHTML, document.write or eval. All dynamic content is built with
   createElement + textContent (see el() below), so text typed by a user is always
   rendered as plain text and can never run as code (XSS prevention). */

/* ----- Safe DOM helpers ----- */

// el('p', { className: 'x', 'aria-label': 'y' }, ['text', childNode]) -> HTMLElement
// Strings become text nodes, never HTML.
function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === 'className') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of [].concat(children)) {
        if (child === null || child === undefined || child === false) continue;
        node.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
}

// Decorative icon from the inline SVG sprite: <svg class="icon" aria-hidden="true"><use href="#id"></use></svg>
const SVG_NS = 'http://www.w3.org/2000/svg';
function svgIcon(id) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
}

// Removes control characters and collapses whitespace in free text before it is used
function cleanText(value, maxLength) {
    return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

// Screen-reader announcement (one shared polite live region per page)
const srAnnounce = el('div', { className: 'visually-hidden', role: 'status', 'aria-live': 'polite' });
document.body.append(srAnnounce);
function announce(message) {
    srAnnounce.textContent = '';
    window.setTimeout(() => { srAnnounce.textContent = message; }, 50);
}

/* ----- Optional extras (Add Hotel / Add Car Hire) -----
   Each card is a toggle button (aria-pressed). Any combination can be chosen.
   Pages listen for the 'extraschange' event to recalculate their total. */
const EXTRA_LABELS = { hotel: 'Hotel (1 night)', car: 'Car hire (1 day)' };
const extraCards = Array.from(document.querySelectorAll('.ancillary-card[data-extra]'));
const extrasSummary = document.getElementById('extras-summary');

function selectedExtras() {
    return extraCards.filter(c => c.getAttribute('aria-pressed') === 'true')
        .map(c => ({ key: c.dataset.extra, label: EXTRA_LABELS[c.dataset.extra], price: Number(c.dataset.price) }));
}
function extrasTotal() { return selectedExtras().reduce((sum, x) => sum + x.price, 0); }

function extrasChanged() {
    const list = selectedExtras();
    if (extrasSummary) {
        extrasSummary.textContent = list.length
            ? 'Added: ' + list.map(x => x.label + ' $' + x.price).join(' and ') + '.'
            : 'No extras added. Choose Hotel, Car Hire, both or neither.';
    }
    document.dispatchEvent(new CustomEvent('extraschange'));
}

extraCards.forEach(card => {
    card.addEventListener('click', () => {
        const on = card.getAttribute('aria-pressed') !== 'true';
        card.setAttribute('aria-pressed', String(on));
        extrasChanged();
        announce(EXTRA_LABELS[card.dataset.extra] + (on ? ' added' : ' removed') + '. Extras total $' + extrasTotal() + '.');
    });
});

/* ----- Express Checkout toggle -----
   Hides the hotel/car cross-sell so the user can book faster (reduces choices),
   and removes any extras already added so the total matches what is shown.
   Uses the `hidden` attribute so assistive technology also skips the section. */
const expressToggle = document.getElementById('express-checkout');
const ancillarySection = document.getElementById('ancillary-upsell');
if (expressToggle && ancillarySection) {
    expressToggle.addEventListener('change', () => {
        ancillarySection.hidden = expressToggle.checked;
        if (expressToggle.checked) {
            const removed = selectedExtras().length;
            extraCards.forEach(c => c.setAttribute('aria-pressed', 'false'));
            extrasChanged();
            announce('Express Checkout on. Hotel and car hire offers hidden' + (removed ? ' and removed from your total.' : '.'));
        } else {
            announce('Express Checkout off. Hotel and car hire offers shown.');
        }
    });
}

/* ----- Responsive menu -----
   The button toggles the "open" class on the nav and keeps aria-expanded in sync
   so screen readers announce whether the menu is open. Escape closes it. */
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');

function closeMenu() {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
}
menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
});
mainNav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('open')) { closeMenu(); menuToggle.focus(); }
});

/* ----- Reusable client-side form validation -----
   rules: { fieldName: (value, field) => 'error message' or '' }
   Each field needs a matching <p class="error" id="{field id}-error">.
   Client-side checks improve UX only; a real server must validate again. */
function setupValidation(form, rules, onValid) {
    const ruleFields = () => Array.from(form.elements).filter(f => f.name && rules[f.name]);

    function validateField(field) {
        const value = field.type === 'checkbox' ? field.checked : field.value;
        const error = rules[field.name](value, field);
        document.getElementById(field.id + '-error').textContent = error;
        field.classList.toggle('invalid', error !== '');
        field.setAttribute('aria-invalid', String(error !== ''));
        return error === '';
    }

    // Check each field when the user leaves it (or ticks it), so errors appear in context
    ruleFields().forEach(field => {
        field.addEventListener(field.type === 'checkbox' ? 'change' : 'blur', () => validateField(field));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault(); // nothing is ever sent to a server in this prototype
        const fields = ruleFields();
        const results = fields.map(validateField);   // validate all, so every error shows at once
        const firstBad = fields[results.indexOf(false)];
        if (firstBad) {
            firstBad.focus();                        // move focus to the first problem
            announce((results.filter(r => !r).length) + ' field(s) need attention.');
            return;
        }
        onValid(form);
    });
}

// Shared rule helpers
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
const validators = {
    email: v => {
        const s = v.trim();
        if (s === '') return 'Enter your email address.';
        if (s.length > 254 || !EMAIL_RE.test(s)) return 'Enter an email address like name@example.com.';
        return '';
    }
};

/* ----- Contact form (both pages) ----- */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const successMsg = document.getElementById('form-success');
    setupValidation(contactForm, {
        name:    v => {
            const s = v.trim();
            if (s.length < 2) return 'Enter your full name.';
            if (!/^[\p{L}][\p{L} .'-]*$/u.test(s)) return 'Use letters, spaces, hyphens or apostrophes only.';
            return s.length > 60 ? 'Keep your name under 60 characters.' : '';
        },
        email:   validators.email,
        topic:   v => v === '' ? 'Choose a topic.' : '',
        message: v => {
            const s = cleanText(v, 1000);
            if (s.length < 10) return 'Write at least 10 characters so we can help.';
            return s.length > 500 ? 'Keep your message under 500 characters.' : '';
        }
    }, (form) => {
        successMsg.textContent = 'Thanks, your message has been received. (Prototype: nothing was sent or stored.)';
        form.reset();
        form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
    });
    contactForm.addEventListener('input', () => { successMsg.textContent = ''; });
}
