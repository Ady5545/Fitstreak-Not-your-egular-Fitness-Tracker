import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, ArrowDown } from 'lucide-react'
import Dashboard from './Dashboard'
import Records from './Records'
import { addDays, formatMinutes, localDate, normalizeSubject, type AppState, type SessionInput } from './domain'
import { loadState, saveState } from './storage'
import './style.css'

const Auth = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? lazy(() => import('./Auth'))
  : null

function App() {
  const [state, setState] = useState(loadState)
  const current = useRef(state)
  const [warning, setWarning] = useState('')
  const [today, setToday] = useState(localDate)
  useEffect(() => {
    const timer = window.setInterval(() => setToday(localDate()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  function update(change: (previous: AppState) => AppState) {
    const next = change(current.current)
    current.current = next
    setState(next)
    setWarning(saveState(next) ? '' : 'Browser storage is unavailable. Your changes may be lost if you reload.')
  }

  function add(draft: SessionInput) {
    const now = new Date().toISOString()
    update(previous => ({
      ...previous,
      sessions: [{ ...draft, subject: normalizeSubject(draft.subject), id: crypto.randomUUID(), createdAt: now, updatedAt: now }, ...previous.sessions],
    }))
  }

  return <>
    <a href="#main" className="skip">Skip to study planner</a>
    <header className="top"><div className="wrap top-inner">
      <a className="brand" href="#main"><span><BookOpen size={19} /></span> StudySprint</a>
      <nav aria-label="Main navigation"><a href="#main">Overview</a><a href="#records">Study log</a></nav>
      {Auth && <Suspense><Auth /></Suspense>}
    </div></header>
    <main id="main" className="wrap">
      <section className="intro">
        <div><h1>Make time<br /><em>for study.</em></h1><p>See where your study time goes and what to revise next.</p>
          <a className="log-link" href="#session-form">Log a session <ArrowDown size={17} /></a></div>
        <figure className="week-strip">
          <figcaption>Last 7 days</figcaption>
          <ol>{Array.from({ length: 7 }, (_, index) => {
            const date = addDays(today, index - 6)
            const label = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })
            const minutes = state.sessions.filter(session => session.date === date).reduce((sum, session) => sum + session.minutes, 0)
            return <li key={date} aria-current={date === today ? 'date' : undefined} className={minutes ? 'studied' : ''}>
              <span>{label}</span><time dateTime={date}>{Number(date.slice(-2))}</time><small>{minutes ? formatMinutes(minutes) : '0 min'}</small>
            </li>
          })}</ol>
        </figure>
      </section>
      {warning && <p role="alert" className="warning">{warning}</p>}
      <Dashboard sessions={state.sessions} goalMinutes={state.goalMinutes} today={today} onSaveGoal={goalMinutes => update(previous => ({ ...previous, goalMinutes }))} />
      <div id="records">
        <Records sessions={state.sessions} today={today} onAdd={add}
          onUpdate={(id, draft) => update(previous => ({ ...previous, sessions: previous.sessions.map(session => session.id === id ? { ...session, ...draft, subject: normalizeSubject(draft.subject), updatedAt: new Date().toISOString() } : session) }))}
          onDelete={id => update(previous => ({ ...previous, sessions: previous.sessions.filter(session => session.id !== id) }))} />
      </div>
    </main>
    <footer className="wrap foot"><strong>StudySprint</strong><span>Your study log is saved in this browser.</span></footer>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
