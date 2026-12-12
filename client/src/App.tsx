import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Courses from './pages/Courses'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Projects from './pages/Projects'
import Study from './pages/Study'

// The admin page lives at a hard-to-guess path taken from VITE_ADMIN_PATH and is
// loaded as a separate chunk. This is obscurity only: RLS is what protects writes.
const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH?.trim().replace(/^\/+|\/+$/g, '')
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      {ADMIN_PATH && (
        <Route
          path={ADMIN_PATH}
          element={
            <Suspense fallback={<p className="state">Loading…</p>}>
              <AdminApp />
            </Suspense>
          }
        />
      )}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="projects" element={<Projects />} />
        <Route path="study" element={<Study />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
