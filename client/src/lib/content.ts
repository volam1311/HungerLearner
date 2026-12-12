import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, type Course, type Project, type StudySubject } from './supabase'

// ---------- Fetchers (shared by public pages and the admin page) ----------

export async function fetchCourses({ includeDrafts = false } = {}): Promise<Course[]> {
  let query = supabase.from('courses').select('*')
  if (!includeDrafts) query = query.neq('status', 'draft')
  const { data, error } = await query
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchStudySubjects(): Promise<StudySubject[]> {
  const { data, error } = await supabase
    .from('study_subjects')
    .select('*')
    .order('year', { ascending: false })
    .order('semester', { ascending: false })
    .order('id', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true })
  if (error) throw error
  return data
}

// ---------- Hook ----------

export type AsyncState<T> = {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [tick, setTick] = useState(0)
  const [result, setResult] = useState<{ tick: number; data: T | null; error: string | null }>({
    tick: -1,
    data: null,
    error: null,
  })
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    let cancelled = false
    loadRef.current().then(
      (data) => {
        if (!cancelled) setResult({ tick, data, error: null })
      },
      (err: unknown) => {
        if (!cancelled)
          setResult((prev) => ({
            tick,
            data: prev.data,
            error: err instanceof Error ? err.message : String(err),
          }))
      },
    )
    return () => {
      cancelled = true
    }
  }, [tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  // Previous data stays visible while a reload is in flight.
  return { data: result.data, error: result.error, loading: result.tick !== tick, reload }
}

// ---------- Display helpers ----------

export const COURSE_STATUS_LABEL: Record<string, string> = {
  live: 'Live',
  coming_soon: 'Coming soon',
  draft: 'Draft',
}

export const pad2 = (n: number) => String(n).padStart(2, '0')

export const formatScore = (score: number | null) =>
  score === null ? null : `${Number(score)}/100`
