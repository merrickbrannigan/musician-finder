'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isMember, setIsMember] = useState(null)
  const [code, setCode] = useState('')
  const [codeMessage, setCodeMessage] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    )
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    async function checkMembership() {
      if (!session) {
        setIsMember(null)
        return
      }
      const { data } = await supabase
        .from('club_members')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle()
      setIsMember(!!data)
    }
    checkMembership()
  }, [session])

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

  async function handleCode(e) {
    e.preventDefault()
    const { data, error } = await supabase.rpc('redeem_club_code', {
      submitted: code,
    })
    if (error) {
      setCodeMessage('Error: ' + error.message)
    } else if (data) {
      setIsMember(true)
      setCodeMessage('')
    } else {
      setCodeMessage('That code is not right. Ask a Music Guild officer.')
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-3xl font-bold mb-2">BC Music Guild Musician Finder</h1>
            <p className="mb-6 text-lg">
        Find bandmates, co-writers, and collaborators in BC's Music Guild.
      </p>

      {session ? (
        <div>
          <p className="mb-4">Signed in as {session.user.email}</p>

          {isMember === null && <p className="mb-4">Loading...</p>}

          {isMember === false && (
            <form onSubmit={handleCode} className="mb-4">
              <p className="mb-3">
                Enter the Music Guild club code to get access.
              </p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Club code"
                required
                className="w-full p-2 border rounded mb-3 text-black"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-black text-white rounded"
              >
                Join
              </button>
              {codeMessage && <p className="mt-3">{codeMessage}</p>}
            </form>
          )}

          {isMember === true && (
            <div>
                            <p className="mb-4">
                Welcome to the Music Guild! Fill out your profile so other
                members can find you, then browse to meet your next bandmate.
              </p>
                            <div className="space-y-4 mb-6">
                <a
                  href="/profile"
                  className="block text-center text-lg font-semibold py-4 rounded-2xl bg-black text-white no-underline shadow-md hover:opacity-90"
                >
                  My Profile
                </a>
                <a
                  href="/browse"
                  className="block text-center text-lg font-semibold py-4 rounded-2xl bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] no-underline shadow-md hover:opacity-90"
                >
                  Find Musicians
                </a>
                                <a
                  href="/bands"
                  className="block text-center text-lg font-semibold py-4 rounded-2xl bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] no-underline shadow-md hover:opacity-90"
                >
                  Find Bands
                </a>
              </div>
            </div>
          )}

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