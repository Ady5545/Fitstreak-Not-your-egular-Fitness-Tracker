import { useEffect, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { authConfigured, supabase } from './authClient'
import './Auth.css'

export default function Auth() {
  const [user, setUser] = useState<User | null>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => subscription.unsubscribe()
  }, [])
  if (!authConfigured || !supabase) return null
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setMessage('')
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    setMessage(result.error?.message ?? (mode === 'signup' ? 'Check your email for a confirmation link.' : 'Signed in.'))
  }
  async function google() {
    if (!supabase) return
    setBusy(true); setMessage('')
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })
    if (error) { setMessage(error.message); setBusy(false) }
  }
  async function signOut() {
    if (!supabase) return
    setBusy(true)
    const { error } = await supabase.auth.signOut()
    setBusy(false)
    setMessage(error?.message ?? 'Signed out.')
  }
  return <div className="auth-area">
    {user ? <><span className="auth-email">{user.email}</span><button type="button" onClick={signOut} disabled={busy}>Sign out</button></> : <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="auth-panel">{open ? 'Close account' : 'Sign in'}</button>}
    {open && !user && <div id="auth-panel" className="auth-panel" aria-label="Account sign in">
      <div className="auth-modes"><button type="button" aria-pressed={mode === 'signin'} onClick={() => { setMode('signin'); setMessage('') }}>Sign in</button><button type="button" aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setMessage('') }}>Create account</button></div>
      <form onSubmit={submit}><label>Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} value={password} onChange={e => setPassword(e.target.value)} required /></label><button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button></form>
      <button type="button" className="auth-google" onClick={google} disabled={busy}>Continue with Google</button>
      <p className="auth-note">Your study log stays in this browser. Signing in does not sync it to your account.</p>
      {message && <p role="status" className="auth-message">{message}</p>}
    </div>}
  </div>
}
