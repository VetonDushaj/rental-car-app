/**
 * api.js — Shared API helpers
 * All calls go to the Spring Boot backend at /api/...
 */

const API = {
    BASE: '/api',

    // ===== CARS =====
    async getCars()            { return this._get(`${this.BASE}/cars`); },
    async getCarById(id)       { return this._get(`${this.BASE}/cars/${id}`); },
    async getAvailableCars()   { return this._get(`${this.BASE}/cars/available`); },
    async getCarsByCategory(cat) { return this._get(`${this.BASE}/cars/category/${cat}`); },
    async searchCars(kw)       { return this._get(`${this.BASE}/cars/search?keyword=${encodeURIComponent(kw)}`); },
    async filterByPrice(min, max) { return this._get(`${this.BASE}/cars/filter?minPrice=${min}&maxPrice=${max}`); },
    async getCarStats()        { return this._get(`${this.BASE}/cars/stats`); },
    async createCar(car)       { return this._post(`${this.BASE}/cars`, car); },
    async updateCar(id, car)   { return this._put(`${this.BASE}/cars/${id}`, car); },
    async deleteCar(id)        { return this._delete(`${this.BASE}/cars/${id}`); },

    // ===== CUSTOMERS =====
    async getCustomers()       { return this._get(`${this.BASE}/customers`); },
    async getCustomerById(id)  { return this._get(`${this.BASE}/customers/${id}`); },
    async searchCustomers(kw)  { return this._get(`${this.BASE}/customers/search?keyword=${encodeURIComponent(kw)}`); },
    async createCustomer(c)    { return this._post(`${this.BASE}/customers`, c); },

    // ===== RENTALS =====
    async getRentals()         { return this._get(`${this.BASE}/rentals`); },
    async getRentalById(id)    { return this._get(`${this.BASE}/rentals/${id}`); },
    async getRentalStats()     { return this._get(`${this.BASE}/rentals/stats`); },
    async createRental(data)   { return this._post(`${this.BASE}/rentals`, data); },
    async completeRental(id)   { return this._put(`${this.BASE}/rentals/${id}/complete`); },
    async cancelRental(id)     { return this._put(`${this.BASE}/rentals/${id}/cancel`); },

    // ===== HTTP HELPERS =====
    async _get(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(await res.text() || `HTTP ${res.status}`);
        return res.json();
    },
    async _post(url, body) {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error(await res.text() || `HTTP ${res.status}`);
        return res.json();
    },
    async _put(url, body = null) {
        const res = await fetch(url, {
            method: 'PUT',
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : null
        });
        if (!res.ok) throw new Error(await res.text() || `HTTP ${res.status}`);
        return res.json();
    },
    async _delete(url) {
        const res = await fetch(url, { method: 'DELETE' });
        if (!res.ok) throw new Error(await res.text() || `HTTP ${res.status}`);
    }
};

/** Show a toast notification */
function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = 'toast ' + type + ' show';
    setTimeout(() => toast.classList.remove('show'), 3200);
}

/** Get car emoji based on category */
function getCarEmoji(category) {
    const map = { SEDAN: '🚗', SUV: '🛻', SPORTS: '🏎️', COMPACT: '🚙', LUXURY: '✨🚘', ELECTRIC: '⚡🚗' };
    return map[category] || '🚗';
}
