import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, ArrowDown } from 'lucide-react'
import Dashboard from './Dashboard'
import Records from './Records'
import { localDate, normalizeSubject, type AppState, type SessionInput } from './domain'
import { loadState, saveState } from './storage'
import './style.css'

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
    </div></header>
    <main id="main" className="wrap">
      <section className="intro">
        <div><h1>Find your<br /><em>study rhythm.</em></h1><p>Track your time, spot what needs revision, and work toward your weekly goal.</p></div>
        <a className="log-link" href="#records">Log a session <ArrowDown size={17} /></a>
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
