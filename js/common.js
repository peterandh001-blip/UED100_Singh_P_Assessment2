/* ===== common.js: code shared by index.html and results.html =====
   Loaded BEFORE the page script (home.js / main.js). Keeping shared behaviour in
   one file means a fix (e.g. to form validation) only has to be made once. */

/* ----- Express Checkout toggle -----
   Hides the hotel/car cross-sell so the user can book faster (reduces choices).
   Uses the `hidden` attribute so assistive technology also skips the section. */
const expressToggle = document.getElementById('express-checkout');
const ancillarySection = document.getElementById('ancillary-upsell');
if (expressToggle && ancillarySection) {
    expressToggle.addEventListener('change', () => {
        ancillarySection.hidden = expressToggle.checked;
    });
}

/* ----- Responsive menu -----
   The button toggles the "open" class on the nav and keeps aria-expanded in sync
   so screen readers announce whether the menu is open. */
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.getElementById('main-nav');

menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
});

// Close the menu after choosing a link (mobile)
mainNav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
    }
});

/* ----- Contact form validation -----
   Client-side validation only (the prototype sends nothing to a server).
   Each rule returns an error message, or '' when the value is valid. */
const contactForm = document.getElementById('contact-form');
const successMsg = document.getElementById('form-success');

const rules = {
    name:    v => v.trim().length < 2 ? 'Enter your full name.' : '',
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.',
    topic:   v => v === '' ? 'Choose a topic.' : '',
    message: v => v.trim().length < 10 ? 'Write at least 10 characters so we can help.' : ''
};

// Validate one field: shows or clears its error and marks it for assistive tech
function validateField(field) {
    const error = rules[field.name](field.value);
    document.getElementById(field.id + '-error').textContent = error;
    field.classList.toggle('invalid', error !== '');
    field.setAttribute('aria-invalid', String(error !== ''));
    return error === '';
}

// Re-check each field when the user leaves it, so errors appear in context
contactForm.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
});

contactForm.addEventListener('submit', (e) => {
    e.preventDefault(); // stop the page reloading
    successMsg.textContent = '';
    const fields = Array.from(contactForm.querySelectorAll('input, select, textarea'));
    const results = fields.map(validateField);     // validate all, so every error shows at once
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }    // move focus to the first problem
    successMsg.textContent = 'Thanks, your message has been received.';
    contactForm.reset();
});

/* ----- Placeholder links -----
   Links marked class="proto-link" lead to pages outside this prototype's scope.
   Instead of a dead "#" jump, they show a short message in a polite live region. */
const protoNotice = document.createElement('div');
protoNotice.className = 'proto-notice';
protoNotice.setAttribute('role', 'status');
document.body.appendChild(protoNotice);
let protoTimer;

document.addEventListener('click', (e) => {
    const link = e.target.closest('.proto-link');
    if (!link) return;
    e.preventDefault();
    protoNotice.textContent = '"' + link.textContent.trim() + '" is not part of this prototype.';
    protoNotice.classList.add('show');
    clearTimeout(protoTimer);
    protoTimer = setTimeout(() => protoNotice.classList.remove('show'), 3000);
});
