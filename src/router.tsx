import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { HomePage } from '@/pages/HomePage'
import { AdminPage } from '@/pages/AdminPage'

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
  component: AdminPage,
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
