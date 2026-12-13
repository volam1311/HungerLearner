import { Empty, LoadError, Loading } from '../components/Status'
import { fetchStudySubjects, formatScore, useAsync } from '../lib/content'
import type { StudySubject } from '../lib/supabase'

type Term = { key: string; year: number; semester: number; subjects: StudySubject[] }

// Subjects arrive sorted newest term first; group consecutive rows by term.
function groupByTerm(subjects: StudySubject[]): Term[] {
  const terms: Term[] = []
  for (const s of subjects) {
    const key = `${s.year}-${s.semester}`
    const last = terms.at(-1)
    if (last?.key === key) last.subjects.push(s)
    else terms.push({ key, year: s.year, semester: s.semester, subjects: [s] })
  }
  return terms
}

function SubjectRow({ subject }: { subject: StudySubject }) {
  const score = formatScore(subject.score)
  return (
    <li className="subject">
      <span className="label-accent subject-code">{subject.unit_code}</span>
      <div className="subject-body">
        <h3 className="display subject-name">{subject.name}</h3>
        {(subject.main_work || subject.project_url) && (
          <p>
            {subject.main_work}{' '}
            {subject.project_url && (
              <a className="link" href={subject.project_url} target="_blank" rel="noreferrer">
                See the project <span aria-hidden="true">→</span>
              </a>
            )}
          </p>
        )}
      </div>
      <div className="subject-meta">
        <span className="pill">{subject.area}</span>
        {score && <span className="subject-score">{score}</span>}
      </div>
    </li>
  )
}

export default function Study() {
  const { data, error, loading } = useAsync(fetchStudySubjects)

  return (
    <div className="container">
      <header className="page-head page-head-center">
        <span className="pill">Queensland University of Technology</span>
        <h1 className="display">
          What I've studied,
          <br />
          subject by subject.
        </h1>
        <p>
          Bachelor of IT (Computer Science, Data Science), 2025 – 2027. <br /> Every subject below is one I've completed,
          with the main piece of work I did in it.
        </p>
      </header>

      {loading && !data && <Loading />}
      {error && <LoadError message={error} />}
      {data && data.length === 0 && <Empty>No subjects added yet.</Empty>}
      {data &&
        groupByTerm(data).map((term) => (
          <section key={term.key} className="term">
            <div className="term-label">
              <h2 className="display">{term.year}</h2>
              <span className="eyebrow-plain">Semester {term.semester}</span>
            </div>
            <ul className="subject-list">
              {term.subjects.map((s) => (
                <SubjectRow key={s.id} subject={s} />
              ))}
            </ul>
          </section>
        ))}
    </div>
  )
}
