/* ===== main.js: results.html only (needs common.js loaded first) ===== */

// ===== Sample flight data (stands in for a server response) =====
// ecoBase is the Friday Economy fare; other days are scaled so each day's cheapest
// fare matches the price shown on the date strip.
const LOAD_DELAY = 2000; // ms; simulates a server response so the skeleton loaders can be seen
const BASE_DAY_PRICE = 289;
const REWARD = { points: 8000, tax: 33 };
const flights = [
    { dep: '06:00', arr: '07:35', code: 'QF401',  airline: 'Qantas',     stops: 0, via: '',             mins: 95,  ecoBase: 405, ecoLeft: 1, biz: 1405, bizLeft: 2, reward: true },
    { dep: '07:20', arr: '08:55', code: 'JQ502',  airline: 'Jetstar',    stops: 0, via: '',             mins: 95,  ecoBase: 289, ecoLeft: 9, biz: null, bizLeft: 0, reward: false },
    { dep: '08:35', arr: '10:10', code: 'QF415',  airline: 'Qantas',     stops: 0, via: '',             mins: 95,  ecoBase: 495, ecoLeft: 4, biz: 1405, bizLeft: 3, reward: true },
    { dep: '10:05', arr: '13:20', code: 'QF1561', airline: 'QantasLink', stops: 1, via: 'Canberra (CBR)', mins: 195, ecoBase: 299, ecoLeft: 5, biz: null, bizLeft: 0, reward: true },
    { dep: '14:15', arr: '15:50', code: 'QF431',  airline: 'Qantas',     stops: 0, via: '',             mins: 95,  ecoBase: 329, ecoLeft: 2, biz: 1405, bizLeft: 5, reward: false },
    { dep: '16:30', arr: '18:05', code: 'JQ518',  airline: 'Jetstar',    stops: 0, via: '',             mins: 95,  ecoBase: 309, ecoLeft: 7, biz: null, bizLeft: 0, reward: false },
    { dep: '17:00', arr: '18:35', code: 'QF445',  airline: 'Qantas',     stops: 0, via: '',             mins: 95,  ecoBase: 389, ecoLeft: 6, biz: 1405, bizLeft: 2, reward: true },
    { dep: '19:45', arr: '21:20', code: 'QF471',  airline: 'Qantas',     stops: 0, via: '',             mins: 95,  ecoBase: 349, ecoLeft: 3, biz: 1205, bizLeft: 4, reward: true }
];
const ALL_AIRLINES = ['Qantas', 'QantasLink', 'Jetstar'];

const resultsEl = document.getElementById('flight-results');
const statusEl = document.getElementById('results-status');
const sortSelect = document.getElementById('sort');
const cabinSelect = document.getElementById('cabin');
const dayStrip = document.getElementById('day-strip');
const filterPanels = document.getElementById('filter-panels');

