import { Link, NavLink, Outlet } from 'react-router'

export const GITHUB_URL = 'https://github.com/volam1311'

const NAV = [
  { to: '/courses', label: 'Courses' },
  { to: '/projects', label: 'Projects' },
  { to: '/study', label: 'Study' },
]

export function BrandMark() {
  return (
    <svg viewBox="0 0 20 22" aria-hidden="true" fill="currentColor">
      <circle cx="10" cy="5" r="4.5" />
      <rect x="1" y="11" width="18" height="4.5" rx="2.25" />
      <rect x="1" y="17" width="18" height="4.5" rx="2.25" />
    </svg>
  )
}

export default function Layout() {
  return (
    <>
      <header className="container site-header">
        <Link to="/" className="brand">
          <BrandMark />
          Lam
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <a className="text-link" href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <Link to="/courses" className="btn">
            Start learning
          </Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
