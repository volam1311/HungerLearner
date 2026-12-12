import { Empty, LoadError, Loading } from '../components/Status'
import { COURSE_STATUS_LABEL, fetchCourses, pad2, useAsync } from '../lib/content'
import type { Course } from '../lib/supabase'

const STATS = [
  ['weeks', 'weeks'],
  ['lectures', 'lectures'],
  ['labs', 'labs'],
  ['projects', 'projects'],
] as const

function CourseCard({ course, index }: { course: Course; index: number }) {
  return (
    <article className="card course-card">
      <div className="course-card-top">
        <span className="label-accent">
          {pad2(index + 1)} · {course.topic}
        </span>
        <span className={course.status === 'live' ? 'pill pill-live' : 'pill'}>
          {COURSE_STATUS_LABEL[course.status] ?? course.status}
        </span>
      </div>
      <h2 className="display course-title">{course.title}</h2>
      {course.description && <p className="course-desc">{course.description}</p>}
      <dl className="course-stats">
        {STATS.map(([key, label]) => (
          <div key={key}>
            <dt className="display">{course[key] ?? '—'}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      {course.site_url ? (
        <a className="btn btn-block" href={course.site_url} target="_blank" rel="noreferrer">
          Open course <span aria-hidden="true">↗</span>
        </a>
      ) : (
        <button className="btn btn-block" disabled>
          Coming soon
        </button>
      )}
    </article>
  )
}

export default function Courses() {
  const { data, error, loading } = useAsync(fetchCourses)

  return (
    <div className="container">
      <header className="page-head">
        <div>
          <span className="eyebrow">The courses</span>
          <h1 className="display">
            Courses I've built,
            <br />
            <span className="soft">each one a full site.</span>
          </h1>
        </div>
        <p>
          Every course lives on its own site, with weekly lectures, labs and challenges. Start with
          the newest, or pick a topic.
        </p>
      </header>

      {loading && !data && <Loading />}
      {error && <LoadError message={error} />}
      {data && data.length === 0 && <Empty>No courses published yet.</Empty>}
      {data && data.length > 0 && (
        <div className="course-grid">
          {data.map((course, i) => (
            <CourseCard key={course.id} course={course} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
