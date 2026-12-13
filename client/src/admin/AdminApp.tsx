import type { Session } from '@supabase/supabase-js'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { BrandMark } from '../components/Layout'
import { useAsync } from '../lib/content'
import { supabase } from '../lib/supabase'
import './admin.css'
import { courseEntity, projectEntity, studyEntity } from './config'
import EntityManager from './EntityManager'

// Keep the admin page out of search engines.
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const prevTitle = document.title
    document.title = 'Admin · HungerLearner'
    return () => {
      meta.remove()
      document.title = prevTitle
    }
  }, [])
}

function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return session
}

function AdminHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="admin-header">
      <span className="brand">
        <BrandMark />
        Lam <span className="pill">Admin</span>
      </span>
      <nav className="header-actions">
        <Link className="text-link" to="/">
          View main page
        </Link>
        <Link className="text-link" to="/study">
          View study page
        </Link>
        {signedIn && (
          <button className="btn btn-outline" type="button" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        )}
      </nav>
    </header>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setError(error.message)
  }

  return (
    <form className="card admin-login" onSubmit={submit}>
      <h1 className="display">Sign in</h1>
      <label className="field">
        <span>Email</span>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="field">
        <span>Password</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && (
        <p className="form-message error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-block" type="submit" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}

async function checkIsAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_admin')
  if (error) throw error
  return data === true
}

const TABS = [courseEntity, studyEntity, projectEntity] as const
type TabKey = (typeof TABS)[number]['key']

function Dashboard() {
  const [tab, setTab] = useState<TabKey>('courses')
  const courses = useAsync(courseEntity.load)
  const study = useAsync(studyEntity.load)
  const projects = useAsync(projectEntity.load)
  const counts: Record<TabKey, number | undefined> = {
    courses: courses.data?.length,
    study: study.data?.length,
    projects: projects.data?.length,
  }
  const error = courses.error ?? study.error ?? projects.error

  return (
    <>
      <div className="admin-intro">
        <div>
          <span className="eyebrow">Admin</span>
          <h1 className="display">Manage your site</h1>
          <p>Add courses, subjects you've studied and new projects.</p>
        </div>
        <div className="tabs" role="tablist" aria-label="Content type">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              className={tab === t.key ? 'tab active' : 'tab'}
              onClick={() => setTab(t.key)}
            >
              {t.tabLabel} <span className="count">{counts[t.key] ?? '–'}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="form-message error" role="alert">
          Couldn't load content: {error}
        </p>
      )}

      {tab === 'courses' && (
        <EntityManager key="courses" entity={courseEntity} items={courses.data ?? []} onChanged={courses.reload} />
      )}
      {tab === 'study' && (
        <EntityManager key="study" entity={studyEntity} items={study.data ?? []} onChanged={study.reload} />
      )}
      {tab === 'projects' && (
        <EntityManager key="projects" entity={projectEntity} items={projects.data ?? []} onChanged={projects.reload} />
      )}
    </>
  )
}

function AdminGate() {
  const { data: isAdmin, error, loading } = useAsync(checkIsAdmin)
  if (loading) return <p className="state">Checking access…</p>
  if (error) return <p className="state state-error">Couldn't check access: {error}</p>
  if (!isAdmin)
    return (
      <div className="card admin-login">
        <h1 className="display">Not an admin</h1>
        <p className="muted">This account can't manage the site.</p>
        <button className="btn btn-block" type="button" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>
    )
  return <Dashboard />
}

export default function AdminApp() {
  useNoIndex()
  const session = useSession()

  return (
    <div className="admin container">
      <AdminHeader signedIn={!!session} />
      {session === undefined ? (
        <p className="state">Loading…</p>
      ) : session === null ? (
        <Login />
      ) : (
        // Re-check admin status whenever the signed-in user changes.
        <AdminGate key={session.user.id} />
      )}
    </div>
  )
}