const fmt = (n) => '$' + n.toLocaleString('en-AU');
const fmtDuration = (m) => Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
const period = (time) => { const h = Number(time.slice(0, 2)); return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'; };

// ===== State =====
const params = new URLSearchParams(window.location.search);
const state = {
    show: params.get('show') === 'rewards' ? 'rewards' : 'all',
    cabin: 'all', price: 'any', times: [], stops: 'any', duration: 'any', airlines: [...ALL_AIRLINES]
};
let selected = null; // { code, cabin, price, dep, arr }
let loading = false;

function activeDay() { return dayStrip.querySelector('.day.active'); }
function dayFactor() { return Number(activeDay().dataset.price) / BASE_DAY_PRICE; }

// Updates the sticky header total and the bottom cart bar together: flight fare + extras
function updateTotal() {
    const flight = selected ? selected.price : 0;
    const extras = extrasTotal();
    const total = flight + extras;
    document.getElementById('summary-total').textContent = 'Total: ' + fmt(total);
    document.getElementById('cart-total').textContent = fmt(total);
    document.getElementById('cart-detail').textContent = extras ? 'Flight ' + fmt(flight) + ' + extras ' + fmt(extras) : '';
    return total;
}
document.addEventListener('extraschange', () => { updateTotal(); updatePassengerFare(); });

// ===== Filtering + sorting =====
function visibleFlights() {
    const factor = dayFactor();
    const list = flights.map(f => ({ ...f, eco: Math.round(f.ecoBase * factor) })).filter(f => {
        if (state.show === 'rewards' && !f.reward) return false;
        if (state.cabin === 'business' && f.biz === null) return false;
        const fare = state.cabin === 'business' ? f.biz : f.eco;
        if (state.price !== 'any' && fare > Number(state.price)) return false;
        if (state.times.length && !state.times.includes(period(f.dep))) return false;
        if (state.stops === 'nonstop' && f.stops > 0) return false;
        if (state.duration !== 'any' && f.mins > Number(state.duration)) return false;
        return state.airlines.includes(f.airline);
    });
    const fareOf = (f) => state.cabin === 'business' ? f.biz : f.eco;
    if (sortSelect.value === 'price') list.sort((a, b) => fareOf(a) - fareOf(b));
    if (sortSelect.value === 'time') list.sort((a, b) => a.dep.localeCompare(b.dep));
    if (sortSelect.value === 'duration') list.sort((a, b) => a.mins - b.mins || a.dep.localeCompare(b.dep));
    return list;
}

// ===== Rendering (createElement/textContent only) =====
// The price is shown as plain text; a separate, clearly labelled button books it
// (A3 user testing: participants did not expect tapping a price to select a fare).
function fareButton(f, cabin, price) {
    const isSelected = Boolean(selected && selected.code === f.code && selected.cabin === cabin);
    return el('button', {
        type: 'button', className: 'fare' + (isSelected ? ' selected' : ''), 'aria-pressed': String(isSelected),
        'aria-label': 'Select ' + cabin + ' fare on ' + f.code + ', departs ' + f.dep + ', arrives ' + f.arr + ', ' + fmt(price),
        dataset: { code: f.code, cabin, price: String(price), dep: f.dep, arr: f.arr }
    }, [isSelected ? 'Selected \u2713' : 'Select']);
}
const farePrice = (price, from) => el('p', { className: 'fare-price' }, [from ? el('span', { className: 'from', text: 'From ' }) : null, el('strong', { text: fmt(price) })]);

function flightRow(f) {
    const stopsText = f.stops ? '1 stop via ' + f.via : 'Non-stop';
    const rewardLine = f.reward
        ? el('p', { className: 'reward-line' + (state.show === 'rewards' ? ' highlight' : '') }, [
            'or ', svgIcon('i-medal'), ' Classic Reward ' + REWARD.points.toLocaleString('en-AU') + ' pts + ' + fmt(REWARD.tax)])
        : null;

    return el('article', { className: 'flight-row', 'aria-label': f.code + ' departing ' + f.dep }, [
        el('div', { className: 'fr-left' }, [
            el('div', { className: 'fr-places' }, [el('span', { text: 'Sydney (Kingsford Smith)' }), el('span', { text: 'Melbourne (Tullamarine)' })]),
            el('div', { className: 'fr-times' }, [el('strong', { text: f.dep }), el('span', { className: 'fr-line', 'aria-hidden': 'true' }), el('strong', { text: f.arr })]),
            el('div', { className: 'fr-meta' }, [
                el('span', { className: 'code', text: f.code }),
                el('span', { text: f.airline + ' · ' + fmtDuration(f.mins) + ' · ' + stopsText })
            ])
        ]),
        el('div', { className: 'fr-fare fr-eco' }, [
            el('span', { className: 'cab', text: 'Economy cabin' }),
            farePrice(f.eco, true),
            fareButton(f, 'Economy', f.eco),
            rewardLine,
            el('span', { className: 'left', text: f.ecoLeft + ' left at this price.' })
        ]),
        el('div', { className: 'fr-fare fr-biz' }, f.biz === null
            ? [el('span', { className: 'cab', text: 'Business cabin' }), el('span', { className: 'na', text: 'Not available on this flight' })]
            : [el('span', { className: 'cab', text: 'Business cabin' }), farePrice(f.biz, false), fareButton(f, 'Business', f.biz), el('span', { className: 'left', text: f.bizLeft + ' left at this price.' })])
    ]);
}

function renderFlights() {
    const list = visibleFlights();
    resultsEl.dataset.cabin = state.cabin;

    if (list.length === 0) {
        const clearBtn = el('button', { type: 'button', className: 'btn-red' }, ['Clear all filters']);
        clearBtn.addEventListener('click', clearAll);
        resultsEl.replaceChildren(el('div', { className: 'empty-state' }, [
            el('p', {}, [el('strong', { text: 'No flights match your filters.' })]),
            el('p', { text: 'Try a different date, or remove a filter.' }),
            clearBtn
        ]));
    } else {
        resultsEl.replaceChildren(
            el('div', { className: 'cabin-head', 'aria-hidden': 'true' }, [el('span'), el('span', { className: 'ch-eco', text: 'Economy Cabin' }), el('span', { className: 'ch-biz', text: 'Business Cabin' })]),
            ...list.map(flightRow)
        );
    }
    resultsEl.setAttribute('aria-busy', 'false');
    loading = false;

    const day = activeDay().dataset.label;
    statusEl.textContent = 'Showing ' + list.length + ' of ' + flights.length + ' flights for ' + day +
        (state.show === 'rewards' ? ' with Classic Reward seats' : '') + '.';

    // If filters hid the fare the user had chosen, remove it from the total and say so
    const cabinHidden = selected && state.cabin !== 'all' && selected.cabin.toLowerCase() !== state.cabin;
    if (selected && (cabinHidden || !resultsEl.querySelector('.fare.selected'))) {
        selected = null;
        updateTotal();
        updatePassengerFare();
        announce('Your selected fare is hidden by the current filters, so it was removed from your total.');
    }
}

// Simulated network fetch: skeleton loaders show for LOAD_DELAY ms, then the rows replace them
let loadTimer;
function loadFlights() {
    loading = true;
    resultsEl.setAttribute('aria-busy', 'true');
    resultsEl.replaceChildren(...[1, 2, 3].map(() => el('div', { className: 'skeleton-card', 'aria-hidden': 'true' })));
    statusEl.textContent = 'Loading flights…';
    clearTimeout(loadTimer);
    loadTimer = window.setTimeout(renderFlights, LOAD_DELAY);
}
// Filters apply instantly (the data is already loaded); during a load they wait for it
function refresh() { if (!loading) renderFlights(); }

// ===== Fare selection =====
resultsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.fare');
    if (!btn) return;
    const d = btn.dataset;
    selected = { code: d.code, cabin: d.cabin, price: Number(d.price), dep: d.dep, arr: d.arr };
    resultsEl.querySelectorAll('.fare').forEach(b => {
        const on = b === btn;
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', String(on));
        b.textContent = on ? 'Selected \u2713' : 'Select';
    });
    const total = updateTotal();
    updatePassengerFare();
    announce(d.cabin + ' fare on ' + d.code + ' selected. Total ' + fmt(total) + '.');
});

