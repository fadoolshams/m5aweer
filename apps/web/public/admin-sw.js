/* Service worker for the Makhawir Al Ain dashboard app (offline shell + faster loads). */
const CACHE = 'mk-admin-v2';
const SHELL = ['/admin', '/admin-icon-192.png', '/admin-icon-512.png', '/admin.webmanifest'];

self.addEventListener('install', event => {
	event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL).catch(() => undefined)));
	self.skipWaiting();
});

self.addEventListener('activate', event => {
	event.waitUntil(
		caches
			.keys()
			.then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
			.then(() => self.clients.claim()),
	);
});

self.addEventListener('fetch', event => {
	const request = event.request;
	const url = new URL(request.url);

	// Never cache API calls or non-GET requests — always live data.
	if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
		return;
	}

	event.respondWith(
		fetch(request)
			.then(response => {
				const copy = response.clone();
				caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => undefined);
				return response;
			})
			.catch(() => caches.match(request).then(cached => cached || caches.match('/admin'))),
	);
});
