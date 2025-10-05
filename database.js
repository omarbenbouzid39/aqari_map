// نظام إدارة قاعدة البيانات المحلية

class DatabaseManager {
    constructor() {
        this.dbName = 'aqari_mob_db';
        this.version = 1;
        this.initializeData();
    }

    // تهيئة البيانات
    initializeData() {
        if (!window.aqariData) {
            window.aqariData = {
                properties: [],
                users: [],
                currentUser: null,
                favorites: [],
                alerts: [],
                recentSearches: [],
                comparisons: [],
                settings: {},
                metadata: {
                    version: this.version,
                    lastUpdated: new Date().toISOString()
                }
            };
        }
    }

    // حفظ جميع البيانات
    saveAll() {
        try {
            if (window.aqariData) {
                window.aqariData.metadata.lastUpdated = new Date().toISOString();
            }
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    // تحميل جميع البيانات
    loadAll() {
        try {
            if (window.aqariData) {
                return window.aqariData;
            }
            return null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    // مسح جميع البيانات
    clearAll() {
        try {
            window.aqariData = {
                properties: [],
                users: [],
                currentUser: null,
                favorites: [],
                alerts: [],
                recentSearches: [],
                comparisons: [],
                settings: {},
                metadata: {
                    version: this.version,
                    lastUpdated: new Date().toISOString()
                }
            };
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    // إدارة العقارات
    getProperties(filter = null) {
        const properties = window.aqariData?.properties || [];
        if (!filter) return properties;
        
        return properties.filter(property => {
            for (let key in filter) {
                if (property[key] !== filter[key]) {
                    return false;
                }
            }
            return true;
        });
    }

    getPropertyById(id) {
        const properties = window.aqariData?.properties || [];
        return properties.find(p => p.id === id);
    }

    addProperty(property) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        property.id = property.id || this.generateId();
        property.createdAt = new Date().toISOString();
        property.updatedAt = new Date().toISOString();
        
        window.aqariData.properties.push(property);
        this.saveAll();
        return property;
    }

    updateProperty(id, updates) {
        const properties = window.aqariData?.properties || [];
        const index = properties.findIndex(p => p.id === id);
        
        if (index !== -1) {
            properties[index] = {
                ...properties[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveAll();
            return properties[index];
        }
        return null;
    }

    deleteProperty(id) {
        if (!window.aqariData) return false;
        
        const initialLength = window.aqariData.properties.length;
        window.aqariData.properties = window.aqariData.properties.filter(p => p.id !== id);
        
        if (window.aqariData.properties.length < initialLength) {
            this.saveAll();
            return true;
        }
        return false;
    }

    // إدارة المستخدمين
    getUsers() {
        return window.aqariData?.users || [];
    }

    getUserById(id) {
        const users = window.aqariData?.users || [];
        return users.find(u => u.id === id);
    }

    getUserByEmail(email) {
        const users = window.aqariData?.users || [];
        return users.find(u => u.email === email);
    }

    addUser(user) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        user.id = user.id || this.generateId();
        user.createdAt = new Date().toISOString();
        
        window.aqariData.users.push(user);
        this.saveAll();
        return user;
    }

    updateUser(id, updates) {
        const users = window.aqariData?.users || [];
        const index = users.findIndex(u => u.id === id);
        
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            this.saveAll();
            return users[index];
        }
        return null;
    }

    deleteUser(id) {
        if (!window.aqariData) return false;
        
        const initialLength = window.aqariData.users.length;
        window.aqariData.users = window.aqariData.users.filter(u => u.id !== id);
        
        if (window.aqariData.users.length < initialLength) {
            this.saveAll();
            return true;
        }
        return false;
    }

    // إدارة المستخدم الحالي
    getCurrentUser() {
        return window.aqariData?.currentUser || null;
    }

    setCurrentUser(user) {
        if (!window.aqariData) {
            this.initializeData();
        }
        window.aqariData.currentUser = user;
        this.saveAll();
    }

    logout() {
        if (window.aqariData) {
            window.aqariData.currentUser = null;
            this.saveAll();
        }
    }

    // إدارة المفضلة
    getFavorites() {
        return window.aqariData?.favorites || [];
    }

    addToFavorites(propertyId) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        if (!window.aqariData.favorites.includes(propertyId)) {
            window.aqariData.favorites.push(propertyId);
            this.saveAll();
            return true;
        }
        return false;
    }

    removeFromFavorites(propertyId) {
        if (!window.aqariData) return false;
        
        const initialLength = window.aqariData.favorites.length;
        window.aqariData.favorites = window.aqariData.favorites.filter(id => id !== propertyId);
        
        if (window.aqariData.favorites.length < initialLength) {
            this.saveAll();
            return true;
        }
        return false;
    }

    isFavorite(propertyId) {
        return (window.aqariData?.favorites || []).includes(propertyId);
    }

    // إدارة التنبيهات
    getAlerts() {
        return window.aqariData?.alerts || [];
    }

    addAlert(alert) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        alert.id = alert.id || this.generateId();
        alert.createdAt = new Date().toISOString();
        alert.active = true;
        
        window.aqariData.alerts.push(alert);
        this.saveAll();
        return alert;
    }

    updateAlert(id, updates) {
        const alerts = window.aqariData?.alerts || [];
        const index = alerts.findIndex(a => a.id === id);
        
        if (index !== -1) {
            alerts[index] = { ...alerts[index], ...updates };
            this.saveAll();
            return alerts[index];
        }
        return null;
    }

    deleteAlert(id) {
        if (!window.aqariData) return false;
        
        const initialLength = window.aqariData.alerts.length;
        window.aqariData.alerts = window.aqariData.alerts.filter(a => a.id !== id);
        
        if (window.aqariData.alerts.length < initialLength) {
            this.saveAll();
            return true;
        }
        return false;
    }

    // إدارة عمليات البحث الأخيرة
    getRecentSearches(limit = 10) {
        const searches = window.aqariData?.recentSearches || [];
        return searches.slice(0, limit);
    }

    addRecentSearch(query) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        // إزالة البحث المكرر
        window.aqariData.recentSearches = window.aqariData.recentSearches.filter(s => s !== query);
        
        // إضافة البحث الجديد في البداية
        window.aqariData.recentSearches.unshift(query);
        
        // الاحتفاظ بآخر 20 بحث فقط
        if (window.aqariData.recentSearches.length > 20) {
            window.aqariData.recentSearches = window.aqariData.recentSearches.slice(0, 20);
        }
        
        this.saveAll();
    }

    clearRecentSearches() {
        if (window.aqariData) {
            window.aqariData.recentSearches = [];
            this.saveAll();
        }
    }

    // إدارة الإعدادات
    getSettings() {
        return window.aqariData?.settings || {};
    }

    getSetting(key, defaultValue = null) {
        const settings = window.aqariData?.settings || {};
        return settings[key] !== undefined ? settings[key] : defaultValue;
    }

    setSetting(key, value) {
        if (!window.aqariData) {
            this.initializeData();
        }
        
        if (!window.aqariData.settings) {
            window.aqariData.settings = {};
        }
        
        window.aqariData.settings[key] = value;
        this.saveAll();
    }

    // دوال الاستعلام المتقدمة
    searchProperties(query) {
        const properties = this.getProperties();
        const normalizedQuery = query.toLowerCase();
        
        return properties.filter(property => {
            return property.title.toLowerCase().includes(normalizedQuery) ||
                   property.description.toLowerCase().includes(normalizedQuery) ||
                   property.city.toLowerCase().includes(normalizedQuery) ||
                   property.seller.name.toLowerCase().includes(normalizedQuery);
        });
    }

    getPropertiesByCity(city) {
        return this.getProperties({ city });
    }

    getPropertiesByType(type) {
        return this.getProperties({ type });
    }

    getPropertiesByPriceRange(minPrice, maxPrice) {
        const properties = this.getProperties();
        return properties.filter(p => p.price >= minPrice && p.price <= maxPrice);
    }

    getPropertiesByUser(userId) {
        const properties = this.getProperties();
        return properties.filter(p => p.seller.id === userId);
    }

    // إحصائيات
    getStatistics() {
        const properties = this.getProperties();
        const users = this.getUsers();
        
        if (properties.length === 0) {
            return null;
        }

        const prices = properties.map(p => p.price);
        const areas = properties.map(p => p.area);
        
        return {
            totalProperties: properties.length,
            totalUsers: users.length,
            avgPrice: prices.reduce((a, b) => a + b, 0) / prices.length,
            minPrice: Math.min(...prices),
            maxPrice: Math.max(...prices),
            avgArea: areas.reduce((a, b) => a + b, 0) / areas.length,
            citiesCount: new Set(properties.map(p => p.city)).size,
            typeDistribution: this.getTypeDistribution(properties)
        };
    }

    getTypeDistribution(properties) {
        const distribution = {};
        properties.forEach(p => {
            distribution[p.type] = (distribution[p.type] || 0) + 1;
        });
        return distribution;
    }

    // دوال مساعدة
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // تصدير واستيراد البيانات
    exportData() {
        const data = this.loadAll();
        return JSON.stringify(data, null, 2);
    }

    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            window.aqariData = data;
            this.saveAll();
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // نسخ احتياطي للبيانات
    backup() {
        const data = this.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aqari-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // استعادة من نسخة احتياطية
    restore(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const success = this.importData(e.target.result);
                if (success) {
                    resolve(true);
                } else {
                    reject(new Error('فشل استعادة البيانات'));
                }
            };
            reader.onerror = () => reject(new Error('فشل قراءة الملف'));
            reader.readAsText(file);
        });
    }
}

// إنشاء نسخة واحدة من مدير قاعدة البيانات
const db = new DatabaseManager();

// تصدير
if (typeof module !== 'undefined' && module.exports) {
    module.exports = db;
} else {
    window.db = db;
}

console.log('Database Manager initialized successfully');