// ===== Date strip: updates header date, clears the cart and reloads results =====
dayStrip.addEventListener('click', (e) => {
    const day = e.target.closest('.day');
    if (!day) return;
    dayStrip.querySelectorAll('.day').forEach(d => { d.classList.remove('active'); d.setAttribute('aria-pressed', 'false'); });
    day.classList.add('active');
    day.setAttribute('aria-pressed', 'true');
    document.getElementById('summary-date').textContent = day.dataset.label;
    selected = null;
    updateTotal();
    updatePassengerFare();
    loadFlights();
});
document.getElementById('day-prev').addEventListener('click', () => dayStrip.scrollBy({ left: -300, behavior: 'smooth' }));
document.getElementById('day-next').addEventListener('click', () => dayStrip.scrollBy({ left: 300, behavior: 'smooth' }));

// ===== Sort + cabin =====
sortSelect.addEventListener('change', loadFlights);
cabinSelect.addEventListener('change', () => { state.cabin = cabinSelect.value; refresh(); });

// ===== Filter pills (Price, Time, Stops, Duration, Airline) =====
// Each pill is a disclosure button that opens its own panel of real filter controls.
const pills = Array.from(document.querySelectorAll('#filter-pills .pill'));

function closePanels() {
    pills.forEach(p => p.setAttribute('aria-expanded', 'false'));
    filterPanels.querySelectorAll('.filter-panel').forEach(p => { p.hidden = true; });
}
pills.forEach(pill => {
    pill.addEventListener('click', () => {
        const wasOpen = pill.getAttribute('aria-expanded') === 'true';
        closePanels();
        if (wasOpen) return;
        pill.setAttribute('aria-expanded', 'true');
        const panel = document.getElementById(pill.getAttribute('aria-controls'));
        panel.hidden = false;
        panel.querySelector('input').focus();
    });
});
filterPanels.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = pills.find(p => p.getAttribute('aria-expanded') === 'true');
    closePanels();
    if (open) open.focus();
});
filterPanels.addEventListener('click', (e) => {
    if (!e.target.closest('.panel-done')) return;
    const open = pills.find(p => p.getAttribute('aria-expanded') === 'true');
    closePanels();
    if (open) open.focus();
});

