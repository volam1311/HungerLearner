import { Empty, LoadError, Loading } from '../components/Status'
import { fetchProjects, useAsync } from '../lib/content'
import type { Project } from '../lib/supabase'

// Three landscape palettes from the mockup, rotated across cards.
const PALETTES = [
  { sky: ['#cfd6d0', '#f2d89a', '#e9a35c'], hills: ['#d99a8c', '#c27a78', '#5a3442'] },
  { sky: ['#e9e3da', '#f0cdb8', '#e2a99a'], hills: ['#d8aaa6', '#a87c86', '#5c4a63'] },
  { sky: ['#a9b6c6', '#c9cbbf', '#9fa678'], hills: ['#9ba771', '#6f7f45', '#2f3a22'] },
]

function Landscape({ index }: { index: number }) {
  const p = PALETTES[index % PALETTES.length]
  const id = `sky-${index}`
  return (
    <svg className="thumb-art" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="0.45" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id})`} />
      <path d="M0 225 L50 205 L95 220 L150 195 L205 215 L255 190 L310 212 L360 195 L400 210 V300 H0Z" fill={p.hills[0]} opacity="0.8" />
      <path d="M0 245 L60 230 L120 248 L180 228 L240 246 L300 226 L360 244 L400 235 V300 H0Z" fill={p.hills[1]} opacity="0.9" />
      <path d="M0 280 L70 262 L130 274 L200 252 L270 272 L330 258 L400 270 V300 H0Z" fill={p.hills[2]} />
    </svg>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const thumb = (
    <>
      <Landscape index={index} />
      {project.tag && <span className="pill thumb-tag">{project.tag}</span>}
      {project.demo_url && (
        <span className="play" aria-hidden="true">
          <svg viewBox="0 0 12 14" width="12" height="14">
            <path d="M0 0 L12 7 L0 14Z" fill="currentColor" />
          </svg>
        </span>
      )}
    </>
  )

  return (
    <article className="project-card">
      {project.demo_url ? (
        <a
          className="thumb"
          href={project.demo_url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Watch the ${project.title} demo video`}
        >
          {thumb}
        </a>
      ) : (
        <div className="thumb">{thumb}</div>
      )}
      <h2 className="project-title">{project.title}</h2>
      {project.description && <p className="project-desc">{project.description}</p>}
      {project.github_url && (
        <a className="link" href={project.github_url} target="_blank" rel="noreferrer">
          View on GitHub <span aria-hidden="true">↗</span>
        </a>
      )}
    </article>
  )
}

export default function Projects() {
  const { data, error, loading } = useAsync(fetchProjects)

  return (
    <div className="container">
      <header className="page-head page-head-center">
        <span className="eyebrow">Projects</span>
        <h1 className="display">
          Things I've built,
          <br />
          <span className="soft">and how they work.</span>
        </h1>
      </header>

      {loading && !data && <Loading />}
      {error && <LoadError message={error} />}
      {data && data.length === 0 && <Empty>No projects yet.</Empty>}
      {data && data.length > 0 && (
        <div className="project-grid">
          {data.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
