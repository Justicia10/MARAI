import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createHashHistory, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { JourneyProvider } from './state/journey'
import { SettingsProvider } from './state/settings'
import { isNativeApp } from './lib/platform'
import './index.css'

// Hash history: tautan langsung tetap berfungsi di hosting statis (GitHub Pages) tanpa server.
const router = createRouter({ routeTree, history: createHashHistory(), scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Elemen #root tidak ditemukan')

createRoot(rootElement).render(
  <StrictMode>
    <SettingsProvider>
      <JourneyProvider>
        <RouterProvider router={router} />
      </JourneyProvider>
    </SettingsProvider>
  </StrictMode>,
)

// PWA: service worker hanya di build produksi, agar server pengembangan tidak tersimpan di cache.
// Di aplikasi Android (Capacitor) semua file sudah ada di dalam APK; service worker tidak diperlukan.
if (import.meta.env.PROD && !isNativeApp() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Gagal mendaftar (mis. mode privat) tidak menghalangi permainan.
    })
  })
}
