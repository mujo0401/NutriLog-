// Service Worker for NutriLog PWA
const CACHE_NAME = 'nutrilog-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  // Add other static assets
];

// API endpoints to cache
const API_CACHE_NAME = 'nutrilog-api-v1';
const CACHEABLE_APIS = [
  '/api/foods/search',
  '/api/nutrition',
  '/api/meals'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        // Force activation of new service worker
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Failed to cache static assets:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              // Remove old caches
              return cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME;
            })
            .map((cacheName) => {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        // Take control of all pages
        return self.clients.claim();
      })
  );
});

// Fetch event - handle requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle static assets and navigation
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(request)
          .then((response) => {
            // Cache successful responses
            if (response.status === 200) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(request, responseClone);
                });
            }
            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (request.mode === 'navigate') {
              return caches.match('/offline.html');
            }
          });
      })
  );
});

// Handle API requests with caching strategy
async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  // Check if this API endpoint should be cached
  const shouldCache = CACHEABLE_APIS.some(api => url.pathname.includes(api));
  
  if (!shouldCache) {
    // For non-cacheable APIs, just try network first
    try {
      return await fetch(request);
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Network unavailable' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  // Cache-first strategy for cacheable APIs
  try {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
      // Return cached response and update cache in background
      fetch(request)
        .then(async (response) => {
          if (response.status === 200) {
            const cache = await caches.open(API_CACHE_NAME);
            cache.put(request, response.clone());
          }
        })
        .catch(() => {
          // Ignore background update failures
        });
      
      return cachedResponse;
    }

    // No cache, fetch from network
    const response = await fetch(request);
    
    if (response.status === 200) {
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    // Network failed, try cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    return new Response(
      JSON.stringify({ error: 'Content unavailable offline' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'meal-sync') {
    event.waitUntil(syncOfflineMeals());
  } else if (event.tag === 'nutrition-sync') {
    event.waitUntil(syncOfflineNutrition());
  }
});

// Sync offline meal data when connection is restored
async function syncOfflineMeals() {
  try {
    const cache = await caches.open('offline-meals');
    const requests = await cache.keys();
    
    for (const request of requests) {
      const response = await cache.match(request);
      const mealData = await response.json();
      
      // Attempt to sync with server
      try {
        await fetch('/api/meals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mealData)
        });
        
        // Remove from offline cache after successful sync
        await cache.delete(request);
        console.log('Synced offline meal:', mealData.id);
      } catch (error) {
        console.error('Failed to sync meal:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
  }
}

// Sync offline nutrition data
async function syncOfflineNutrition() {
  // Similar implementation for nutrition data sync
  console.log('Syncing offline nutrition data...');
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);
  
  const options = {
    body: 'Don\'t forget to log your meal!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'log-meal',
        title: 'Log Meal',
        icon: '/icons/action-meal.png'
      },
      {
        action: 'view-dashboard',
        title: 'View Dashboard',
        icon: '/icons/action-dashboard.png'
      }
    ]
  };

  if (event.data) {
    const data = event.data.json();
    options.body = data.message || options.body;
    options.data = { ...options.data, ...data };
  }

  event.waitUntil(
    self.registration.showNotification('NutriLog Reminder', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();
  
  const action = event.action;
  let url = '/';
  
  switch (action) {
    case 'log-meal':
      url = '/meals/new';
      break;
    case 'view-dashboard':
      url = '/dashboard';
      break;
    default:
      url = '/';
      break;
  }
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then((clientList) => {
        // Check if app is already open
        for (const client of clientList) {
          if (client.url.includes(url) && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Open new window if app is not open
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

// Handle messages from main app
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CACHE_MEAL_OFFLINE') {
    // Store meal data for offline sync
    caches.open('offline-meals')
      .then((cache) => {
        const request = new Request(`/offline-meals/${Date.now()}`);
        const response = new Response(JSON.stringify(event.data.meal));
        return cache.put(request, response);
      });
  }
});
