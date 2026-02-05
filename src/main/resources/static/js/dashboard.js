/**
 * dashboard.js — Admin Dashboard logic
 */

document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboardData();
    attachAddCarForm();
});

// ============================================
// LOAD KPIs & DATA
// ============================================

async function loadDashboardData() {
    try {
        const [cars, customers, rentals, carStats, rentalStats] = await Promise.all([
            API.getCars(),
            API.getCustomers(),
            API.getRentals(),
            API.getCarStats(),
            API.getRentalStats()
        ]);

        // KPI Cards
        document.getElementById('totalCars').textContent     = carStats.total;
        document.getElementById('availableCars').textContent  = carStats.available;
        document.getElementById('rentedCars').textContent     = carStats.rented;
        document.getElementById('totalCustomers').textContent = customers.length;
        document.getElementById('activeRentals').textContent  = rentalStats.activeRentals;
        document.getElementById('dashRevenue').textContent    = '$' + Number(rentalStats.totalRevenue).toFixed(2);

        // Category breakdown
        renderCategoryList(cars);

        // Recent rentals (last 5)
        renderRecentRentals(rentals.slice(0, 5));

    } catch (err) {
        console.error('Dashboard load error:', err);
    }
}

// ============================================
// CATEGORY BREAKDOWN
// ============================================

function renderCategoryList(cars) {
    const container = document.getElementById('categoryList');
    container.innerHTML = '';

    // Count by category
    const counts = {};
    cars.forEach(c => {
        counts[c.category] = (counts[c.category] || 0) + 1;
    });

    const maxCount = Math.max(...Object.values(counts), 1);
    const categories = ['SEDAN', 'SUV', 'SPORTS', 'COMPACT', 'LUXURY', 'ELECTRIC'];

    categories.forEach(cat => {
        const count = counts[cat] || 0;
        if (count === 0) return;
        const pct = (count / maxCount) * 100;

        const item = document.createElement('div');
        item.className = 'category-item';
        item.innerHTML = `
            <span class="cat-label">${getCarEmoji(cat)} ${cat.charAt(0) + cat.slice(1).toLowerCase()}</span>
            <div class="cat-bar-bg"><div class="cat-bar" style="width: ${pct}%"></div></div>
            <span class="cat-count">${count}</span>
        `;

        // Animate bar on load
        setTimeout(() => {
            const bar = item.querySelector('.cat-bar');
            bar.style.width = '0%';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    bar.style.width = pct + '%';
                });
            });
        }, 100);

        container.appendChild(item);
    });
}

// ============================================
// RECENT RENTALS
// ============================================

function renderRecentRentals(rentals) {
    const container = document.getElementById('recentRentals');
    container.innerHTML = '';

    if (rentals.length === 0) {
        container.innerHTML = '<p style="color:var(--clr-text-muted); font-size:0.88rem;">No rentals yet.</p>';
        return;
    }

    rentals.forEach(r => {
        const statusClass = r.status.toLowerCase();
        const emoji       = getCarEmoji(r.car.category);

        const item = document.createElement('div');
        item.className = 'recent-rental-item';
        item.innerHTML = `
            <div class="rr-icon">${emoji}</div>
            <div class="rr-info">
                <div class="rr-car">${r.car.make} ${r.car.model}</div>
                <div class="rr-customer">${r.customer.firstName} ${r.customer.lastName} · $${Number(r.totalCost).toFixed(2)}</div>
            </div>
            <span class="rr-badge ${statusClass}">${r.status}</span>
        `;
        container.appendChild(item);
    });
}

// ============================================
// ADD CAR FORM
// ============================================

function attachAddCarForm() {
    const btn = document.getElementById('addCarBtn');
    btn.addEventListener('click', async () => {
        const msgEl   = document.getElementById('addCarMsg');
        const make    = document.getElementById('newCarMake').value.trim();
        const model   = document.getElementById('newCarModel').value.trim();
        const year    = document.getElementById('newCarYear').value.trim();
        const cat     = document.getElementById('newCarCategory').value;
        const price   = document.getElementById('newCarPrice').value.trim();
        const desc    = document.getElementById('newCarDesc').value.trim();

        if (!make || !model || !year || !price) {
            msgEl.textContent = 'Please fill in Make, Model, Year, and Price.';
            msgEl.className = 'form-msg error';
            return;
        }

        msgEl.textContent = 'Adding car...';
        msgEl.className = 'form-msg';

        try {
            await API.createCar({
                make, model,
                year: Number(year),
                category: cat,
                pricePerDay: Number(price),
                description: desc || ''
            });

            // Clear form
            document.getElementById('newCarMake').value  = '';
            document.getElementById('newCarModel').value = '';
            document.getElementById('newCarYear').value  = '';
            document.getElementById('newCarPrice').value = '';
            document.getElementById('newCarDesc').value  = '';

            msgEl.textContent = '✅ Car added successfully!';
            msgEl.className = 'form-msg success';

            showToast('New car added to fleet!', 'success');

            // Refresh dashboard after 1.5s
            setTimeout(loadDashboardData, 1500);

        } catch (err) {
            msgEl.textContent = '❌ ' + (err.message || 'Failed to add car.');
            msgEl.className = 'form-msg error';
        }
    });
}
