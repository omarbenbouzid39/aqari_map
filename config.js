// ملف الإعدادات العامة للتطبيق

const CONFIG = {
    // إعدادات التطبيق
    app: {
        name: 'عقاري موب',
        version: '1.0.0',
        author: 'عمر بن بوزيد',
        description: 'منصة عقارية رقمية متطورة'
    },

    // إعدادات الخريطة
    map: {
        defaultCenter: [36.7538, 3.0588], // الجزائر العاصمة
        defaultZoom: 6,
        minZoom: 3,
        maxZoom: 19,
        tileProviders: {
            streets: {
                url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                attribution: '© OpenStreetMap contributors'
            },
            satellite: {
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                attribution: '© Esri'
            }
        }
    },

    // إعدادات البحث
    search: {
        minQueryLength: 2,
        maxSuggestions: 5,
        debounceDelay: 300, // milliseconds
        fuzzyThreshold: 0.5
    },

    // إعدادات الفلترة
    filters: {
        priceRange: {
            min: 0,
            max: 100000000,
            step: 1000000
        },
        areaRange: {
            min: 0,
            max: 1000,
            step: 10
        }
    },

    // إعدادات العقارات
    properties: {
        maxImages: 10,
        imageMaxSize: 5 * 1024 * 1024, // 5MB
        allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
        maxCompare: 3
    },

    // الولايات الجزائرية
    cities: {
        'الجزائر': { coords: [36.7538, 3.0588], wilaya: 16 },
        'وهران': { coords: [35.6969, -0.6331], wilaya: 31 },
        'قسنطينة': { coords: [36.3650, 6.6147], wilaya: 25 },
        'عنابة': { coords: [36.9000, 7.7667], wilaya: 23 },
        'سطيف': { coords: [36.1897, 5.4105], wilaya: 19 },
        'تلمسان': { coords: [34.8833, -1.3167], wilaya: 13 },
        'بجاية': { coords: [36.7525, 5.0899], wilaya: 6 },
        'باتنة': { coords: [35.5559, 6.1743], wilaya: 5 },
        'بسكرة': { coords: [34.8481, 5.7281], wilaya: 7 },
        'تبسة': { coords: [35.4020, 8.1207], wilaya: 12 },
        'ورقلة': { coords: [31.9496, 5.3250], wilaya: 30 },
        'غرداية': { coords: [32.4833, 3.6667], wilaya: 47 },
        'تيزي وزو': { coords: [36.7167, 4.0500], wilaya: 15 },
        'الشلف': { coords: [36.1650, 1.3347], wilaya: 2 },
        'البليدة': { coords: [36.4667, 2.8333], wilaya: 9 },
        'بومرداس': { coords: [36.7667, 3.4833], wilaya: 35 },
        'المدية': { coords: [36.2667, 2.7500], wilaya: 26 },
        'مستغانم': { coords: [35.9333, 0.0833], wilaya: 27 },
        'سكيكدة': { coords: [36.8667, 6.9000], wilaya: 21 },
        'جيجل': { coords: [36.8167, 5.7667], wilaya: 18 },
        'البويرة': { coords: [36.3667, 3.9000], wilaya: 10 },
        'تيارت': { coords: [35.3667, 1.3167], wilaya: 14 },
        'بشار': { coords: [31.6167, -2.2167], wilaya: 8 },
        'الأغواط': { coords: [33.8000, 2.8833], wilaya: 3 },
        'المسيلة': { coords: [35.7000, 4.5333], wilaya: 28 }
    },

    // أنواع العقارات
    propertyTypes: {
        apartment: { 
            ar: 'شقة', 
            icon: '🏢',
            color: '#667eea'
        },
        house: { 
            ar: 'منزل', 
            icon: '🏠',
            color: '#764ba2'
        },
        land: { 
            ar: 'أرض', 
            icon: '🌿',
            color: '#22c55e'
        },
        shop: { 
            ar: 'محل تجاري', 
            icon: '🏪',
            color: '#f59e0b'
        },
        villa: {
            ar: 'فيلا',
            icon: '🏰',
            color: '#ec4899'
        },
        office: {
            ar: 'مكتب',
            icon: '🏢',
            color: '#3b82f6'
        }
    },

    // أنواع المستخدمين
    userTypes: {
        buyer: {
            ar: 'مشتري',
            permissions: ['view', 'search', 'contact']
        },
        seller: {
            ar: 'بائع',
            permissions: ['view', 'search', 'contact', 'add', 'edit', 'delete']
        },
        agent: {
            ar: 'وسيط',
            permissions: ['view', 'search', 'contact', 'add', 'edit', 'delete', 'manage']
        },
        admin: {
            ar: 'مدير',
            permissions: ['all']
        }
    },

    // إعدادات التنبيهات
    notifications: {
        enabled: true,
        showDuration: 3000, // milliseconds
        position: 'top-right',
        types: {
            success: {
                icon: 'check-circle',
                color: '#22c55e'
            },
            error: {
                icon: 'times-circle',
                color: '#ef4444'
            },
            warning: {
                icon: 'exclamation-triangle',
                color: '#f59e0b'
            },
            info: {
                icon: 'info-circle',
                color: '#3b82f6'
            }
        }
    },

    // إعدادات الأداء
    performance: {
        lazyLoadImages: true,
        debounceSearch: true,
        cacheTimeout: 3600000, // 1 hour in milliseconds
        maxCacheSize: 50, // عدد العناصر
        enableServiceWorker: true
    },

    // إعدادات التواصل
    contact: {
        whatsappPrefix: '213', // كود الجزائر
        emailDomain: '@aqari-mob.dz',
        socialMedia: {
            facebook: 'https://facebook.com/aqarimob',
            instagram: 'https://instagram.com/aqarimob',
            twitter: 'https://twitter.com/aqarimob'
        }
    },

    // إعدادات الأمان
    security: {
        minPasswordLength: 8,
        requireStrongPassword: true,
        maxLoginAttempts: 5,
        lockoutDuration: 900000, // 15 minutes
        sessionTimeout: 7200000 // 2 hours
    },

    // إعدادات التحقق من الصحة
    validation: {
        phone: {
            pattern: /^(05|06|07)[0-9]{8}$/,
            message: 'رقم الهاتف يجب أن يبدأ بـ 05 أو 06 أو 07 ويتكون من 10 أرقام'
        },
        email: {
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'البريد الإلكتروني غير صحيح'
        },
        price: {
            min: 100000,
            max: 1000000000,
            message: 'السعر يجب أن يكون بين 100,000 و 1,000,000,000 دج'
        },
        area: {
            min: 10,
            max: 10000,
            message: 'المساحة يجب أن تكون بين 10 و 10,000 متر مربع'
        }
    },

    // إعدادات التخزين
    storage: {
        prefix: 'aqari_',
        keys: {
            properties: 'properties',
            users: 'users',
            currentUser: 'current_user',
            favorites: 'favorites',
            alerts: 'alerts',
            searches: 'recent_searches',
            settings: 'user_settings'
        }
    },

    // إعدادات الرسوم المتحركة
    animations: {
        duration: 300, // milliseconds
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        enabledOnMobile: true,
        reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
    },

    // إعدادات API (للتطوير المستقبلي)
    api: {
        baseUrl: 'https://api.aqari-mob.dz',
        timeout: 30000, // milliseconds
        retries: 3,
        endpoints: {
            properties: '/properties',
            users: '/users',
            auth: '/auth',
            search: '/search',
            upload: '/upload'
        }
    },

    // إعدادات التحليلات (للتطوير المستقبلي)
    analytics: {
        enabled: false,
        trackPageViews: true,
        trackEvents: true,
        trackErrors: true
    },

    // الإعدادات الافتراضية للعرض
    display: {
        propertiesPerPage: 20,
        cardLayout: 'grid', // 'grid' or 'list'
        sortBy: 'date', // 'date', 'price', 'area', 'rating'
        sortOrder: 'desc', // 'asc' or 'desc'
        showMap: true,
        mapPosition: 'background' // 'background' or 'side'
    },

    // رسائل النظام
    messages: {
        errors: {
            generic: 'حدث خطأ، يرجى المحاولة مرة أخرى',
            network: 'خطأ في الاتصال بالإنترنت',
            notFound: 'العنصر المطلوب غير موجود',
            unauthorized: 'يجب تسجيل الدخول أولاً',
            forbidden: 'ليس لديك صلاحية لهذه العملية',
            validation: 'يرجى التحقق من البيانات المدخلة'
        },
        success: {
            saved: 'تم الحفظ بنجاح',
            deleted: 'تم الحذف بنجاح',
            updated: 'تم التحديث بنجاح',
            login: 'تم تسجيل الدخول بنجاح',
            logout: 'تم تسجيل الخروج بنجاح'
        },
        confirmations: {
            delete: 'هل أنت متأكد من الحذف؟',
            logout: 'هل تريد تسجيل الخروج؟',
            unsavedChanges: 'لديك تغييرات غير محفوظة، هل تريد المتابعة؟'
        }
    }
};

// تصدير الإعدادات
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}

// دوال مساعدة للوصول للإعدادات
const getConfig = (path) => {
    return path.split('.').reduce((obj, key) => obj?.[key], CONFIG);
};

const setConfig = (path, value) => {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, key) => obj[key] = obj[key] || {}, CONFIG);
    target[lastKey] = value;
};

// تحميل الإعدادات المخصصة من التخزين المحلي
const loadUserSettings = () => {
    try {
        const stored = window.aqariData?.settings;
        if (stored) {
            Object.assign(CONFIG.display, stored.display || {});
            Object.assign(CONFIG.notifications, stored.notifications || {});
        }
    } catch (error) {
        console.error('Error loading user settings:', error);
    }
};

// حفظ الإعدادات المخصصة
const saveUserSettings = () => {
    try {
        if (!window.aqariData) {
            window.aqariData = {};
        }
        window.aqariData.settings = {
            display: CONFIG.display,
            notifications: CONFIG.notifications
        };
    } catch (error) {
        console.error('Error saving user settings:', error);
    }
};

// تحميل الإعدادات عند بدء التطبيق
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadUserSettings);
} else {
    loadUserSettings();
}

console.log('Configuration loaded successfully');
