/**
 * cars.js — Fleet page logic
 * Handles: search, category filter, price slider, available-only toggle, rent modal
 */

let allCars = [];
let selectedCarId = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadAllCars();
    attachFilterListeners();
    attachModalListeners();
});

// ============================================
// LOAD & RENDER
// ============================================

async function loadAllCars() {
    try {
        allCars = await API.getCars();
        renderCars(allCars);
    } catch (err) {
        console.error('Failed to load cars:', err);
    }
}

function renderCars(cars) {
    const grid    = document.getElementById('carGrid');
    const count   = document.getElementById('carCount');
    const noRes   = document.getElementById('noResults');

    grid.innerHTML = '';

    if (cars.length === 0) {
        noRes.style.display = 'block';
        count.textContent = '0';
        return;
    }

    noRes.style.display = 'none';
    count.textContent = cars.length;

    cars.forEach((car, i) => {
        const card = createCarCard(car, true);
        card.style.animationDelay = `${i * 0.06}s`;
        grid.appendChild(card);
    });
}

// ============================================
// FILTERS
// ============================================

function attachFilterListeners() {
    const searchInput    = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const priceSlider    = document.getElementById('priceSlider');
    const priceVal       = document.getElementById('priceVal');
    const availableOnly  = document.getElementById('availableOnly');
    const resetBtn       = document.getElementById('resetFilters');

    const applyFilters = () => {
        const keyword  = searchInput.value.trim().toLowerCase();
        const category = categoryFilter.value;
        const maxPrice = Number(priceSlider.value);
        const avail    = availableOnly.checked;

        let filtered = [...allCars];

        if (keyword) {
            filtered = filtered.filter(c =>
                c.make.toLowerCase().includes(keyword) ||
                c.model.toLowerCase().includes(keyword)
            );
        }
        if (category) {
            filtered = filtered.filter(c => c.category === category);
        }
        if (maxPrice < 200) {
            filtered = filtered.filter(c => Number(c.pricePerDay) <= maxPrice);
        }
        if (avail) {
            filtered = filtered.filter(c => c.status === 'AVAILABLE');
        }

        renderCars(filtered);
    };

    searchInput.addEventListener('input', applyFilters);
    categoryFilter.addEventListener('change', applyFilters);
    priceSlider.addEventListener('input', () => {
        priceVal.textContent = priceSlider.value;
        applyFilters();
    });
    availableOnly.addEventListener('change', applyFilters);

    resetBtn.addEventListener('click', () => {
        searchInput.value = '';
        categoryFilter.value = '';
        priceSlider.value = 200;
        priceVal.textContent = '200';
        availableOnly.checked = false;
        applyFilters();
    });
}

// ============================================
// RENT MODAL
// ============================================

function attachModalListeners() {
    const closeBtn     = document.getElementById('closeRentModal');
    const startInput   = document.getElementById('rentStartDate');
    const endInput     = document.getElementById('rentEndDate');
    const confirmBtn   = document.getElementById('confirmRent');

    closeBtn.addEventListener('click', closeRentModal);

    // Close on overlay click
    document.getElementById('rentModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeRentModal();
    });

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    startInput.setAttribute('min', today);
    endInput.setAttribute('min', today);
    startInput.value = today;

    // Update cost preview on date change
    startInput.addEventListener('change', updateCostPreview);
    endInput.addEventListener('change', updateCostPreview);

    // Confirm rental
    confirmBtn.addEventListener('click', submitRental);
}

/** Open the rent modal for a given car */
async function openRentModal(carId) {
    selectedCarId = carId;
    const car = allCars.find(c => c.id === carId);
    if (!car) return;

    // Fill modal car info
    document.getElementById('modalCarInfo').innerHTML = `
        <span class="modal-car-emoji">${getCarEmoji(car.category)}</span>
        <div class="modal-car-details">
            <h4>${car.make} ${car.model} (${car.year})</h4>
            <span>$${Number(car.pricePerDay).toFixed(2)} / day</span>
        </div>
    `;

    // Clear form
    document.getElementById('rentCustomerName').value  = '';
    document.getElementById('rentCustomerEmail').value = '';
    document.getElementById('rentCustomerPhone').value = '';
    document.getElementById('rentLicenseNumber').value = '';
    document.getElementById('rentEndDate').value       = '';
    document.getElementById('modalMsg').textContent    = '';
    document.getElementById('modalMsg').className      = 'modal-msg';
    document.getElementById('costPreview').style.display = 'none';

    document.getElementById('rentModal').style.display = 'flex';
}

