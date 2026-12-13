import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { GITHUB_URL } from '../components/Layout'
import { fetchCourses, useAsync } from '../lib/content'

const TOOLS: { name: string; style: CSSProperties }[] = [
  { name: 'Python', style: { fontFamily: 'var(--font-display)', fontSize: 30 } },
  { name: 'R · SQL', style: { fontFamily: 'var(--font-mono)', letterSpacing: '0.2em' } },
  { name: 'React', style: { fontWeight: 600, fontSize: 26 } },
  { name: 'DuckDB', style: { fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 32 } },
  { name: 'DBT', style: { fontFamily: 'var(--font-mono)', letterSpacing: '0.3em' } },
  { name: 'airflow', style: { fontFamily: 'var(--font-mono)' } },
  { name: 'Docker', style: { fontWeight: 600, fontSize: 26 } },
  { name: 'Power BI', style: { fontFamily: 'var(--font-display)', fontSize: 32 } },
  { name: 'C / AVR', style: { fontFamily: 'var(--font-mono)', letterSpacing: '0.2em' } },
  { name: 'MATLAB', style: { letterSpacing: '0.25em', fontWeight: 500 } },
]

function NewCourseBadge() {
  const { data } = useAsync(fetchCourses)
  const newest = data?.filter((c) => c.status === 'live').at(-1)
  if (!newest) return <div className="hero-badge-space" />

  const content = (
    <>
      <span className="dot" aria-hidden="true" />
      New: {newest.title} is live <span aria-hidden="true">›</span>
    </>
  )
  return newest.site_url ? (
    <a className="hero-badge" href={newest.site_url} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    <Link className="hero-badge" to="/courses">
      {content}
    </Link>
  )
}

export default function Home() {
  return (
    <>
      <section className="container hero">
        <NewCourseBadge />
        <h1 className="display hero-title">
          Learn
          by working it out.
        </h1>
        <p className="hero-lede">
          Hi, I'm Lam - a computer science, data science student. I love sharing my knowledge and projects on what I have learnt across machine learning, AI, statistics, and web development.
        </p>
        <div className="hero-actions">
          <Link to="/courses" className="btn">
            Browse courses
          </Link>
          <a className="btn btn-outline" href={GITHUB_URL} target="_blank" rel="noreferrer">
            View my GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className="tools" aria-label="Tools I teach and use">
        <p className="tools-title">Tools I teach and use</p>
        <div className="marquee">
          <ul className="marquee-track">
            {[...TOOLS, ...TOOLS].map((tool, i) => (
              <li key={i} style={tool.style} aria-hidden={i >= TOOLS.length || undefined}>
                {tool.name}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
