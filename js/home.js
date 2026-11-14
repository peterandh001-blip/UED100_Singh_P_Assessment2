// Helper: builds the markup for one flight card (visual layout only)
function flightCard(depart, arrive, code, price) {
    return `
        <article class="flight-card">
            <div class="fc-times"><strong>${depart}</strong><span class="fc-route" aria-hidden="true"></span><strong>${arrive}</strong></div>
            <p class="fc-meta">${code}, Sydney (SYD) to Melbourne (MEL), 1h 35m, non-stop</p>
            <div class="fc-fare"><span class="fc-price">${price}</span><button type="button" class="fc-select">Select</button></div>
        </article>`;
}

// Bonus UX Feature: simulate network fetching. Skeleton loaders show for 2 seconds, then flight cards replace them.
// Wrapped in a function so the "Search flights" button can run the same simulation again.
function loadFlights() {
    const flightResults = document.getElementById('flight-results');
    flightResults.innerHTML = '<div class="skeleton-card"></div>'.repeat(3);
    setTimeout(() => {
        flightResults.innerHTML =
            flightCard('08:00 AM', '09:35 AM', 'QF400', '$249') +
            flightCard('10:30 AM', '12:05 PM', 'QF412', '$299') +
            flightCard('02:15 PM', '03:50 PM', 'QF438', '$199');
    }, 2000);
}
loadFlights(); // first load

// Choosing a flight updates the header total (event delegation on the results grid)
document.getElementById('flight-results').addEventListener('click', (e) => {
    const btn = e.target.closest('.fc-select');
    if (!btn) return;
    const price = btn.closest('.flight-card').querySelector('.fc-price').textContent;
    document.getElementById('summary-total').textContent = 'Total: ' + price;
});

// Search form: show the results section and reload the flights
document.getElementById('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    window.location.href = 'results.html'; // go to the flight results page
});

// Tabs and filter chips: one active button per group (visual state only in this prototype)
document.querySelectorAll('.tabs, .chips').forEach(group => {
    group.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        group.querySelectorAll('button').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
    });
});
