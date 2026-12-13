import { COURSE_STATUS_LABEL, fetchCourses, fetchProjects, fetchStudySubjects, formatScore, pad2 } from '../lib/content'
import type { Course, Project, StudySubject } from '../lib/supabase'

export type FieldKind = 'text' | 'textarea' | 'number' | 'select' | 'url'

export type Field = {
  name: string
  label: string
  kind: FieldKind
  required?: boolean
  placeholder?: string
  options?: { value: string; label: string }[]
  min?: number
  max?: number
  step?: string
  defaultValue?: string
}

export type RowView = { lead?: string; title: string; meta?: string; metaStyle?: 'pill' | 'pill-live' | 'text' }

export type Entity<T extends { id: number }> = {
  key: 'courses' | 'study' | 'projects'
  table: 'courses' | 'study_subjects' | 'projects'
  tabLabel: string
  singular: string
  listTitle: string
  rows: Field[][] // form layout: each inner array is one row of the form
  load: () => Promise<T[]>
  hasSortOrder: boolean
  view: (item: T, index: number) => RowView
}

const URL_PLACEHOLDER = {
  site: 'https://volam1311.github.io/...',
  github: 'https://github.com/volam1311/...',
  video: 'https://youtube.com/...',
}

export const courseEntity: Entity<Course> = {
  key: 'courses',
  table: 'courses',
  tabLabel: 'Courses',
  singular: 'course',
  listTitle: 'Current courses',
  hasSortOrder: true,
  load: () => fetchCourses({ includeDrafts: true }),
  rows: [
    [{ name: 'title', label: 'Course title', kind: 'text', required: true, placeholder: 'Data Engineering Mastery' }],
    [
      { name: 'topic', label: 'Topic', kind: 'text', required: true, placeholder: 'Data engineering' },
      {
        name: 'status',
        label: 'Status',
        kind: 'select',
        required: true,
        defaultValue: 'draft',
        options: Object.entries(COURSE_STATUS_LABEL).map(([value, label]) => ({ value, label })),
      },
    ],
    [{ name: 'description', label: 'Short description', kind: 'textarea', placeholder: 'What students will be able to do after this course' }],
    [
      { name: 'weeks', label: 'Weeks', kind: 'number', min: 0, placeholder: '8' },
      { name: 'lectures', label: 'Lectures', kind: 'number', min: 0, placeholder: '32' },
      { name: 'labs', label: 'Labs', kind: 'number', min: 0, placeholder: '32' },
      { name: 'projects', label: 'Projects', kind: 'number', min: 0, placeholder: '1' },
    ],
    [{ name: 'site_url', label: 'Course site link', kind: 'url', placeholder: URL_PLACEHOLDER.site }],
  ],
  view: (c, i) => ({
    lead: pad2(i + 1),
    title: c.title,
    meta: COURSE_STATUS_LABEL[c.status] ?? c.status,
    metaStyle: c.status === 'live' ? 'pill-live' : 'pill',
  }),
}

// Edit this list to change the Area options in the Study form.
export const STUDY_AREAS = ['Data & ML', 'Networks', 'Software', 'Systems', 'Mathematics', 'Database', 'Web', 'Cybersecurity', 'OOP', 'Algorithms', 'AI','Cloud']

export const studyEntity: Entity<StudySubject> = {
  key: 'study',
  table: 'study_subjects',
  tabLabel: 'Study',
  singular: 'subject',
  listTitle: 'Subjects studied',
  hasSortOrder: false,
  load: fetchStudySubjects,
  rows: [
    [
      { name: 'year', label: 'Year', kind: 'number', required: true, min: 2000, max: 2100, defaultValue: String(new Date().getFullYear()) },
      {
        name: 'semester',
        label: 'Semester',
        kind: 'select',
        required: true,
        defaultValue: '1',
        options: [
          { value: '1', label: 'Semester 1' },
          { value: '2', label: 'Semester 2' },
        ],
      },
      { name: 'unit_code', label: 'Unit code', kind: 'text', required: true, placeholder: 'CAB222' },
    ],
    [{ name: 'name', label: 'Subject name', kind: 'text', required: true, placeholder: 'Networks' }],
    [
      {
        name: 'area',
        label: 'Area',
        kind: 'select',
        required: true,
        defaultValue: STUDY_AREAS[0],
        options: STUDY_AREAS.map((a) => ({ value: a, label: a })),
      },
      { name: 'score', label: 'Score (out of 100)', kind: 'number', min: 0, max: 100, step: 'any', placeholder: 'Leave empty if in progress' },
    ],
    [{ name: 'main_work', label: 'Main piece of work', kind: 'textarea', placeholder: 'One line on what you built or analysed' }],
    [{ name: 'project_url', label: 'Link to a project (optional)', kind: 'url', placeholder: URL_PLACEHOLDER.github }],
  ],
  view: (s) => {
    const score = formatScore(s.score)
    return {
      lead: s.unit_code,
      title: s.name,
      meta: `${s.year} · Sem ${s.semester}${score ? ` · ${score}` : ''}`,
      metaStyle: 'text',
    }
  },
}

export const projectEntity: Entity<Project> = {
  key: 'projects',
  table: 'projects',
  tabLabel: 'Projects',
  singular: 'project',
  listTitle: 'Current projects',
  hasSortOrder: true,
  load: fetchProjects,
  rows: [
    [{ name: 'title', label: 'Project title', kind: 'text', required: true, placeholder: 'Bank Customer Churn Analysis' }],
    [{ name: 'tag', label: 'Tag', kind: 'text', placeholder: 'Python · ML' }],
    [{ name: 'description', label: 'Short description', kind: 'textarea', placeholder: 'One line on what it does' }],
    [
      { name: 'github_url', label: 'GitHub link', kind: 'url', placeholder: URL_PLACEHOLDER.github },
      { name: 'demo_url', label: 'Demo video link', kind: 'url', placeholder: URL_PLACEHOLDER.video },
    ],
  ],
  view: (p) => ({ title: p.title, meta: p.tag ?? undefined, metaStyle: 'pill' }),
}
