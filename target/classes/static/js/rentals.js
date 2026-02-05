/**
 * rentals.js — Rentals page logic
 */

let allRentals = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadRentals();
    attachRentalFilters();
});

// ============================================
// LOAD & RENDER
// ============================================

async function loadRentals() {
    try {
        allRentals = await API.getRentals();
        renderRentalsTable(allRentals);
        updateRentalStats();
    } catch (err) {
        console.error('Failed to load rentals:', err);
    }
}

function renderRentalsTable(rentals) {
    const tbody  = document.getElementById('rentalsTableBody');
    const noRes  = document.getElementById('noRentals');
    tbody.innerHTML = '';

    if (rentals.length === 0) {
        noRes.style.display = 'block';
        return;
    }
    noRes.style.display = 'none';

    rentals.forEach((r, i) => {
        const statusClass = r.status.toLowerCase();
        const isActive    = r.status === 'ACTIVE';
        const days        = calcDays(r.startDate, r.endDate);

        const row = document.createElement('tr');
        row.style.animation = `cardIn 0.4s ease ${i * 0.05}s both`;
        row.innerHTML = `
            <td style="color: var(--clr-text-muted); font-weight:600;">#${r.id}</td>
            <td class="car-name-cell">${r.car.make} ${r.car.model} <span style="color:var(--clr-text-muted);font-size:0.8rem;">(${r.car.year})</span></td>
            <td class="customer-cell">${r.customer.firstName} ${r.customer.lastName}</td>
            <td>${formatDate(r.startDate)}</td>
            <td>${formatDate(r.endDate)}</td>
            <td style="font-weight:600;">${days}</td>
            <td style="font-weight:700; color: var(--clr-accent);">$${Number(r.totalCost).toFixed(2)}</td>
            <td><span class="status-badge ${statusClass}">${r.status}</span></td>
            <td>
                <div class="action-btns">
                    <button class="btn-action complete" ${!isActive ? 'disabled' : ''} onclick="handleComplete(${r.id})">✓ Return</button>
                    <button class="btn-action cancel"    ${!isActive ? 'disabled' : ''} onclick="handleCancel(${r.id})">✕ Cancel</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ============================================
// STATS
// ============================================

async function updateRentalStats() {
    const active    = allRentals.filter(r => r.status === 'ACTIVE').length;
    const completed = allRentals.filter(r => r.status === 'COMPLETED').length;
    const cancelled = allRentals.filter(r => r.status === 'CANCELLED').length;

    document.getElementById('activeCount').textContent    = active;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('cancelledCount').textContent = cancelled;

    // Revenue from completed
    const revenue = allRentals
        .filter(r => r.status === 'COMPLETED')
        .reduce((sum, r) => sum + Number(r.totalCost), 0);
    document.getElementById('totalRevenue').textContent = '$' + revenue.toFixed(2);
}

// ============================================
// FILTERS
// ============================================

function attachRentalFilters() {
    const statusFilter  = document.getElementById('statusFilter');
    const searchInput   = document.getElementById('rentalSearch');

    const applyFilters = () => {
        const status  = statusFilter.value;
        const keyword = searchInput.value.trim().toLowerCase();

        let filtered = [...allRentals];

        if (status) {
            filtered = filtered.filter(r => r.status === status);
        }
        if (keyword) {
            filtered = filtered.filter(r =>
                `${r.customer.firstName} ${r.customer.lastName}`.toLowerCase().includes(keyword) ||
                `${r.car.make} ${r.car.model}`.toLowerCase().includes(keyword)
            );
        }

        renderRentalsTable(filtered);
    };

    statusFilter.addEventListener('change', applyFilters);
    searchInput.addEventListener('input', applyFilters);
}

// ============================================
// ACTIONS
// ============================================

async function handleComplete(rentalId) {
    if (!confirm('Mark this rental as completed (car returned)?')) return;
    try {
        await API.completeRental(rentalId);
        showToast('Rental completed! Car is now available.', 'success');
        await loadRentals();
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function handleCancel(rentalId) {
    if (!confirm('Cancel this rental?')) return;
    try {
        await API.cancelRental(rentalId);
        showToast('Rental cancelled.', 'success');
        await loadRentals();
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

// ============================================
// HELPERS
// ============================================

function formatDate(dateArr) {
    // Spring returns dates as [year, month, day] array
    if (Array.isArray(dateArr)) {
        const [y, m, d] = dateArr;
        return `${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}/${y}`;
    }
    // Or as string
    const d = new Date(dateArr);
    return d.toLocaleDateString('en-US', { month:'2-digit', day:'2-digit', year:'numeric' });
}

function calcDays(start, end) {
    const s = Array.isArray(start) ? new Date(start[0], start[1]-1, start[2]) : new Date(start);
    const e = Array.isArray(end)   ? new Date(end[0],   end[1]-1,   end[2])   : new Date(end);
    return Math.round((e - s) / (1000*60*60*24));
}

// Expose to global
window.handleComplete = handleComplete;
window.handleCancel   = handleCancel;
