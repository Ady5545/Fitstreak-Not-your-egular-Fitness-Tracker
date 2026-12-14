import { useState, type FormEvent } from 'react'
import type { Session } from './domain'
import './Records.css'

type Draft = Pick<Session, 'date' | 'subject' | 'minutes' | 'confidence'>
type Props = {
  sessions: Session[]
  today: string
  onAdd: (draft: Draft) => void
  onUpdate: (id: string, draft: Draft) => void
  onDelete: (id: string) => void
}

const initial = (today: string): Draft => ({ date: today, subject: '', minutes: 30, confidence: 3 })

export default function Records({ sessions, today, onAdd, onUpdate, onDelete }: Props) {
  const [draft, setDraft] = useState<Draft>(() => initial(today))
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const subjects = [...new Set(sessions.map((s) => s.subject))].sort()
  const filtered = [...sessions].filter((s) =>
    (!subjectFilter || s.subject === subjectFilter) && (!from || s.date >= from) && (!to || s.date <= to),
  ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))

  function submit(event: FormEvent) {
    event.preventDefault()
    const subject = draft.subject.trim()
    const date = draft.date
    const minutes = Number(draft.minutes)
    const confidence = Number(draft.confidence)
    const parsed = new Date(`${date}T12:00:00`)
    if (!subject || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) ||
      `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}` !== date || date > today ||
      !Number.isInteger(minutes) || minutes <= 0 || !Number.isInteger(confidence) || confidence < 1 || confidence > 5) {
      setError('Enter a valid date, subject, positive whole minutes, and confidence from 1 to 5.')
      return
    }
    const clean = { date, subject, minutes, confidence }
    if (editing) onUpdate(editing, clean)
    else onAdd(clean)
    setDraft(initial(today))
    setEditing(null)
    setError('')
  }

  function edit(session: Session) {
    setDraft({ date: session.date, subject: session.subject, minutes: session.minutes, confidence: session.confidence })
    setEditing(session.id)
    setError('')
    document.getElementById('session-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  return <section className="records" aria-label="Study sessions">
    <div className="records-form-card" id="session-form">
      <p className="records-eyebrow">YOUR STUDY JOURNAL</p>
      <h2>{editing ? 'Edit session' : 'Log a session'}</h2>
      <p className="records-intro">A quick note today makes your progress clearer tomorrow.</p>
      <form onSubmit={submit} noValidate>
        <div className="records-fields">
          <label>Date <input type="date" required max={today} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
          <label>Subject <input required maxLength={60} placeholder="e.g. Maths" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></label>
          <label>Minutes studied <input type="number" required min="1" step="1" value={draft.minutes} onChange={(e) => setDraft({ ...draft, minutes: Number(e.target.value) })} /></label>
          <label>Confidence <select value={draft.confidence} onChange={(e) => setDraft({ ...draft, confidence: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
          </select></label>
        </div>
        <p className="records-hint">1 = needs revision · 5 = confident</p>
        {error && <p className="records-error" role="alert">{error}</p>}
        <div className="records-actions"><button className="records-primary" type="submit">{editing ? 'Save changes' : 'Add session'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setDraft(initial(today)); setError('') }}>Cancel</button>}</div>
      </form>
    </div>
    <div className="records-history-card">
      <div className="records-history-title"><div><p className="records-eyebrow">THE FULL PICTURE</p><h2>Study history</h2></div><span>{filtered.length} {filtered.length === 1 ? 'session' : 'sessions'}</span></div>
      <div className="records-filters">
        <label>Subject <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}><option value="">All subjects</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>From <input type="date" value={from} max={to || today} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input type="date" value={to} min={from || undefined} max={today} onChange={(e) => setTo(e.target.value)} /></label>
        <button type="button" className="records-clear" onClick={() => { setSubjectFilter(''); setFrom(''); setTo('') }}>Clear filters</button>
      </div>
      {filtered.length === 0 ? <p className="records-empty">{sessions.length ? 'No sessions match these filters.' : 'No sessions yet. Log your first one above.'}</p> :
        <ul className="records-list">{filtered.map((s) => <li key={s.id} className="records-row">
          <div className="records-row-main"><span className="records-subject">{s.subject}</span><span className="records-date">{s.date}</span></div>
          <div className="records-row-meta"><span>{s.minutes} min</span><span>Confidence {s.confidence}/5</span></div>
          <div className="records-row-actions"><button type="button" onClick={() => edit(s)} aria-label={`Edit ${s.subject} session on ${s.date}`}>Edit</button><button type="button" onClick={() => { if (window.confirm(`Delete ${s.subject} session on ${s.date}?`)) onDelete(s.id) }} aria-label={`Delete ${s.subject} session on ${s.date}`}>Delete</button></div>
        </li>)}</ul>}
    </div>
  </section>
}
