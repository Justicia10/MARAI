/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

/** Semua file di folder build, relatif terhadap folder itu. */
function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? listFiles(full) : [full]
  })
}

/**
 * PWA tanpa dependensi tambahan: setelah build, isi daftar precache dan versi cache di dist/sw.js
 * dengan semua file hasil build. Versi berubah setiap isi build berubah, sehingga cache lama dibuang.
 */
function precacheManifest(): Plugin {
  let outDir = 'dist'
  return {
    name: 'marai-precache-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const swPath = join(outDir, 'sw.js')
      const files = listFiles(outDir)
        .map((f) => relative(outDir, f).split(sep).join('/'))
        .filter((f) => f !== 'sw.js')
        .sort()
      const hash = createHash('sha256')
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)))
      const urls = ['./', ...files.map((f) => `./${f}`)]
      const sw = readFileSync(swPath, 'utf8')
        .replace(/\/\*__PRECACHE__\*\/ \[[^\]]*\]/, JSON.stringify(urls))
        .replace("/*__VERSION__*/ 'dev'", JSON.stringify(hash.digest('hex').slice(0, 12)))
      writeFileSync(swPath, sw)
    },
  }
}

// SPA statis sepenuhnya di sisi klien: tanpa SSR dan tanpa fungsi server.
export default defineConfig({
  // Base relatif: build yang sama berjalan di GitHub Pages (/MARAI/) maupun di root domain.
  base: './',
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true, routeFileIgnorePattern: '__tests__' }),
    react(),
    tailwindcss(),
    precacheManifest(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