const checkedValues = (name) => Array.from(filterPanels.querySelectorAll('input[name="' + name + '"]:checked')).map(i => i.value);

// Pill labels show the active value, so the current filters are visible at a glance
function updatePills() {
    const labels = {
        price: state.price === 'any' ? '' : 'up to ' + fmt(Number(state.price)),
        time: state.times.length ? String(state.times.length) : '',
        stops: state.stops === 'nonstop' ? 'non-stop' : '',
        duration: state.duration === 'any' ? '' : 'under ' + Number(state.duration) / 60 + 'h',
        airline: state.airlines.length === ALL_AIRLINES.length ? '' : String(state.airlines.length)
    };
    pills.forEach(pill => {
        const value = labels[pill.dataset.filter];
        pill.querySelector('.pill-value').textContent = value ? ': ' + value : '';
        pill.classList.toggle('is-set', value !== '');
    });
}

filterPanels.addEventListener('change', () => {
    state.price = checkedValues('price')[0] || 'any';
    state.times = checkedValues('time');
    state.stops = checkedValues('stops')[0] || 'any';
    state.duration = checkedValues('duration')[0] || 'any';
    state.airlines = checkedValues('airline');
    updatePills();
    refresh();
});

// ===== Show: All Flights / Rewards =====
const showToggle = document.getElementById('show-toggle');
function setShow(value) {
    state.show = value;
    showToggle.querySelectorAll('button').forEach(b => {
        const on = b.dataset.show === value;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
    });
}
showToggle.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    setShow(b.dataset.show);
    refresh();
});

// ===== Clear All =====
function clearAll() {
    cabinSelect.value = 'all';
    sortSelect.value = 'rec';
    filterPanels.querySelectorAll('input[type="radio"][value="any"], input[name="airline"]').forEach(i => { i.checked = true; });
    filterPanels.querySelectorAll('input[name="time"]').forEach(i => { i.checked = false; });
    Object.assign(state, { cabin: 'all', price: 'any', times: [], stops: 'any', duration: 'any', airlines: [...ALL_AIRLINES] });
    setShow('all');
    closePanels();
    updatePills();
    loadFlights();
    announce('All filters cleared.');
}
document.getElementById('clear-all').addEventListener('click', clearAll);

// ===== "About our prices" tab =====
const aboutTab = document.getElementById('about-tab');
aboutTab.addEventListener('click', () => {
    const panel = document.getElementById('about-panel');
    panel.hidden = !panel.hidden;
    aboutTab.setAttribute('aria-expanded', String(!panel.hidden));
});

// ===== Passenger details step =====
const paxForm = document.getElementById('passenger-form');
const paxFare = document.getElementById('pax-fare');
const paxFareError = document.getElementById('pax-fare-error');
const confirmation = document.getElementById('confirmation');

function updatePassengerFare() {
    if (selected) {
        const extras = selectedExtras();
        paxFare.textContent = 'Selected: ' + selected.cabin + ', ' + selected.code + ', ' + activeDay().dataset.label +
            ', ' + selected.dep + ' to ' + selected.arr + ', ' + fmt(selected.price) +
            (extras.length ? '. Extras: ' + extras.map(x => x.label).join(', ') + '. Total ' + fmt(selected.price + extrasTotal()) : '') + '.';
        paxFareError.textContent = '';
    } else {
        paxFare.textContent = 'No fare selected yet. Choose a fare above first.';
    }
}

