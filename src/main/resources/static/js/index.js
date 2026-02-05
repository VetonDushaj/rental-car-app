/**
 * index.js — Landing page logic
 */

document.addEventListener('DOMContentLoaded', async () => {
    await loadFeaturedCars();
});

/** Load up to 4 available cars as "featured" */
async function loadFeaturedCars() {
    const grid = document.getElementById('featuredCars');
    try {
        const cars = await API.getAvailableCars();
        const featured = cars.slice(0, 4); // show first 4

        featured.forEach((car, i) => {
            const card = createCarCard(car, false); // false = no rent button on homepage
            card.style.animationDelay = `${i * 0.1}s`;
            grid.appendChild(card);
        });
    } catch (err) {
        console.error('Failed to load featured cars:', err);
        grid.innerHTML = '<p style="color: var(--clr-text-muted); text-align:center; padding:40px;">Unable to load cars at this time.</p>';
    }
}

/** Create a car card element */
function createCarCard(car, showRentBtn = true) {
    const card = document.createElement('div');
    card.className = 'car-card';
    card.style.animation = 'cardIn 0.5s ease both';

    const statusClass = car.status.toLowerCase();
    const emoji = getCarEmoji(car.category);

    card.innerHTML = `
        <div class="car-card-img">
            <span class="car-emoji">${emoji}</span>
            <span class="car-category-badge">${car.category}</span>
            <span class="car-status-badge ${statusClass}">${car.status}</span>
        </div>
        <div class="car-card-body">
            <h3>${car.make} ${car.model}</h3>
            <p class="car-year">${car.year}</p>
            <p class="car-desc">${car.description || 'Premium vehicle ready for your next trip.'}</p>
            <div class="car-card-footer">
                <div class="car-price">$${Number(car.pricePerDay).toFixed(2)} <span>/ day</span></div>
                ${showRentBtn && car.status === 'AVAILABLE'
                    ? `<button class="btn btn-primary btn-sm" onclick="openRentModal(${car.id})">Rent</button>`
                    : ''}
            </div>
        </div>
    `;
    return card;
}
