import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CircleHelp,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Session, SessionInput } from './domain';
import type { User } from '@supabase/supabase-js';
import {
  dashboard,
  formatMinutes,
  subjectSummaries,
  weeklySessions,
} from './domain';
import { authConfigError, authConfigured, supabase } from './authClient';
import './StudyPages.css';

type Props = {
  page: '/focus' | '/insights';
  sessions: Session[];
  today: string;
  onComplete: (draft: SessionInput) => void;
};

export default function StudyPages({
  page,
  sessions,
  today,
  onComplete,
}: Props) {
  return page === '/focus' ? (
    <FocusRoom today={today} onComplete={onComplete} />
  ) : (
    <Insights sessions={sessions} today={today} />
  );
}

function FocusRoom({
  today,
  onComplete,
}: {
  today: string;
  onComplete: (draft: SessionInput) => void;
}) {
  const [subject, setSubject] = useState('');
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confidence, setConfidence] = useState(3);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setSecondsLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (running && secondsLeft === 0) {
      setRunning(false);
      setCompleted(true);
    }
  }, [running, secondsLeft]);
  const totalSeconds = minutes * 60;
  const progress = Math.max(
    0,
    Math.min(1, (totalSeconds - secondsLeft) / totalSeconds),
  );
  function chooseDuration(value: number) {
    setRunning(false);
    setCompleted(false);
    setMinutes(value);
    setSecondsLeft(value * 60);
  }
  function finish() {
    if (!subject.trim()) {
      setSaveError('Add the subject you worked on before saving this sprint.');
      return;
    }
    onComplete({ date: today, subject: subject.trim(), minutes, confidence });
    setSubject('');
    setCompleted(false);
    setSaveError('');
    setSecondsLeft(minutes * 60);
  }
  return (
    <section className="page-content focus-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">01 / DEEP WORK</p>
          <h1>
            Focus room<span className="period">.</span>
          </h1>
          <p>A little protected time. One subject. A clear finish line.</p>
        </div>
        <span className="page-index">FIELD NOTE&nbsp; 01</span>
      </header>
      <div className="focus-layout">
        <article className="focus-console">
          <div className="console-label">
            <span>
              <i />
              {running
                ? 'SPRINT IN PROGRESS'
                : completed
                  ? 'SPRINT COMPLETE'
                  : 'READY WHEN YOU ARE'}
            </span>
            <span>LOCAL SESSION</span>
          </div>
          <div className="timer-wrap">
            <svg
              className="timer-ring"
              viewBox="0 0 280 280"
              aria-hidden="true"
            >
              <circle cx="140" cy="140" r="127" />
              <circle
                className="timer-progress"
                cx="140"
                cy="140"
                r="127"
                style={{
                  strokeDashoffset: `${2 * Math.PI * 127 * (1 - progress)}`,
                }}
              />
            </svg>
            <div className="timer-readout">
              <span>
                {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
                {String(secondsLeft % 60).padStart(2, '0')}
              </span>
              <small>
                {running
                  ? 'STAY WITH IT'
                  : completed
                    ? 'YOU SHOWED UP'
                    : `${minutes} MINUTE SPRINT`}
              </small>
            </div>
          </div>
          <div className="duration-choices" aria-label="Sprint duration">
            {[15, 25, 45].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={minutes === value}
                onClick={() => chooseDuration(value)}
              >
                {value} min
              </button>
            ))}
          </div>
          <div className="focus-controls">
            {completed ? (
              <button className="primary-action" type="button" onClick={finish}>
                <Check size={17} /> Save this session
              </button>
            ) : (
              <button
                className="primary-action"
                type="button"
                onClick={() => setRunning((value) => !value)}
              >
                {running
                  ? 'Pause sprint'
                  : secondsLeft < minutes * 60
                    ? 'Resume sprint'
                    : 'Begin sprint'}{' '}
                <ArrowDownRight size={17} />
              </button>
            )}
            <button
              className="reset-action"
              type="button"
              onClick={() => {
                setRunning(false);
                setCompleted(false);
                setSecondsLeft(minutes * 60);
              }}
              aria-label="Reset timer"
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <label className="focus-subject">
            WHAT ARE YOU WORKING ON?
            <input
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setSaveError('');
              }}
              placeholder="e.g. Organic chemistry"
              maxLength={60}
            />
          </label>
          {completed && (
            <label className="focus-confidence">
              HOW CONFIDENT DO YOU FEEL?
              <select
                value={confidence}
                onChange={(event) => setConfidence(Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value} / 5
                  </option>
                ))}
              </select>
            </label>
          )}
          {completed && (
            <p className="inline-success" role="status">
              Your sprint is complete. Save it to add it to your study log.
            </p>
          )}
          {saveError && (
            <p className="inline-success" role="alert">
              {saveError}
            </p>
          )}
        </article>
        <aside className="focus-notes">
          <p className="eyebrow">A SMALL RITUAL</p>
          <h2>Before you begin</h2>
          <ol>
            <li>
              <span>01</span>Choose one subject to move forward.
            </li>
            <li>
              <span>02</span>Close the tabs you don't need.
            </li>
            <li>
              <span>03</span>When the timer ends, note how it felt.
            </li>
          </ol>
          <div className="focus-note">
            <Lightbulb size={18} />
            <p>
              Finished sprints are saved as real study sessions. Nothing is
              logged if you leave early.
            </p>
          </div>
          <a href="/planner">
            See your study log <span>↗</span>
          </a>
        </aside>
      </div>
    </section>
  );
}

