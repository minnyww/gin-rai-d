import { Suspense, lazy } from 'react'
import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { HomePage } from '@/pages/HomePage'

const LazyAdminPage = lazy(() =>
  import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
)

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: '9999px',
            background: '#0D181C',
            color: '#FFFFFF',
            border: 'none',
            fontFamily: 'inherit',
            fontSize: '13px',
          },
        }}
      />
    </>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[#F3FAFA] text-sm text-muted-foreground">
          กำลังโหลด...
        </div>
      }
    >
      <LazyAdminPage />
    </Suspense>
  ),
})

const routeTree = rootRoute.addChildren([indexRoute, adminRoute])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
