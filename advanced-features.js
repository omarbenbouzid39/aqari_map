// ميزات متقدمة لموقع عقاري موب

// 1. نظام المفضلة
class FavoritesManager {
    constructor() {
        this.favorites = this.loadFavorites();
    }

    loadFavorites() {
        const stored = window.aqariData?.favorites || [];
        return stored;
    }

    saveFavorites() {
        if (!window.aqariData) {
            window.aqariData = {};
        }
        window.aqariData.favorites = this.favorites;
    }

    addToFavorites(propertyId) {
        if (!this.favorites.includes(propertyId)) {
            this.favorites.push(propertyId);
            this.saveFavorites();
            this.showNotification('تمت الإضافة للمفضلة', 'success');
            return true;
        }
        return false;
    }

    removeFromFavorites(propertyId) {
        const index = this.favorites.indexOf(propertyId);
        if (index > -1) {
            this.favorites.splice(index, 1);
            this.saveFavorites();
            this.showNotification('تمت الإزالة من المفضلة', 'info');
            return true;
        }
        return false;
    }

    isFavorite(propertyId) {
        return this.favorites.includes(propertyId);
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideInRight 0.3s ease;
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// 2. نظام المقارنة
class ComparisonManager {
    constructor() {
        this.compareList = [];
        this.maxCompare = 3;
    }

    addToCompare(property) {
        if (this.compareList.length >= this.maxCompare) {
            alert(`يمكنك مقارنة ${this.maxCompare} عقارات فقط في المرة الواحدة`);
            return false;
        }

        if (!this.compareList.find(p => p.id === property.id)) {
            this.compareList.push(property);
            this.updateCompareUI();
            return true;
        }
        return false;
    }

    removeFromCompare(propertyId) {
        this.compareList = this.compareList.filter(p => p.id !== propertyId);
        this.updateCompareUI();
    }

    updateCompareUI() {
        let compareBtn = document.getElementById('compareFloatingBtn');
        if (!compareBtn && this.compareList.length > 0) {
            compareBtn = document.createElement('button');
            compareBtn.id = 'compareFloatingBtn';
            compareBtn.className = 'floating-compare-btn';
            compareBtn.innerHTML = `
                <i class="fas fa-balance-scale"></i>
                <span class="compare-count">${this.compareList.length}</span>
            `;
            compareBtn.onclick = () => this.showComparison();
            document.body.appendChild(compareBtn);
        } else if (compareBtn) {
            if (this.compareList.length === 0) {
                compareBtn.remove();
            } else {
                compareBtn.querySelector('.compare-count').textContent = this.compareList.length;
            }
        }
    }

    showComparison() {
        if (this.compareList.length < 2) {
            alert('يجب اختيار عقارين على الأقل للمقارنة');
            return;
        }

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 1200px;">
                <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
                <h2 style="text-align: center; margin-bottom: 2rem;">
                    <i class="fas fa-balance-scale"></i> مقارنة العقارات
                </h2>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f8f9fa;">
                                <th style="padding: 1rem; text-align: right; border: 1px solid #e0e0e0;">المعيار</th>
                                ${this.compareList.map(p => `
                                    <th style="padding: 1rem; text-align: center; border: 1px solid #e0e0e0;">
                                        ${p.title}
                                    </th>
                                `).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style="padding: 1rem; font-weight: bold; border: 1px solid #e0e0e0;">السعر</td>
                                ${this.compareList.map(p => `
                                    <td style="padding: 1rem; text-align: center; color: #667eea; font-weight: bold; border: 1px solid #e0e0e0;">
                                        ${this.formatPrice(p.price)} دج
                                    </td>
                                `).join('')}
                            </tr>
                            <tr>
                                <td style="padding: 1rem; font-weight: bold; border: 1px solid #e0e0e0;">المساحة</td>
                                ${this.compareList.map(p => `
                                    <td style="padding: 1rem; text-align: center; border: 1px solid #e0e0e0;">
                                        ${p.area} م²
                                    </td>
                                `).join('')}
                            </tr>
                            <tr>
                                <td style="padding: 1rem; font-weight: bold; border: 1px solid #e0e0e0;">السعر/م²</td>
                                ${this.compareList.map(p => `
                                    <td style="padding: 1rem; text-align: center; border: 1px solid #e0e0e0;">
                                        ${this.formatPrice(Math.round(p.price / p.area))} دج
                                    </td>
                                `).join('')}
                            </tr>
                            <tr>
                                <td style="padding: 1rem; font-weight: bold; border: 1px solid #e0e0e0;">المدينة</td>
                                ${this.compareList.map(p => `
                                    <td style="padding: 1rem; text-align: center; border: 1px solid #e0e0e0;">
                                        ${p.city}
                                    </td>
                                `).join('')}
                            </tr>
                            <tr>
                                <td style="padding: 1rem; font-weight: bold; border: 1px solid #e0e0e0;">التقييم</td>
                                ${this.compareList.map(p => `
                                    <td style="padding: 1rem; text-align: center; border: 1px solid #e0e0e0;">
                                        ${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))}
                                        <br>(${p.rating})
                                    </td>
                                `).join('')}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
}

// 3. نظام الفلترة المتقدمة
class AdvancedFilter {
    constructor() {
        this.filters = {
            pricePerSqm: { min: null, max: null },
            rating: null,
            dateRange: null,
            hasImages: false
        };
    }

    applyAdvancedFilters(properties) {
        return properties.filter(property => {
            // فلتر السعر للمتر المربع
            if (this.filters.pricePerSqm.min || this.filters.pricePerSqm.max) {
                const pricePerSqm = property.price / property.area;
                if (this.filters.pricePerSqm.min && pricePerSqm < this.filters.pricePerSqm.min) {
                    return false;
                }
                if (this.filters.pricePerSqm.max && pricePerSqm > this.filters.pricePerSqm.max) {
                    return false;
                }
            }

            // فلتر التقييم
            if (this.filters.rating && property.rating < this.filters.rating) {
                return false;
            }

            // فلتر الصور
            if (this.filters.hasImages && (!property.images || property.images.length === 0)) {
                return false;
            }

            return true;
        });
    }

    setFilter(filterName, value) {
        if (filterName in this.filters) {
            this.filters[filterName] = value;
        }
    }
}

// 4. نظام الإحصائيات
class StatisticsManager {
    calculateStatistics(properties) {
        if (properties.length === 0) {
            return null;
        }

        const prices = properties.map(p => p.price);
        const areas = properties.map(p => p.area);
        const pricesPerSqm = properties.map(p => p.price / p.area);

        return {
            totalProperties: properties.length,
            avgPrice: this.average(prices),
            minPrice: Math.min(...prices),
            maxPrice: Math.max(...prices),
            avgArea: this.average(areas),
            avgPricePerSqm: this.average(pricesPerSqm),
            citiesCount: new Set(properties.map(p => p.city)).size,
            typeDistribution: this.getTypeDistribution(properties),
            avgRating: this.average(properties.map(p => p.rating))
        };
    }

    average(arr) {
        return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    }

    getTypeDistribution(properties) {
        const distribution = {};
        properties.forEach(p => {
            distribution[p.type] = (distribution[p.type] || 0) + 1;
        });
        return distribution;
    }

    displayStatistics(stats) {
        if (!stats) return;

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
                <h2 style="text-align: center; margin-bottom: 2rem;">
                    <i class="fas fa-chart-bar"></i> إحصائيات السوق
                </h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                    <div class="stat-card">
                        <h3>إجمالي العقارات</h3>
                        <p class="stat-value">${stats.totalProperties}</p>
                    </div>
                    <div class="stat-card">
                        <h3>متوسط السعر</h3>
                        <p class="stat-value">${this.formatPrice(stats.avgPrice)} دج</p>
                    </div>
                    <div class="stat-card">
                        <h3>متوسط المساحة</h3>
                        <p class="stat-value">${stats.avgArea} م²</p>
                    </div>
                    <div class="stat-card">
                        <h3>متوسط سعر المتر</h3>
                        <p class="stat-value">${this.formatPrice(stats.avgPricePerSqm)} دج</p>
                    </div>
                    <div class="stat-card">
                        <h3>عدد المدن</h3>
                        <p class="stat-value">${stats.citiesCount}</p>
                    </div>
                    <div class="stat-card">
                        <h3>متوسط التقييم</h3>
                        <p class="stat-value">${stats.avgRating.toFixed(1)} ★</p>
                    </div>
                </div>
                <style>
                    .stat-card {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 1.5rem;
                        border-radius: 15px;
                        text-align: center;
                        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    }
                    .stat-card h3 {
                        font-size: 0.9rem;
                        margin-bottom: 0.5rem;
                        opacity: 0.9;
                    }
                    .stat-value {
                        font-size: 1.8rem;
                        font-weight: bold;
                        margin: 0;
                    }
                </style>
            </div>
        `;
        document.body.appendChild(modal);
    }

    formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
}

// 5. نظام البحث المتقدم
class AdvancedSearch {
    constructor(properties) {
        this.properties = properties;
    }

    search(query) {
        if (!query || query.length < 2) {
            return this.properties;
        }

        query = query.toLowerCase();
        return this.properties.filter(property => {
            return property.title.toLowerCase().includes(query) ||
                   property.city.toLowerCase().includes(query) ||
                   property.description.toLowerCase().includes(query) ||
                   property.seller.name.toLowerCase().includes(query);
        });
    }

    fuzzySearch(query) {
        // بحث تقريبي للتعامل مع الأخطاء الإملائية
        query = query.toLowerCase();
        return this.properties.filter(property => {
            const searchText = `${property.title} ${property.city} ${property.description}`.toLowerCase();
            return this.calculateSimilarity(query, searchText) > 0.5;
        });
    }

    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) {
            return 1.0;
        }
        
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }
}

// 6. نظام التنبيهات
class AlertsManager {
    constructor() {
        this.alerts = this.loadAlerts();
    }

    loadAlerts() {
        return window.aqariData?.alerts || [];
    }

    saveAlerts() {
        if (!window.aqariData) {
            window.aqariData = {};
        }
        window.aqariData.alerts = this.alerts;
    }

    createAlert(criteria) {
        const alert = {
            id: Date.now(),
            criteria: criteria,
            createdAt: new Date().toISOString(),
            active: true
        };
        this.alerts.push(alert);
        this.saveAlerts();
        return alert;
    }

    checkAlerts(newProperty) {
        const matchingAlerts = this.alerts.filter(alert => {
            if (!alert.active) return false;
            
            const criteria = alert.criteria;
            let matches = true;

            if (criteria.type && newProperty.type !== criteria.type) {
                matches = false;
            }
            if (criteria.city && newProperty.city !== criteria.city) {
                matches = false;
            }
            if (criteria.minPrice && newProperty.price < criteria.minPrice) {
                matches = false;
            }
            if (criteria.maxPrice && newProperty.price > criteria.maxPrice) {
                matches = false;
            }

            return matches;
        });

        if (matchingAlerts.length > 0) {
            this.showAlertNotification(newProperty, matchingAlerts.length);
        }
    }

    showAlertNotification(property, count) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('عقار جديد يطابق بحثك!', {
                body: `${property.title} - ${this.formatPrice(property.price)} دج`,
                icon: property.images[0],
                tag: 'property-alert'
            });
        }
    }

    formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
}

// تهيئة الأنظمة
const favoritesManager = new FavoritesManager();
const comparisonManager = new ComparisonManager();
const advancedFilter = new AdvancedFilter();
const statisticsManager = new StatisticsManager();
const alertsManager = new AlertsManager();

// إضافة أزرار الميزات الجديدة
function initializeAdvancedFeatures() {
    // إضافة زر الإحصائيات
    const statsBtn = document.createElement('button');
    statsBtn.className = 'map-control-btn';
    statsBtn.title = 'إحصائيات السوق';
    statsBtn.innerHTML = '<i class="fas fa-chart-bar"></i>';
    statsBtn.onclick = () => {
        const stats = statisticsManager.calculateStatistics(properties);
        statisticsManager.displayStatistics(stats);
    };
    document.querySelector('.map-controls').appendChild(statsBtn);

    // طلب إذن الإشعارات
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// تصدير الوظائف للاستخدام العام
window.aqariAdvanced = {
    favorites: favoritesManager,
    comparison: comparisonManager,
    filter: advancedFilter,
    statistics: statisticsManager,
    alerts: alertsManager,
    search: null // سيتم تحديثه عند تحميل العقارات
};

// تهيئة عند تحميل الصفحة
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAdvancedFeatures);
} else {
    initializeAdvancedFeatures();
}

console.log('Advanced features loaded successfully');