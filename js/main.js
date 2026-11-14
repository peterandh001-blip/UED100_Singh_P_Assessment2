// ===== Sample flight data (stands in for a server response) =====
const LOAD_DELAY = 2000; // ms; simulates a server response so the skeleton loaders can be seen
const flights = [
    { dep: '06:00', arr: '07:35', code: 'QF401', dur: '1h 35m', eco: 405, ecoLeft: 1, biz: 1405, bizLeft: 2 },
    { dep: '08:35', arr: '10:10', code: 'QF415', dur: '1h 35m', eco: 495, ecoLeft: 4, biz: 1405, bizLeft: 3 },
    { dep: '14:15', arr: '15:50', code: 'QF431', dur: '1h 35m', eco: 289, ecoLeft: 2, biz: 1405, bizLeft: 5 },
    { dep: '17:00', arr: '18:35', code: 'QF445', dur: '1h 35m', eco: 332, ecoLeft: 6, biz: 1405, bizLeft: 2 }
];
const resultsEl = document.getElementById('flight-results');
const sortSelect = document.getElementById('sort');
const fmt = (n) => '$' + n.toLocaleString('en-AU');

// Updates the sticky header total and the bottom cart bar together
function setTotal(n) {
    document.getElementById('summary-total').textContent = 'Total: ' + fmt(n);
    document.getElementById('cart-total').textContent = fmt(n);
}

// Builds the markup for one flight row (left: times, middle: Economy fare, right: Business fare)
function flightRow(f) {
    return `
    <article class="flight-row">
        <div class="fr-left">
            <div class="fr-places"><span>Sydney (Kingsford Smith)</span><span>Melbourne (Tullamarine)</span></div>
            <div class="fr-times"><strong>${f.dep}</strong><span class="fr-line" aria-hidden="true"></span><strong>${f.arr}</strong></div>
            <div class="fr-meta"><span class="code">${f.code}</span><span>${f.dur}</span></div>
        </div>
        <div class="fr-fare fr-eco"><span class="cab">Economy cabin</span>
            <p>From <button type="button" class="fare" data-price="${f.eco}">${fmt(f.eco)}</button> or <svg class="icon" aria-hidden="true"><use href="#i-medal"/></svg> Classic Plus</p>
            <span class="left">${f.ecoLeft} left at this price.</span></div>
        <div class="fr-fare fr-biz"><span class="cab">Business cabin</span>
            <button type="button" class="fare" data-price="${f.biz}">${fmt(f.biz)}</button>
            <span class="left">${f.bizLeft} left at this price.</span></div>
    </article>`;
}

function renderFlights() {
    const list = [...flights];
    if (sortSelect.value === 'price') list.sort((a, b) => a.eco - b.eco);
    if (sortSelect.value === 'time') list.sort((a, b) => a.dep.localeCompare(b.dep));
    resultsEl.innerHTML = '<div class="cabin-head"><span></span><span class="ch-eco">Economy Cabin</span><span class="ch-biz">Business Cabin</span></div>' + list.map(flightRow).join('');
}

// Bonus UX Feature: simulate network fetching. Skeleton loaders show for LOAD_DELAY ms, then the rows replace them.
function loadFlights() {
    resultsEl.innerHTML = '<div class="skeleton-card"></div>'.repeat(3);
    setTimeout(renderFlights, LOAD_DELAY);
}
loadFlights(); // first load
sortSelect.addEventListener('change', loadFlights);

// Choosing a fare marks it and updates the totals (event delegation: one listener for every price button)
resultsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.fare');
    if (!btn) return;
    resultsEl.querySelectorAll('.fare.selected').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    setTotal(Number(btn.dataset.price));
});

// Date strip: choosing a day updates the header date, clears the cart and reloads results
const dayStrip = document.getElementById('day-strip');
dayStrip.addEventListener('click', (e) => {
    const day = e.target.closest('.day');
    if (!day) return;
    dayStrip.querySelectorAll('.day').forEach(d => { d.classList.remove('active'); d.setAttribute('aria-pressed', 'false'); });
    day.classList.add('active');
    day.setAttribute('aria-pressed', 'true');
    document.getElementById('summary-date').textContent = day.dataset.label;
    setTotal(0);
    loadFlights();
});
document.getElementById('day-prev').addEventListener('click', () => dayStrip.scrollBy({ left: -300, behavior: 'smooth' }));
document.getElementById('day-next').addEventListener('click', () => dayStrip.scrollBy({ left: 300, behavior: 'smooth' }));

// Filter pills and the Show toggle: visual state only in this prototype (no real inventory to filter)
document.getElementById('filter-pills').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
});
// Cabin filter: shows only the chosen cabin's fares by setting a data attribute the CSS reacts to
const cabinSelect = document.getElementById('cabin');
function applyCabin() {
    resultsEl.dataset.cabin = cabinSelect.value.toLowerCase(); // all | economy | business
    const chosen = resultsEl.querySelector('.fare.selected');
    if (chosen && getComputedStyle(chosen.closest('.fr-fare')).display === 'none') setTotal(0);
}
cabinSelect.addEventListener('change', applyCabin);
resultsEl.dataset.cabin = 'all';

document.getElementById('clear-all').addEventListener('click', () => {
    cabinSelect.value = 'All';
    resultsEl.dataset.cabin = 'all';
    document.querySelectorAll('#filter-pills button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    sortSelect.value = 'rec';
    loadFlights();
});
document.getElementById('show-toggle').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#show-toggle button').forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
    b.classList.add('active');
    b.setAttribute('aria-pressed', 'true');
});

// "About our prices" tab toggles a small info panel
const aboutTab = document.getElementById('about-tab');
aboutTab.addEventListener('click', () => {
    const panel = document.getElementById('about-panel');
    panel.hidden = !panel.hidden;
    aboutTab.setAttribute('aria-expanded', String(!panel.hidden));
});
