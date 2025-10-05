// API Client للاتصال مع Backend

const API_BASE_URL = 'http://localhost:5000/api';

class APIClient {
    constructor() {
        this.token = null;
        this.loadToken();
    }

    // حفظ وتحميل Token
    saveToken(token) {
        this.token = token;
        localStorage.setItem('authToken', token);
    }

    loadToken() {
        this.token = localStorage.getItem('authToken');
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('authToken');
    }

    // طلب HTTP عام
    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'حدث خطأ');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // ==================== AUTH ====================

    async register(userData) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        if (response.token) {
            this.saveToken(response.token);
        }
        
        return response;
    }

    async login(email, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (response.token) {
            this.saveToken(response.token);
        }
        
        return response;
    }

    logout() {
        this.clearToken();
    }

    // ==================== PROPERTIES ====================

    async getProperties(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        return await this.request(`/properties?${queryParams}`);
    }

    async getProperty(id) {
        return await this.request(`/properties/${id}`);
    }

    async createProperty(formData) {
        // استخدام FormData للصور
        const headers = {};
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(`${API_BASE_URL}/properties`, {
            method: 'POST',
            headers,
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'حدث خطأ');
        }

        return data;
    }

    async updateProperty(id, updates) {
        return await this.request(`/properties/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }

    async deleteProperty(id) {
        return await this.request(`/properties/${id}`, {
            method: 'DELETE'
        });
    }

    async getNearbyProperties(longitude, latitude, maxDistance = 10000) {
        return await this.request('/properties/nearby', {
            method: 'POST',
            body: JSON.stringify({ longitude, latitude, maxDistance })
        });
    }

    // ==================== FAVORITES ====================

    async getFavorites() {
        return await this.request('/favorites');
    }

    async addToFavorites(propertyId) {
        return await this.request(`/favorites/${propertyId}`, {
            method: 'POST'
        });
    }

    async removeFromFavorites(propertyId) {
        return await this.request(`/favorites/${propertyId}`, {
            method: 'DELETE'
        });
    }

    // ==================== ALERTS ====================

    async createAlert(criteria) {
        return await this.request('/alerts', {
            method: 'POST',
            body: JSON.stringify({ criteria })
        });
    }

    // ==================== STATISTICS ====================

    async getStatistics() {
        return await this.request('/statistics');
    }
}

// إنشاء instance واحد
const api = new APIClient();

// تصدير
if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
} else {
    window.api = api;
}
