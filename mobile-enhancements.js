// تحسينات خاصة بالأجهزة المحمولة

(function() {
    'use strict';

    // كشف نوع الجهاز
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);

    // إضافة class للـ body
    if (isMobile) {
        document.documentElement.classList.add('is-mobile');
        if (isIOS) document.documentElement.classList.add('is-ios');
        if (isAndroid) document.documentElement.classList.add('is-android');
    }

    // تحسين Sidebar للموبايل
    function setupMobileSidebar() {
        if (!isMobile) return;

        const sidebar = document.getElementById('sidebar');
        const mobileToggle = document.querySelector('.mobile-toggle');
        
        if (!sidebar || !mobileToggle) return;

        let startY = 0;
        let currentY = 0;
        let isDragging = false;

        // السماح بالسحب لأعلى/أسفل
        sidebar.addEventListener('touchstart', function(e) {
            if (e.target.closest('.properties-list')) return;
            startY = e.touches[0].clientY;
            isDragging = true;
        }, { passive: true });

        sidebar.addEventListener('touchmove', function(e) {
            if (!isDragging) return;
            if (e.target.closest('.properties-list')) return;
            
            currentY = e.touches[0].clientY;
            const diff = currentY - startY;
            
            if (diff > 10 && sidebar.classList.contains('open')) {
                // السحب لأسفل للإغلاق
                e.preventDefault();
            }
        }, { passive: false });

        sidebar.addEventListener('touchend', function(e) {
            if (!isDragging) return;
            isDragging = false;
            
            const diff = currentY - startY;
            
            if (diff > 50 && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            } else if (diff < -50 && !sidebar.classList.contains('open')) {
                sidebar.classList.add('open');
            }
        });

        // Toggle عند النقر
        mobileToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });

        // إغلاق عند النقر على الخريطة
        document.getElementById('map').addEventListener('click', function() {
            if (sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        });
    }

    // منع الزووم المزدوج
    function preventDoubleZoom() {
        if (!isMobile) return;

        let lastTouchEnd = 0;
        document.addEventListener('touchend', function(e) {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
    }

    // تحسين أداء الخريطة على الموبايل
    function optimizeMapForMobile() {
        if (!isMobile) return;

        // الانتظار حتى يتم تحميل الخريطة
        const checkMap = setInterval(() => {
            if (window.map) {
                clearInterval(checkMap);
                
                // تقليل عدد الـ tiles المحملة
                if (isMobile) {
                    map.options.zoomSnap = 1;
                    map.options.zoomDelta = 1;
                }

                // تحسين التفاعل مع اللمس
                map.options.tapTolerance = 20;
                
                console.log('✓ تم تحسين الخريطة للموبايل');
            }
        }, 500);
    }

    // إصلاح مشكلة ارتفاع viewport على iOS
    function fixIOSViewportHeight() {
        if (!isIOS) return;

        const setVH = () => {
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        };

        setVH();
        window.addEventListener('resize', setVH);
        window.addEventListener('orientationchange', setVH);
    }

    // تحسين التمرير على الموبايل
    function improveScrolling() {
        if (!isMobile) return;

        const scrollableElements = document.querySelectorAll('.properties-list, .modal-content, .sidebar');
        
        scrollableElements.forEach(element => {
            element.style.webkitOverflowScrolling = 'touch';
        });
    }

    // تحسين الأداء عند التمرير
    function optimizeScrollPerformance() {
        if (!isMobile) return;

        let ticking = false;
        const sidebar = document.getElementById('sidebar');

        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(function() {
                    // هنا يمكن إضافة منطق التمرير
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // إخفاء شريط العنوان عند التمرير (للمتصفحات المحمولة)
    function hideAddressBarOnScroll() {
        if (!isMobile) return;

        window.addEventListener('load', function() {
            setTimeout(function() {
                window.scrollTo(0, 1);
            }, 0);
        });
    }

    // تحسين استجابة النقرات
    function improveTapResponse() {
        if (!isMobile) return;

        // إضافة ردود فعل بصرية فورية
        const interactiveElements = document.querySelectorAll('.btn, .property-card, .map-control-btn');
        
        interactiveElements.forEach(element => {
            element.addEventListener('touchstart', function() {
                this.style.opacity = '0.7';
            }, { passive: true });

            element.addEventListener('touchend', function() {
                this.style.opacity = '1';
            }, { passive: true });

            element.addEventListener('touchcancel', function() {
                this.style.opacity = '1';
            }, { passive: true });
        });
    }

    // كشف اتجاه الشاشة
    function handleOrientationChange() {
        if (!isMobile) return;

        const updateOrientation = () => {
            const isLandscape = window.innerWidth > window.innerHeight;
            
            if (isLandscape) {
                document.documentElement.classList.add('is-landscape');
                document.documentElement.classList.remove('is-portrait');
            } else {
                document.documentElement.classList.add('is-portrait');
                document.documentElement.classList.remove('is-landscape');
            }

            // إعادة تحجيم الخريطة
            if (window.map) {
                setTimeout(() => {
                    map.invalidateSize();
                }, 100);
            }
        };

        updateOrientation();
        window.addEventListener('orientationchange', updateOrientation);
        window.addEventListener('resize', updateOrientation);
    }

    // تحسين النماذج للموبايل
    function optimizeFormsForMobile() {
        if (!isMobile) return;

        // إضافة autocomplete المناسب
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.setAttribute('autocomplete', 'email');
            input.setAttribute('inputmode', 'email');
        });

        const phoneInputs = document.querySelectorAll('input[type="tel"]');
        phoneInputs.forEach(input => {
            input.setAttribute('autocomplete', 'tel');
            input.setAttribute('inputmode', 'tel');
        });

        const numberInputs = document.querySelectorAll('input[type="number"]');
        numberInputs.forEach(input => {
            input.setAttribute('inputmode', 'numeric');
        });

        // منع zoom عند focus على inputs
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                if (isIOS) {
                    // حل مؤقت لمنع الزووم على iOS
                    const viewport = document.querySelector('meta[name=viewport]');
                    viewport.setAttribute('content', 
                        'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
                }
            });

            input.addEventListener('blur', function() {
                if (isIOS) {
                    const viewport = document.querySelector('meta[name=viewport]');
                    viewport.setAttribute('content', 
                        'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes');
                }
            });
        });
    }

    // تحسين Modal للموبايل
    function optimizeModalsForMobile() {
        if (!isMobile) return;

        const modals = document.querySelectorAll('.modal');
        
        modals.forEach(modal => {
            modal.addEventListener('touchmove', function(e) {
                const modalContent = this.querySelector('.modal-content');
                
                // السماح بالتمرير داخل المحتوى فقط
                if (!modalContent.contains(e.target)) {
                    e.preventDefault();
                }
            }, { passive: false });
        });
    }

    // إضافة مؤشر التحميل
    function showLoadingIndicator() {
        if (!isMobile) return;

        const style = document.createElement('style');
        style.textContent = `
            .mobile-loading {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 255, 255, 0.95);
                padding: 2rem;
                border-radius: 15px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.3);
                z-index: 9999;
                display: none;
            }
            .mobile-loading.show {
                display: block;
            }
            .mobile-loading .spinner {
                width: 50px;
                height: 50px;
                border: 5px solid #f3f3f3;
                border-top: 5px solid #667eea;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }

    // تحسين أداء الصور
    function optimizeImages() {
        if (!isMobile) return;

        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            img.loading = 'lazy';
            
            // ضغط الصور للموبايل
            if (img.src && img.src.includes('unsplash')) {
                const url = new URL(img.src);
                url.searchParams.set('w', '600');
                url.searchParams.set('q', '75');
                img.src = url.toString();
            }
        });
    }

    // كشف اتصال الإنترنت البطيء
    function detectSlowConnection() {
        if (!isMobile) return;
        
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
                console.warn('⚠️ اتصال إنترنت بطيء تم كشفه');
                
                // تقليل جودة الخريطة
                if (window.map) {
                    map.options.preferCanvas = true;
                }
            }
        }
    }

    // تفعيل وضع Standalone (عند تثبيت PWA)
    function detectStandaloneMode() {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
            || window.navigator.standalone 
            || document.referrer.includes('android-app://');

        if (isStandalone) {
            document.documentElement.classList.add('is-standalone');
            console.log('✓ التطبيق يعمل في وضع Standalone');
        }
    }

    // التهيئة الرئيسية
    function init() {
        console.log('🚀 تفعيل تحسينات الموبايل...');
        
        setupMobileSidebar();
        preventDoubleZoom();
        optimizeMapForMobile();
        fixIOSViewportHeight();
        improveScrolling();
        optimizeScrollPerformance();
        hideAddressBarOnScroll();
        improveTapResponse();
        handleOrientationChange();
        optimizeFormsForMobile();
        optimizeModalsForMobile();
        showLoadingIndicator();
        optimizeImages();
        detectSlowConnection();
        detectStandaloneMode();

        console.log('✓ تم تفعيل جميع تحسينات الموبايل');
    }

    // تشغيل التهيئة عند تحميل الصفحة
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // تصدير بعض الدوال للاستخدام العام
    window.mobileEnhancements = {
        isMobile,
        isIOS,
        isAndroid,
        refreshMap: () => {
            if (window.map) {
                map.invalidateSize();
            }
        }
    };

})();

console.log('✓ Mobile enhancements loaded successfully');
