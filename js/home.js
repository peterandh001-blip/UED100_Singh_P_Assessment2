/* ===== home.js: index.html only (needs common.js loaded first) ===== */

const homeFlights = [
    { dep: '08:00 AM', arr: '09:35 AM', code: 'QF400', price: 249 },
    { dep: '10:30 AM', arr: '12:05 PM', code: 'QF412', price: 299 },
    { dep: '02:15 PM', arr: '03:50 PM', code: 'QF438', price: 199 }
];
const homeResults = document.getElementById('flight-results');
const homeStatus = document.getElementById('home-results-status');

// Builds one flight card with createElement/textContent (no innerHTML)
function flightCard(f) {
    const price = '$' + f.price;
    return el('article', { className: 'flight-card' }, [
        el('div', { className: 'fc-times' }, [
            el('strong', { text: f.dep }), el('span', { className: 'fc-route', 'aria-hidden': 'true' }), el('strong', { text: f.arr })
        ]),
        el('p', { className: 'fc-meta', text: f.code + ', Sydney (SYD) to Melbourne (MEL), 1h 35m, non-stop' }),
        el('div', { className: 'fc-fare' }, [
            el('span', { className: 'fc-price', text: price }),
            el('button', {
                type: 'button', className: 'fc-select', 'aria-pressed': 'false',
                'aria-label': 'Select ' + f.code + ', departs ' + f.dep + ', arrives ' + f.arr + ', ' + price,
                dataset: { price: String(f.price), code: f.code }
            }, ['Select'])
        ])
    ]);
}

function skeletons() {
    return [1, 2, 3].map(() => el('div', { className: 'skeleton-card', 'aria-hidden': 'true' }));
}

// Simulated network fetch: skeleton loaders show for 2 seconds, then cards replace them
function loadFlights() {
    homeResults.setAttribute('aria-busy', 'true');
    homeResults.replaceChildren(...skeletons());
    homeStatus.textContent = 'Loading flights…';
    window.setTimeout(() => {
        homeResults.replaceChildren(...homeFlights.map(flightCard));
        homeResults.setAttribute('aria-busy', 'false');
        homeStatus.textContent = homeFlights.length + ' sample flights loaded.';
    }, 2000);
}
loadFlights();

// Header total = selected flight + any extras (hotel / car hire)
let homeFlightPrice = 0;
function updateHomeTotal() {
    const total = homeFlightPrice + extrasTotal();
    document.getElementById('summary-total').textContent = 'Total: $' + total;
    return total;
}
document.addEventListener('extraschange', updateHomeTotal);

// Choosing a flight updates the header total (event delegation on the results grid)
homeResults.addEventListener('click', (e) => {
    const btn = e.target.closest('.fc-select');
    if (!btn) return;
    homeResults.querySelectorAll('.fc-select').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    homeFlightPrice = Number(btn.dataset.price);
    const total = updateHomeTotal();
    announce(btn.dataset.code + ' selected. Total $' + total + '.');
});

// Search form: go to the results page; the Rewards switch carries through as ?show=rewards
document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const rewards = document.getElementById('search-rewards').checked;
    window.location.href = 'results.html' + (rewards ? '?show=rewards' : '');
});

// Booking-type tabs and Discover chips: one active button per group (content switching is out of scope)
document.querySelectorAll('.tabs, .chips').forEach(group => {
    group.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        group.querySelectorAll('button').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
    });
});