function closeRentModal() {
    document.getElementById('rentModal').style.display = 'none';
    selectedCarId = null;
}

function updateCostPreview() {
    if (!selectedCarId) return;
    const car       = allCars.find(c => c.id === selectedCarId);
    const startVal  = document.getElementById('rentStartDate').value;
    const endVal    = document.getElementById('rentEndDate').value;
    const preview   = document.getElementById('costPreview');
    const costEl    = document.getElementById('estimatedCost');

    if (startVal && endVal && car) {
        const start = new Date(startVal);
        const end   = new Date(endVal);
        const days  = Math.round((end - start) / (1000 * 60 * 60 * 24));

        if (days > 0) {
            const total = (Number(car.pricePerDay) * days).toFixed(2);
            costEl.textContent = `$${total}`;
            preview.style.display = 'flex';
        } else {
            preview.style.display = 'none';
        }
    } else {
        preview.style.display = 'none';
    }
}

/** Submit the rental: create customer (if new), then create rental */
async function submitRental() {
    const msgEl = document.getElementById('modalMsg');
    const name  = document.getElementById('rentCustomerName').value.trim();
    const email = document.getElementById('rentCustomerEmail').value.trim();
    const phone = document.getElementById('rentCustomerPhone').value.trim();
    const lic   = document.getElementById('rentLicenseNumber').value.trim();
    const start = document.getElementById('rentStartDate').value;
    const end   = document.getElementById('rentEndDate').value;

    // Validate
    if (!name || !email || !start || !end) {
        msgEl.textContent = 'Please fill in all required fields.';
        msgEl.className = 'modal-msg error';
        return;
    }
    if (new Date(end) <= new Date(start)) {
        msgEl.textContent = 'End date must be after start date.';
        msgEl.className = 'modal-msg error';
        return;
    }

    msgEl.textContent = 'Processing...';
    msgEl.className = 'modal-msg';

    try {
        // Split name
        const parts    = name.split(' ');
        const firstName = parts[0];
        const lastName  = parts.slice(1).join(' ') || 'N/A';

        // Try to create customer (will fail if email exists — that's ok, we'll search)
        let customerId;
        try {
            const newCustomer = await API.createCustomer({
                firstName, lastName, email, phone, licenseNumber: lic
            });
            customerId = newCustomer.id;
        } catch {
            // Customer may already exist — search by email
            const customers = await API.getCustomers();
            const existing  = customers.find(c => c.email === email);
            if (existing) {
                customerId = existing.id;
            } else {
                throw new Error('Could not find or create customer.');
            }
        }

        // Create rental
        await API.createRental({
            carId: selectedCarId,
            customerId,
            startDate: start,
            endDate: end
        });

        // Success
        msgEl.textContent = '✅ Rental booked successfully!';
        msgEl.className = 'modal-msg success';

        // Refresh cars list after 1.5s
        setTimeout(async () => {
            closeRentModal();
            allCars = await API.getCars();
            renderCars(allCars);
        }, 1500);

    } catch (err) {
        msgEl.textContent = '❌ ' + (err.message || 'Something went wrong.');
        msgEl.className = 'modal-msg error';
    }
}

// Expose createCarCard globally (used by index.js pattern too)
window.createCarCard = createCarCard;
window.openRentModal = openRentModal;

/** Create a car card element */
function createCarCard(car, showRentBtn = true) {
    const card = document.createElement('div');
    card.className = 'car-card';
    card.style.animation = 'cardIn 0.5s ease both';

    const statusClass = car.status.toLowerCase();
    const emoji       = getCarEmoji(car.category);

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
