const CACHE_NAME = 'aqari-mob-v1.0';
const urlsToCache = [
  '/aqari_map/index.html',
  '/aqari_map/manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

// تثبيت Service Worker
self.addEventListener('install', event => {
  console.log('[SW] Installing Service Worker...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching app shell');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.error('[SW] Cache failed:', err))
  );
  self.skipWaiting();
});

// تفعيل Service Worker
self.addEventListener('activate', event => {
  console.log('[SW] Activating Service Worker...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// استراتيجية Cache First للموارد الثابتة
self.addEventListener('fetch', event => {
  // تجاهل طلبات غير HTTP/HTTPS
  if (!event.request.url.startsWith('http')) {
    return;
  }

  // استراتيجية مختلفة لأنواع مختلفة من الطلبات
  if (event.request.url.includes('/tiles/')) {
    // خرائط - Network First
    event.respondWith(networkFirstStrategy(event.request));
  } else if (event.request.url.includes('.jpg') || 
             event.request.url.includes('.png') || 
             event.request.url.includes('.svg')) {
    // صور - Cache First
    event.respondWith(cacheFirstStrategy(event.request));
  } else {
    // باقي الموارد - Network First مع Fallback
    event.respondWith(networkFirstWithFallback(event.request));
  }
});

// استراتيجية Cache First
function cacheFirstStrategy(request) {
  return caches.match(request)
    .then(response => {
      if (response) {
        return response;
      }
      return fetch(request).then(response => {
        // لا نقوم بالتخزين إذا لم يكن الرد صحيحاً
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME)
          .then(cache => {
            cache.put(request, responseToCache);
          });
        return response;
      });
    })
    .catch(() => {
      // إرجاع صورة افتراضية عند الفشل
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect fill="#f0f0f0" width="400" height="300"/><text x="200" y="150" font-size="24" text-anchor="middle" fill="#999">لا توجد صورة</text></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      );
    });
}

// استراتيجية Network First
function networkFirstStrategy(request) {
  return fetch(request)
    .then(response => {
      const responseToCache = response.clone();
      caches.open(CACHE_NAME)
        .then(cache => {
          cache.put(request, responseToCache);
        });
      return response;
    })
    .catch(() => {
      return caches.match(request);
    });
}

// استراتيجية Network First مع Fallback
function networkFirstWithFallback(request) {
  return fetch(request)
    .then(response => {
      if (response.status === 200) {
        const responseToCache = response.clone();
        caches.open(CACHE_NAME)
          .then(cache => {
            cache.put(request, responseToCache);
          });
      }
      return response;
    })
    .catch(() => {
      return caches.match(request)
        .then(response => {
          if (response) {
            return response;
          }
          // صفحة Offline بسيطة
          if (request.destination === 'document') {
            return caches.match('/aqari_map/index.html');
          }
        });
    });
}

// معالجة رسائل من الصفحة الرئيسية
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_URLS') {
    event.waitUntil(
      caches.open(CACHE_NAME)
        .then(cache => cache.addAll(event.data.urls))
    );
  }
});

// إشعارات Push (اختياري للمستقبل)
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'إشعار جديد من عقاري موب',
    icon: '/aqari_map/icon-192.png',
    badge: '/aqari_map/badge-72.png',
    vibrate: [200, 100, 200],
    dir: 'rtl',
    lang: 'ar',
    tag: 'aqari-notification',
    requireInteraction: false,
    actions: [
      { action: 'view', title: 'عرض' },
      { action: 'close', title: 'إغلاق' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('عقاري موب', options)
  );
});

// معالجة نقرات الإشعارات
self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/aqari_map/index.html')
    );
  }
});

// مزامنة البيانات في الخلفية
self.addEventListener('sync', event => {
  if (event.tag === 'sync-properties') {
    event.waitUntil(syncProperties());
  }
});

async function syncProperties() {
  // يمكن إضافة منطق المزامنة هنا
  console.log('[SW] Syncing properties...');
  return Promise.resolve();
}

console.log('[SW] Service Worker loaded successfully');