const NAME_RE = /^[\p{L}][\p{L} .'-]*$/u;
const nameRule = (label) => (v) => {
    const s = v.trim();
    if (s === '') return 'Enter the passenger’s ' + label + ' as shown on their ID.';
    if (s.length > 40) return 'Keep the ' + label + ' under 40 characters.';
    return NAME_RE.test(s) ? '' : 'Use letters, spaces, hyphens or apostrophes only.';
};

// Date of birth: the single passenger is an adult, so they must be 18+ on the travel date
const dobInput = document.getElementById('pax-dob');
dobInput.max = new Date().toISOString().slice(0, 10);
function dobRule(v) {
    if (v === '') return 'Enter the passenger’s date of birth.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Enter a valid date.';
    const dob = new Date(v + 'T00:00:00');
    const today = new Date();
    if (Number.isNaN(dob.getTime()) || dob > today) return 'Date of birth can’t be in the future.';
    if (dob.getFullYear() < today.getFullYear() - 120) return 'Check the year of birth.';
    const travel = new Date(2026, 10, 20);
    const adultFrom = new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate());
    return adultFrom > travel ? 'This booking is for 1 adult, so the passenger must be 18 or over on the travel date.' : '';
}

setupValidation(paxForm, {
    title: v => v === '' ? 'Choose a title.' : '',
    givenName: nameRule('given name'),
    familyName: nameRule('family name'),
    dob: dobRule,
    email: validators.email,
    mobile: v => {
        const digits = v.replace(/[\s()-]/g, '');
        if (digits === '') return 'Enter a mobile number.';
        return /^(\+?61|0)4\d{8}$/.test(digits) ? '' : 'Enter an Australian mobile number, e.g. 0412 345 678.';
    },
    ffNumber: v => (v.trim() === '' || /^\d{7,10}$/.test(v.trim())) ? '' : 'Frequent Flyer numbers are 7 to 10 digits (or leave blank).',
    requests: v => v.length > 200 ? 'Keep special requests under 200 characters.' : '',
    consent: checked => checked ? '' : 'Confirm the details match the passenger’s ID.'
}, (form) => {
    if (!selected) {
        paxFareError.textContent = 'Choose a fare in the results above before continuing.';
        announce('Choose a fare before continuing.');
        const firstFare = resultsEl.querySelector('.fare');
        (firstFare || document.getElementById('results-heading')).focus();
        return;
    }
    showConfirmation(new FormData(form));
    form.reset();                       // clear personal data from the form once it has been used
    form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
    document.getElementById('requests-count').textContent = '0 / 200';
});

// Character counter for special requests
const requestsField = document.getElementById('pax-requests');
requestsField.addEventListener('input', () => {
    document.getElementById('requests-count').textContent = requestsField.value.length + ' / 200';
});

// Masking keeps contact details out of view on the confirmation screen (data minimisation)
function maskEmail(email) {
    const [user, domain] = email.split('@');
    return user.slice(0, 1) + '•••@' + domain;
}
const maskEnd = (value, keep) => '•'.repeat(Math.max(value.length - keep, 3)) + value.slice(-keep);

function bookingReference() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    return Array.from(bytes, b => chars[b % chars.length]).join('');
}

function showConfirmation(data) {
    const get = (k) => cleanText(String(data.get(k) || ''), 200);
    const rows = [
        ['Flight', selected.code + ', ' + activeDay().dataset.label + ', ' + selected.dep + ' to ' + selected.arr],
        ['Fare', selected.cabin + ', ' + fmt(selected.price) + ' AUD'],
        ['Extras', selectedExtras().map(x => x.label + ' ' + fmt(x.price)).join(', ') || 'None'],
        ['Total', fmt(selected.price + extrasTotal()) + ' AUD'],
        ['Passenger', get('title') + ' ' + get('givenName') + ' ' + get('familyName')],
        ['Email', maskEmail(get('email'))],
        ['Mobile', maskEnd(get('mobile').replace(/\s/g, ''), 3)],
        ['Frequent Flyer', get('ffNumber') ? maskEnd(get('ffNumber'), 3) : 'Not provided'],
        ['Special requests', get('requests') || 'None']   // shown as plain text: any HTML or script typed here is displayed, never run
    ];
    const heading = el('h2', { id: 'confirmation-heading', tabindex: '-1', text: 'Booking request received' });
    confirmation.replaceChildren(
        heading,
        el('p', {}, ['Reference ', el('strong', { text: bookingReference() }), '. This is a prototype: no booking was made and nothing was sent or stored.']),
        el('dl', { className: 'confirm-list' }, rows.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })]))
    );
    confirmation.hidden = false;
    heading.focus();
}

// ===== Initial load =====
setShow(state.show);
updatePills();
updatePassengerFare();
loadFlights();
