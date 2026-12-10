import { Outlet, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <div className="min-h-dvh bg-white font-sans text-ink">
      <Outlet />
    </div>
  ),
})
