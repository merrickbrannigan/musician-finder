'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    )
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleSignIn(e) {
    e.preventDefault()
    if (!email.trim().toLowerCase().endsWith('@bc.edu')) {
      setMessage('Please use your @bc.edu email address.')
      return
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    })
    setMessage(
      error ? error.message : 'Check your BC email for a sign-in link!'
    )
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-3xl font-bold mb-2">Music Guild Musician Finder</h1>

      {session ? (
        <div>
          <p className="mb-4">Signed in as {session.user.email}</p>
          <a href="/profile" className="underline block mb-4">
            Edit my profile
          </a>
          <a href="/browse" className="underline block mb-4">
            Find musicians
          </a>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 border rounded"
          >
            Sign out
          </button>
        </div>
      ) : (
        <form onSubmit={handleSignIn} className="mt-6">
          <p className="mb-3">Sign in with your BC email.</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@bc.edu"
            required
            className="w-full p-2 border rounded mb-3 text-black"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-black text-white rounded"
          >
            Send sign-in link
          </button>
          {message && <p className="mt-3">{message}</p>}
        </form>
      )}
    </main>
  )
}