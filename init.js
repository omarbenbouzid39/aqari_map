// سكريبت تهيئة النظام الكامل

(function() {
    'use strict';

    // التحقق من دعم المتصفح للميزات المطلوبة
    function checkBrowserSupport() {
        const features = {
            localStorage: typeof(Storage) !== "undefined",
            geolocation: 'geolocation' in navigator,
            serviceWorker: 'serviceWorker' in navigator,
            notifications: 'Notification' in window
        };

        const unsupported = Object.entries(features)
            .filter(([key, value]) => !value)
            .map(([key]) => key);

        if (unsupported.length > 0) {
            console.warn('بعض الميزات غير مدعومة:', unsupported);
        }

        return features;
    }

    // تهيئة قاعدة البيانات
    function initializeDatabase() {
        if (!window.aqariData) {
            window.aqariData = {
                properties: [],
                users: [],
                currentUser: null,
                favorites: [],
                alerts: [],
                recentSearches: [],
                comparisons: [],
                settings: {
                    theme: 'light',
                    language: 'ar',
                    mapView: 'streets',
                    notifications: true
                },
                metadata: {
                    version: '1.0.0',
                    lastUpdated: new Date().toISOString(),
                    installDate: new Date().toISOString()
                }
            };
        }
    }

    // تحميل البيانات التجريبية
    function loadSampleData() {
        if (!window.aqariData.properties || window.aqariData.properties.length === 0) {
            const sampleProperties = [
                {
                    id: 1,
                    title: 'شقة راقية في وسط الجزائر',
                    type: 'apartment',
                    price: 15000000,
                    area: 120,
                    city: 'الجزائر',
                    description: 'شقة من 4 غرف في موقع متميز بوسط العاصمة، قريبة من جميع الخدمات',
                    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'],
                    location: [36.7538, 3.0588],
                    seller: {
                        name: 'أحمد بن علي',
                        phone: '0555123456',
                        email: 'ahmed@example.com'
                    },
                    rating: 4.5,
                    date: '2024-01-15',
                    features: ['مصعد', 'موقف سيارات', 'حديقة']
                },
                {
                    id: 2,
                    title: 'منزل عائلي في وهران',
                    type: 'house',
                    price: 25000000,
                    area: 200,
                    city: 'وهران',
                    description: 'منزل واسع مع حديقة، مثالي للعائلات الكبيرة',
                    images: ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400'],
                    location: [35.6969, -0.6331],
                    seller: {
                        name: 'فاطمة خالد',
                        phone: '0666789123',
                        email: 'fatima@example.com'
                    },
                    rating: 4.8,
                    date: '2024-01-10',
                    features: ['حديقة', '3 طوابق', 'مرآب']
                },
                {
                    id: 3,
                    title: 'أرض للبناء في سطيف',
                    type: 'land',
                    price: 8000000,
                    area: 500,
                    city: 'سطيف',
                    description: 'أرض في منطقة هادئة، مناسبة لبناء منزل العائلة',
                    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400'],
                    location: [36.1897, 5.4105],
                    seller: {
                        name: 'محمد رشيد',
                        phone: '0777456789',
                        email: 'mohamed@example.com'
                    },
                    rating: 4.2,
                    date: '2024-01-08',
                    features: ['سند ملكية', 'مرافق متوفرة']
                },
                {
                    id: 4,
                    title: 'محل تجاري في قسنطينة',
                    type: 'shop',
                    price: 12000000,
                    area: 80,
                    city: 'قسنطينة',
                    description: 'محل في شارع تجاري رئيسي، فرصة استثمارية ممتازة',
                    images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'],
                    location: [36.3650, 6.6147],
                    seller: {
                        name: 'سارة بوعلام',
                        phone: '0888321654',
                        email: 'sara@example.com'
                    },
                    rating: 4.6,
                    date: '2024-01-05',
                    features: ['واجهة زجاجية', 'مكيف', 'إنترنت']
                },
                {
                    id: 5,
                    title: 'فيلا فاخرة في عنابة',
                    type: 'house',
                    price: 35000000,
                    area: 300,
                    city: 'عنابة',
                    description: 'فيلا فاخرة مع إطلالة على البحر، تشطيب راقي',
                    images: ['https://images.unsplash.com/photo-1613977257363-707ba9348227?w=400'],
                    location: [36.9000, 7.7667],
                    seller: {
                        name: 'كريم الدين',
                        phone: '0999654321',
                        email: 'karim@example.com'
                    },
                    rating: 4.9,
                    date: '2024-01-12',
                    features: ['مسبح', 'حديقة كبيرة', 'إطلالة بحرية']
                }
            ];

            window.aqariData.properties = sampleProperties;
            console.log('✓ تم تحميل البيانات التجريبية');
        }
    }

    // تسجيل Service Worker
    async function registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/aqari_map/sw.js');
                console.log('✓ Service Worker مسجل بنجاح');
                
                // التحقق من التحديثات
                registration.addEventListener('updatefound', () => {
                    console.log('تحديث جديد متاح...');
                });
            } catch (error) {
                console.warn('فشل تسجيل Service Worker:', error);
            }
        }
    }

    // طلب إذن الإشعارات
    async function requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            try {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                    console.log('✓ تم منح إذن الإشعارات');
                }
            } catch (error) {
                console.warn('فشل طلب إذن الإشعارات:', error);
            }
        }
    }

    // إعداد معالجات الأخطاء العامة
    function setupErrorHandlers() {
        window.addEventListener('error', (event) => {
            console.error('خطأ عام:', event.error);
            // يمكن إضافة تسجيل الأخطاء هنا
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Promise غير معالج:', event.reason);
        });
    }

    // إعداد مراقب الاتصال بالإنترنت
    function setupOnlineMonitor() {
        window.addEventListener('online', () => {
            console.log('✓ الاتصال بالإنترنت متوفر');
            if (window.Utils) {
                Utils.showNotification('تم الاتصال بالإنترنت', 'success');
            }
        });

        window.addEventListener('offline', () => {
            console.log('⚠ لا يوجد اتصال بالإنترنت');
            if (window.Utils) {
                Utils.showNotification('أنت غير متصل بالإنترنت', 'warning');
            }
        });
    }

    // إعداد تتبع الأداء
    function setupPerformanceMonitoring() {
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        console.log(`⏱ ${entry.name}: ${entry.duration.toFixed(2)}ms`);
                    }
                });
                observer.observe({ entryTypes: ['measure'] });
            } catch (error) {
                console.warn('فشل إعداد مراقب الأداء:', error);
            }
        }
    }

    // تحسين الأداء
    function optimizePerformance() {
        // تحميل الصور بشكل كسول
        if ('loading' in HTMLImageElement.prototype) {
            const images = document.querySelectorAll('img[loading="lazy"]');
            console.log(`✓ ${images.length} صورة سيتم تحميلها بشكل كسول`);
        }

        // تقليل إعادة الرسم
        if (CSS.supports('content-visibility', 'auto')) {
            document.documentElement.style.setProperty('--content-visibility', 'auto');
        }
    }

    // إعداد اختصارات لوحة المفاتيح
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K للبحث
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('mapSearchInput');
                if (searchInput) {
                    searchInput.focus();
                }
            }

            // ESC لإغلاق النوافذ المنبثقة
            if (e.key === 'Escape') {
                const modals = document.querySelectorAll('.modal');
                modals.forEach(modal => {
                    if (modal.style.display === 'flex') {
                        modal.style.display = 'none';
                    }
                });
            }
        });
    }

    // تتبع نشاط المستخدم
    function trackUserActivity() {
        let lastActivity = Date.now();
        const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];

        activityEvents.forEach(event => {
            document.addEventListener(event, () => {
                lastActivity = Date.now();
            }, { passive: true });
        });

        // التحقق من عدم النشاط كل دقيقة
        setInterval(() => {
            const inactiveTime = Date.now() - lastActivity;
            if (inactiveTime > 30 * 60 * 1000) { // 30 دقيقة
                console.log('⚠ المستخدم غير نشط لمدة 30 دقيقة');
                // يمكن إضافة إجراءات مثل حفظ البيانات
            }
        }, 60000);
    }

    // إعداد وضع المطور
    function setupDeveloperMode() {
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            window.DEV_MODE = true;
            console.log('🔧 وضع المطور مفعّل');

            // إضافة أدوات المطور
            window.aqariDevTools = {
                clearData: () => {
                    if (window.db) {
                        db.clearAll();
                        console.log('✓ تم مسح جميع البيانات');
                    }
                },
                loadSampleData: () => {
                    loadSampleData();
                    console.log('✓ تم تحميل البيانات التجريبية');
                },
                exportData: () => {
                    if (window.db) {
                        const data = db.exportData();
                        console.log(data);
                        return data;
                    }
                },
                stats: () => {
                    if (window.db) {
                        return db.getStatistics();
                    }
                }
            };

            console.log('استخدم window.aqariDevTools للوصول لأدوات المطور');
        }
    }

    // رسالة الترحيب
    function showWelcomeMessage() {
        console.log(`
╔═══════════════════════════════════════════╗
║                                           ║
║         🏠 عقاري موب - Demo               ║
║                                           ║
║    منصة عقارية رقمية متطورة               ║
║                                           ║
║    الإصدار: 1.0.0                        ║
║    المطور: عمر بن بوزيد                   ║
║                                           ║
╚═══════════════════════════════════════════╝
        `);
    }

    // التهيئة الرئيسية
    async function initialize() {
        console.log('⏳ جاري تهيئة النظام...');

        showWelcomeMessage();

        const features = checkBrowserSupport();
        console.log('✓ التحقق من دعم المتصفح');

        initializeDatabase();
        console.log('✓ تهيئة قاعدة البيانات');

        loadSampleData();
        console.log('✓ تحميل البيانات');

        setupErrorHandlers();
        console.log('✓ إعداد معالجات الأخطاء');

        setupOnlineMonitor();
        console.log('✓ إعداد مراقب الاتصال');

        setupKeyboardShortcuts();
        console.log('✓ إعداد اختصارات لوحة المفاتيح');

        optimizePerformance();
        console.log('✓ تحسين الأداء');

        trackUserActivity();
        console.log('✓ تتبع نشاط المستخدم');

        setupDeveloperMode();
        setupPerformanceMonitoring();

        // تسجيل Service Worker (بشكل غير متزامن)
        if (features.serviceWorker) {
            registerServiceWorker();
        }

        // طلب إذن الإشعارات (بعد 5 ثواني)
        if (features.notifications) {
            setTimeout(() => {
                requestNotificationPermission();
            }, 5000);
        }

        console.log('✓ اكتمال التهيئة بنجاح!');
        
        // إطلاق حدث مخصص للإشارة إلى اكتمال التهيئة
        window.dispatchEvent(new CustomEvent('aqariInitialized', {
            detail: { 
                version: '1.0.0',
                features: features,
                timestamp: new Date().toISOString()
            }
        }));
    }

    // تشغيل التهيئة عند تحميل الصفحة
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

    // تصدير دالة التهيئة للاستخدام اليدوي
    window.initializeAqariMob = initialize;

})();

// إضافة بعض الأدوات المساعدة العامة
window.aqariUtils = {
    // معلومات عن النظام
    getSystemInfo: () => {
        return {
            version: window.aqariData?.metadata?.version || '1.0.0',
            propertiesCount: window.aqariData?.properties?.length || 0,
            usersCount: window.aqariData?.users?.length || 0,
            isOnline: navigator.onLine,
            deviceInfo: window.Utils?.getDeviceInfo(),
            lastUpdated: window.aqariData?.metadata?.lastUpdated
        };
    },

    // إعادة تحميل البيانات
    reload: () => {
        window.location.reload();
    },

    // نسخة احتياطية سريعة
    quickBackup: () => {
        if (window.db) {
            db.backup();
            console.log('✓ تم إنشاء نسخة احتياطية');
        }
    },

    // استعادة البيانات الافتراضية
    resetToDefaults: () => {
        if (confirm('هل أنت متأكد من إعادة تعيين جميع البيانات؟')) {
            if (window.db) {
                db.clearAll();
                window.location.reload();
            }
        }
    }
};

console.log('✓ نظام عقاري موب جاهز للاستخدام');
