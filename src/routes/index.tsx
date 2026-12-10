import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Mulai,
})

// Placeholder layar Mulai; UI dibangun setelah fondasi logika dan konten selesai.
function Mulai() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">MARAI — Main Bareng Raisa</h1>
      <p className="mt-2">Prototipe sedang disiapkan.</p>
    </main>
  )
}
