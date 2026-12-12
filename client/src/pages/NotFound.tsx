import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="container state">
      <h1 className="display" style={{ fontSize: 56, color: 'var(--ink)' }}>
        Page not found
      </h1>
      <p>
        <Link to="/" style={{ textDecoration: 'underline' }}>
          Back to the home page
        </Link>
      </p>
    </div>
  )
}