function Insights({ sessions, today }: { sessions: Session[]; today: string }) {
  const current = weeklySessions(sessions, today);
  const summary = dashboard({ version: 1, sessions, goalMinutes: null }, today);
  const perSubject = subjectSummaries(current);
  const bestDay = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(`${today}T12:00:00`);
        date.setDate(date.getDate() - index);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        return {
          date: key,
          minutes: current
            .filter((s) => s.date === key)
            .reduce((sum, s) => sum + s.minutes, 0),
        };
      }).sort((a, b) => b.minutes - a.minutes)[0],
    [current, today],
  );
  const priority = summary.weakestSubject;
  const max = Math.max(1, ...perSubject.map((s) => s.minutes));
  return (
    <section className="page-content insights-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">02 / THE PATTERN BENEATH THE PLAN</p>
          <h1>
            Your week, <em>in focus.</em>
          </h1>
          <p>
            Small signals from your own study log. No guesswork, no black box.
          </p>
        </div>
        <span className="page-index">FIELD NOTE&nbsp; 02</span>
      </header>
      <div className="insight-lead">
        <div className="insight-lead-label">
          <Sparkles size={15} /> YOUR NEXT BEST MOVE
        </div>
        <div className="insight-lead-body">
          <div>
            <h2>
              {priority
                ? `Give ${priority.subject} a little more room.`
                : 'Start with one honest session.'}
            </h2>
            <p>
              {priority
                ? `Your logged confidence is lowest here (${priority.averageConfidence.toFixed(1)} / 5 on average). A short review sprint today could make this week feel more balanced.`
                : 'Log time and a confidence score for each subject. Your revision suggestions grow from your own entries.'}
            </p>
          </div>
          <a href="/focus">
            Try a focus sprint <span>↗</span>
          </a>
        </div>
        <div className="insight-footnote">
          <CircleHelp size={14} /> Based on your average confidence in the last
          7 days.{' '}
          {priority
            ? 'You can change this pattern any time by logging a new session.'
            : 'No sessions are used to invent a recommendation.'}
        </div>
      </div>
      <div className="insight-stats">
        <article>
          <span>STUDY TIME</span>
          <strong>{formatMinutes(summary.totalMinutes)}</strong>
          <small>across this rolling week</small>
        </article>
        <article>
          <span>SUBJECTS IN ROTATION</span>
          <strong>{perSubject.length.toString().padStart(2, '0')}</strong>
          <small>with a session in the last 7 days</small>
        </article>
        <article>
          <span>YOUR STEADIEST DAY</span>
          <strong>
            {bestDay?.minutes
              ? new Date(`${bestDay.date}T12:00:00`).toLocaleDateString(
                  undefined,
                  { weekday: 'short' },
                )
              : '—'}
          </strong>
          <small>
            {bestDay?.minutes
              ? `${formatMinutes(bestDay.minutes)} logged`
              : 'Your first mark is waiting'}
          </small>
        </article>
      </div>
      <div className="insight-columns">
        <article className="insight-chart">
          <div className="section-cap">
            <span>TIME, BY SUBJECT</span>
            <span>LAST 7 DAYS</span>
          </div>
          {perSubject.length ? (
            perSubject.map((item) => (
              <div className="subject-meter" key={item.subject}>
                <div>
                  <strong>{item.subject}</strong>
                  <span>
                    {formatMinutes(item.minutes)} · confidence{' '}
                    {item.averageConfidence.toFixed(1)}
                  </span>
                </div>
                <div className="meter-track">
                  <i style={{ width: `${(item.minutes / max) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div className="empty-insight">
              <BookOpenCheck size={25} />
              <p>
                Your first session will start a picture of where your study time
                goes.
              </p>
              <a href="/planner">Add a study session ↗</a>
            </div>
          )}
        </article>
        <article className="week-marks">
          <div className="section-cap">
            <span>SEVEN DAY RHYTHM</span>
            <span>MINUTES</span>
          </div>
          <div className="rhythm-bars">
            {Array.from({ length: 7 }, (_, i) => {
              const d = new Date(`${today}T12:00:00`);
              d.setDate(d.getDate() - 6 + i);
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              const mins = current
                .filter((s) => s.date === key)
                .reduce((n, s) => n + s.minutes, 0);
              return (
                <div key={key} className={key === today ? 'is-today' : ''}>
                  <span>{mins || ''}</span>
                  <i
                    style={{
                      height: `${Math.max(mins ? 10 : 3, Math.min(100, (mins / 180) * 100))}%`,
                    }}
                  />
                  <small>
                    {d.toLocaleDateString(undefined, { weekday: 'narrow' })}
                  </small>
                </div>
              );
            })}
          </div>
          <p className="chart-caption">
            Your rhythm isn't a score. Use it to notice what helps you return.
          </p>
        </article>
      </div>
    </section>
  );
}

export function AccountPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(authConfigured);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data, error }) => {
      setUser(data.session?.user ?? null);
      if (error) setMessage(error.message);
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === 'SIGNED_IN') setMessage('You are signed in.');
      if (event === 'SIGNED_OUT') setMessage('You have signed out.');
    });
    return () => subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    try {
      const result =
        mode === 'signup'
          ? await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: { emailRedirectTo: `${window.location.origin}/login` },
            })
          : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      setMessage(
        mode === 'signup'
          ? result.data.session
            ? 'Account created. You are signed in.'
            : 'Account created. Check your email to confirm it, then sign in.'
          : 'You are signed in.',
      );
      if (result.data.session) setUser(result.data.session.user);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Authentication failed. Try again.');
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/login` },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Google sign-in failed. Try again.');
      setBusy(false);
    }
  }
  async function signOut() {
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setMessage('You have signed out.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign out failed. Try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="account-page">
      <div className="account-story">
        <span className="eyebrow">A SPACE THAT MOVES WITH YOU</span>
        <h1>
          Keep your
          <br />
          <em>momentum.</em>
        </h1>
        <p>
          Make an account when you want to. Your local study planner is ready
          either way.
        </p>
        <a href="/">← Back to your study space</a>
        <div className="account-orbit">
          <span>01</span>
          <BookOpenCheck size={46} strokeWidth={1.1} />
          <small>YOUR NEXT CHAPTER</small>
        </div>
      </div>
      <div className="account-form-wrap">
        <div className="account-form">
          <p className="eyebrow">STUDYSPRINT ACCOUNT</p>
          <h2>
            {user
              ? 'You’re signed in.'
              : mode === 'signin'
                ? 'Welcome back.'
                : 'Create your account.'}
          </h2>
          {loading ? (
            <p className="account-hint" role="status">Checking your session…</p>
          ) : user ? (
            <>
              <p className="account-hint">
                Signed in as {user.email}. Your study log currently stays in
                this browser and is not synced to your account.
              </p>
              <button
                className="google-action"
                type="button"
                onClick={signOut}
                disabled={busy}
              >
                {busy ? 'Signing out…' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              <p className="account-hint">
                {authConfigured
                  ? 'Your account session is handled securely by Supabase. Your study log stays in this browser.'
                  : 'Accounts are not enabled on this deployment yet. You can still use every planner feature without signing in.'}
              </p>
              <div className="account-tabs">
                <button
                  type="button"
                  aria-pressed={mode === 'signin'}
                  onClick={() => {
                    setMode('signin');
                    setMessage('');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setMessage('');
                  }}
                >
                  Create account
                </button>
              </div>
              <form onSubmit={submit}>
                <label>
                  Email address
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={!supabase}
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={!supabase}
                  />
                </label>
                <button className="primary-action" disabled={busy || !supabase}>
                  {busy
                    ? 'One moment…'
                    : mode === 'signin'
                      ? 'Sign in'
                      : 'Create account'}{' '}
                  <ArrowUpRight size={16} />
                </button>
              </form>
              <div className="account-divider">
                <span>OR CONTINUE WITH</span>
              </div>
              <button
                className="google-action"
                type="button"
                onClick={google}
                disabled={busy || !supabase}
              >
                <b>G</b> Google
              </button>
              {authConfigError && (
                <p className="config-note">
                  {authConfigError} Configure email auth and Google OAuth in
                  Supabase, then redeploy.
                </p>
              )}
            </>
          )}
          {message && (
            <p role="status" className="auth-message">
              {message}
            </p>
          )}
          <p className="guest-note">
            No account needed to study. <a href="/">Continue as a guest →</a>
          </p>
        </div>
      </div>
    </section>
  );
}
