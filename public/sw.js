/*
 * Service worker MARAI: membuat aplikasi tetap bisa dibuka tanpa internet setelah kunjungan pertama.
 * - Semua file hasil build disimpan di cache saat pemasangan.
 * - Halaman (index.html): jaringan dulu, cadangan dari cache bila luring.
 * - Aset lain dari asal yang sama: cache dulu (nama file aset Vite memuat hash, jadi aman).
 * Tidak ada permintaan ke pihak ketiga dan tidak ada data pengguna yang dikirim atau disimpan di sini;
 * kemajuan tetap hanya di localStorage.
 */
// Diisi saat build oleh plugin `precacheManifest` di vite.config.ts: semua file hasil build,
// sehingga setiap layar (termasuk potongan kode yang belum dibuka) tersedia luring.
const PRECACHE = /*__PRECACHE__*/ ['./', './index.html', './manifest.webmanifest']
const CACHE = 'marai-' + /*__VERSION__*/ 'dev'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('./index.html', copy))
          return res
        })
        .catch(() => caches.match('./index.html', { ignoreVary: true })),
    )
    return
  }

  event.respondWith(
    // ignoreVary: skrip modul mengirim header Origin, sedangkan isi cache disimpan tanpa header itu.
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})
