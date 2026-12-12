import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import NotFound from './pages/NotFound'

function Placeholder({ title }: { title: string }) {
  return (
    <div className="container page-head">
      <h1 className="display">{title}</h1>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Placeholder title="Home" />} />
        <Route path="courses" element={<Placeholder title="Courses" />} />
        <Route path="projects" element={<Placeholder title="Projects" />} />
        <Route path="study" element={<Placeholder title="Study" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
