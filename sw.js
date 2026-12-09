const APP_PREFIX = 'DailyDocket_';
const VERSION = 'version_085';
const CACHE_NAME = APP_PREFIX + VERSION;

const URLS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './check.svg',
  './utils.js',
  './preferences.js',
  './PreferencesModal.js',
  './task.js',
  './timer.js',
  './AppHub.js',
  './OverlayComponent.js',
  './StickyNote.js',
  './Calendar.js',
  './CalendarView.js',
  './DatePicker.js',
  './DigitalClock.js',
  './input-text.js',
  './date.js',
  './toast.js',
  './TaskCounter.js',
  './AlertComponent.js',
  './PopUpInfo.js',
  './TaskDueDate.js',
  './ContextualMenu.js',
  './WorkspacesModal.js',
  './TaskDescription.js',
  './StatsModal.js',
  './FilterBar.js',
  './ScratchpadModal.js',
  './FocusModal.js',
  './GlobalOverviewModal.js',
  './script.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keyList => {
      return Promise.all(
        keyList.map(key => {
          if (key !== CACHE_NAME && (key.startsWith(APP_PREFIX) || key === 'runtime')) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.ok && response.type === 'basic') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then(cachedResponse => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
