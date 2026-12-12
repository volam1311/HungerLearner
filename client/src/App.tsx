import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Courses from './pages/Courses'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Projects from './pages/Projects'
import Study from './pages/Study'

export default function App() {
  return (
    <Routes>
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
