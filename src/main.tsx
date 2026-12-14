import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock3,
  LogIn,
  Sparkles,
} from 'lucide-react';
import Dashboard from './Dashboard';
import Records from './Records';
import {
  addDays,
  formatMinutes,
  localDate,
  normalizeSubject,
  type AppState,
  type SessionInput,
} from './domain';
import { loadState, saveState } from './storage';
import './style.css';

const StudyPages = lazy(() => import('./StudyPages'));
const AccountPage = lazy(() =>
  import('./StudyPages').then((module) => ({ default: module.AccountPage })),
);

function App() {
  const [state, setState] = useState(loadState);
  const current = useRef(state);
  const [warning, setWarning] = useState('');
  const [today, setToday] = useState(localDate);
  const page = window.location.pathname.replace(/\/$/, '') || '/';
  useEffect(() => {
    const title: Record<string, string> = {
      '/': 'Today',
      '/planner': 'Study log',
      '/insights': 'Study insights',
      '/focus': 'Focus room',
      '/login': 'Account',
    };
    document.title = `${title[page] ?? 'Today'} · StudySprint`;
  }, [page]);
  useEffect(() => {
    const timer = window.setInterval(() => setToday(localDate()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  function update(change: (previous: AppState) => AppState) {
    const next = change(current.current);
    current.current = next;
    setState(next);
    setWarning(
      saveState(next)
        ? ''
        : 'Browser storage is unavailable. Your changes may be lost if you reload.',
    );
  }

  function add(draft: SessionInput) {
    const now = new Date().toISOString();
    update((previous) => ({
      ...previous,
      sessions: [
        {
          ...draft,
          subject: normalizeSubject(draft.subject),
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
        },
        ...previous.sessions,
      ],
    }));
  }

  const navigation = [
    { href: '/', label: 'Today', icon: Activity },
    { href: '/planner', label: 'Study log', icon: BookOpen },
    { href: '/insights', label: 'Insights', icon: ChartNoAxesColumnIncreasing },
    { href: '/focus', label: 'Focus room', icon: Clock3 },
  ];

  return (
    <>
      <a href="#main" className="skip">
        Skip to study planner
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="/">
            <img className="brand-emblem" src="/studysprint-mark.svg" alt="" />
            <span>
              Study<span className="brand-accent">Sprint</span>
              <small>YOUR STUDY FIELD GUIDE</small>
            </span>
          </a>
          <nav className="primary-nav" aria-label="Main navigation">
            {navigation.map(({ href, label, icon: Icon }) => (
              <a
                href={href}
                key={href}
                className={page === href ? 'active' : ''}
                aria-current={page === href ? 'page' : undefined}
              >
                <Icon size={17} />
                {label}
              </a>
            ))}
          </nav>
          <a className="account-link" href="/login">
            <LogIn size={16} /> Sign in <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>
      <main id="main" className="app-main">
        <div className="date-line">
          <span>
            <i /> YOUR PERSONAL STUDY FIELD GUIDE
          </span>
          <time dateTime={today}>
            {new Date(`${today}T12:00:00`).toLocaleDateString(undefined, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </time>
        </div>
        {warning && (
          <p role="alert" className="warning">
            {warning}
          </p>
        )}
        {page === '/login' ? (
          <Suspense fallback={<p>Loading account settings…</p>}>
            <AccountPage />
          </Suspense>
        ) : page === '/planner' ? (
          <Records
            sessions={state.sessions}
            today={today}
            onAdd={add}
            onUpdate={(id, draft) =>
              update((previous) => ({
                ...previous,
                sessions: previous.sessions.map((session) =>
                  session.id === id
                    ? {
                        ...session,
                        ...draft,
                        subject: normalizeSubject(draft.subject),
                        updatedAt: new Date().toISOString(),
                      }
                    : session,
                ),
              }))
            }
            onDelete={(id) =>
              update((previous) => ({
                ...previous,
                sessions: previous.sessions.filter(
                  (session) => session.id !== id,
                ),
              }))
            }
          />
        ) : page === '/focus' || page === '/insights' ? (
          <Suspense fallback={<p>Loading your study space…</p>}>
            <StudyPages
              page={page}
              sessions={state.sessions}
              today={today}
              onComplete={add}
            />
          </Suspense>
        ) : (
          <>
            <section className="intro">
              <div className="intro-copy">
                <div className="eyebrow">
                  <Sparkles size={14} /> A calmer way to make progress
                </div>
                <h1>
                  Small sessions.
                  <br />
                  <em>Real momentum.</em>
                </h1>
                <p>
                  Build a study rhythm you can actually keep. Your week, your
                  focus, your next best move.
                </p>
                <div className="intro-actions">
                  <a className="log-link" href="/planner">
                    Plan a study session <span>↗</span>
                  </a>
                  <a className="quiet-link" href="/focus">
                    Start a focus sprint <span>→</span>
                  </a>
                </div>
              </div>
              <figure className="week-strip">
                <div className="week-caption">
                  <figcaption>THIS WEEK, IN MOMENTS</figcaption>
                  <span>LAST 7 DAYS</span>
                </div>
                <ol>
                  {Array.from({ length: 7 }, (_, index) => {
                    const date = addDays(today, index - 6);
                    const label = new Date(
                      `${date}T12:00:00`,
                    ).toLocaleDateString(undefined, { weekday: 'narrow' });
                    const minutes = state.sessions
                      .filter((session) => session.date === date)
                      .reduce((sum, session) => sum + session.minutes, 0);
                    return (
                      <li
                        key={date}
                        aria-current={date === today ? 'date' : undefined}
                        aria-label={`${date}: ${minutes ? formatMinutes(minutes) : 'no study time'}`}
                        className={minutes ? 'studied' : ''}
                        style={
                          {
                            '--activity': `${Math.min(100, (minutes / 180) * 100)}%`,
                          } as CSSProperties
                        }
                      >
                        <span>{label}</span>
                        <time dateTime={date}>{Number(date.slice(-2))}</time>
                        <i aria-hidden="true" />
                        <span className="sr-only">
                          {minutes ? formatMinutes(minutes) : 'no study time'}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <div className="week-total">
                  {formatMinutes(
                    state.sessions
                      .filter(
                        (s) => s.date >= addDays(today, -6) && s.date <= today,
                      )
                      .reduce((n, s) => n + s.minutes, 0),
                  )}
                  <small>logged this week</small>
                </div>
              </figure>
            </section>
            <Dashboard
              sessions={state.sessions}
              goalMinutes={state.goalMinutes}
              today={today}
              onSaveGoal={(goalMinutes) =>
                update((previous) => ({ ...previous, goalMinutes }))
              }
            />
          </>
        )}
      </main>
      <footer className="app-footer">
        <a className="brand" href="/">
          <img className="brand-emblem" src="/studysprint-mark.svg" alt="" />
          StudySprint
        </a>
        <span>Made for steady progress. Your log stays in this browser.</span>
        <a href="/login">Your account</a>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
