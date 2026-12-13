import type { SupabaseClient } from '@supabase/supabase-js'
import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Entity, Field } from './config'

// Writes go through an untyped view of the client: the table name is dynamic here,
// and the database (CHECK constraints + RLS) validates every row anyway.
const db = supabase as unknown as SupabaseClient

// RLS doesn't raise an error when it filters out the target row; the write just
// affects 0 rows. Ask for the affected ids back and treat an empty result as a failure.
const NO_ROWS = "Nothing was changed: the entry may have been removed, or this account isn't allowed to edit it."

type Values = Record<string, string>

const allFields = <T extends { id: number }>(entity: Entity<T>) => entity.rows.flat()

function emptyValues<T extends { id: number }>(entity: Entity<T>): Values {
  return Object.fromEntries(allFields(entity).map((f) => [f.name, f.defaultValue ?? '']))
}

function valuesFrom<T extends { id: number }>(entity: Entity<T>, item: T): Values {
  const record = item as unknown as Record<string, unknown>
  return Object.fromEntries(
    allFields(entity).map((f) => [f.name, record[f.name] == null ? '' : String(record[f.name])]),
  )
}

function toPayload(fields: Field[], values: Values): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  for (const f of fields) {
    const raw = values[f.name].trim()
    if (raw === '') payload[f.name] = null
    else if (f.kind === 'number' || (f.kind === 'select' && f.name === 'semester')) payload[f.name] = Number(raw)
    else payload[f.name] = raw
  }
  return payload
}

function Input({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = `f-${field.name}`
  const common = {
    id,
    name: field.name,
    value,
    required: field.required,
    placeholder: field.placeholder,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  }
  return (
    <label className="field" htmlFor={id}>
      <span>{field.label}</span>
      {field.kind === 'textarea' ? (
        <textarea rows={3} {...common} />
      ) : field.kind === 'select' ? (
        <select {...common}>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={field.kind === 'number' ? 'number' : field.kind === 'url' ? 'url' : 'text'}
          min={field.min}
          max={field.max}
          step={field.step}
          inputMode={field.kind === 'number' ? 'decimal' : undefined}
          {...common}
        />
      )}
    </label>
  )
}

type Props<T extends { id: number }> = {
  entity: Entity<T>
  items: T[]
  onChanged: () => void
}

export default function EntityManager<T extends { id: number }>({ entity, items, onChanged }: Props<T>) {
  const [values, setValues] = useState<Values>(() => emptyValues(entity))
  const [editingId, setEditingId] = useState<number | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const reset = () => {
    setValues(emptyValues(entity))
    setEditingId(null)
  }

  const startEdit = (item: T) => {
    setValues(valuesFrom(entity, item))
    setEditingId(item.id)
    setConfirmId(null)
    setMessage(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const payload = toPayload(allFields(entity), values)
    let result
    if (editingId === null) {
      if (entity.hasSortOrder) {
        const orders = items.map((i) => (i as unknown as { sort_order: number }).sort_order)
        payload.sort_order = orders.length ? Math.max(...orders) + 1 : 0
      }
      result = await db.from(entity.table).insert(payload).select('id')
    } else {
      result = await db.from(entity.table).update(payload).eq('id', editingId).select('id')
    }
    setBusy(false)
    const error = result.error?.message ?? (result.data?.length ? null : NO_ROWS)
    if (error) {
      setMessage({ kind: 'error', text: error })
      if (editingId !== null) onChanged()
      return
    }
    setMessage({ kind: 'ok', text: editingId === null ? `Added ${entity.singular}.` : 'Saved changes.' })
    reset()
    onChanged()
  }

  const remove = async (id: number) => {
    setBusy(true)
    const { data, error } = await db.from(entity.table).delete().eq('id', id).select('id')
    setBusy(false)
    setConfirmId(null)
    if (error || !data?.length) {
      setMessage({ kind: 'error', text: error?.message ?? NO_ROWS })
      onChanged()
      return
    }
    if (editingId === id) reset()
    setMessage({ kind: 'ok', text: `Removed ${entity.singular}.` })
    onChanged()
  }

  return (
    <div className="admin-grid">
      <form className="card admin-form" onSubmit={submit}>
        <h2 className="display">
          {editingId === null ? `Add a ${entity.singular}` : `Edit ${entity.singular}`}
        </h2>
        {entity.rows.map((row, i) => (
          <div key={i} className="field-row" style={{ gridTemplateColumns: `repeat(${row.length}, 1fr)` }}>
            {row.map((field) => (
              <Input
                key={field.name}
                field={field}
                value={values[field.name]}
                onChange={(v) => setValues((prev) => ({ ...prev, [field.name]: v }))}
              />
            ))}
          </div>
        ))}
        {message && (
          <p className={`form-message ${message.kind}`} role={message.kind === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
        <button className="btn btn-block" type="submit" disabled={busy}>
          {busy ? 'Saving…' : editingId === null ? `Add ${entity.singular}` : 'Save changes'}
        </button>
        {editingId !== null && (
          <button type="button" className="btn btn-outline btn-block cancel" onClick={reset}>
            Cancel editing
          </button>
        )}
      </form>

      <section className="card admin-list" aria-label={entity.listTitle}>
        <h3>{entity.listTitle}</h3>
        {items.length === 0 ? (
          <p className="muted admin-empty">Nothing here yet. Add the first one on the left.</p>
        ) : (
          <ul>
            {items.map((item, i) => {
              const row = entity.view(item, i)
              return (
                <li key={item.id} className={editingId === item.id ? 'editing' : undefined}>
                  {row.lead && <span className="label-accent admin-lead">{row.lead}</span>}
                  <span className="admin-title">{row.title}</span>
                  {row.meta &&
                    (row.metaStyle === 'text' ? (
                      <span className="admin-meta">{row.meta}</span>
                    ) : (
                      <span className={row.metaStyle === 'pill-live' ? 'pill pill-live' : 'pill'}>{row.meta}</span>
                    ))}
                  <button className="btn btn-outline" type="button" onClick={() => startEdit(item)}>
                    Edit
                  </button>
                  {confirmId === item.id ? (
                    <span className="confirm">
                      <button className="btn-danger-text" type="button" disabled={busy} onClick={() => remove(item.id)}>
                        Confirm
                      </button>
                      <button className="btn-danger-text muted-text" type="button" onClick={() => setConfirmId(null)}>
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button className="btn-danger-text" type="button" onClick={() => setConfirmId(item.id)}>
                      Remove
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
