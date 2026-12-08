'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

const INSTRUMENTS = ['Vocals', 'Acoustic guitar', 'Electric guitar', 'Bass', 'Drums', 'Piano/Keys', 'Violin', 'Cello', 'Saxophone', 'Trumpet', 'Banjo', 'Mandolin', 'Ukulele', 'Production/DJ', 'Other']
const GENRES = ['Indie-folk', 'Folk', 'Indie rock', 'Rock', 'Pop', 'Singer-songwriter', 'Country', 'R&B/Soul', 'Hip-hop', 'Jazz', 'Blues', 'Electronic', 'Classical', 'Alternative', 'Other']
const GOALS = ['Casual jamming', 'Original songs band', 'Cover band', 'Songwriting', 'Any opportunities']
const LOOKING_FOR = ['Vocalist', 'Guitarist', 'Bassist', 'Drummer', 'Keys/Pianist', 'Strings', 'Horns', 'Songwriting partner', 'Producer', 'Not looking right now']

const emptyFilters = {
  search: '',
  instruments: [],
  genres: [],
  goals: [],
  looking_for: [],
}

function matchesAny(profileList, selected) {
  if (selected.length === 0) return true
  return selected.some((item) => (profileList || []).includes(item))
}

function FilterGroup({ title, options, selected, onToggle }) {
  return (
    <div className="mb-4">
      <p className="font-semibold mb-1">{title}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggle(option)}
              className={
                'px-3 py-1 rounded-full border text-sm ' +
                (active ? 'bg-black text-white' : 'bg-white text-black')
              }
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Line({ label, value }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null
  return (
    <p className="text-sm mb-1">
      <span className="font-semibold">{label}: </span>
      {Array.isArray(value) ? value.join(', ') : value}
    </p>
  )
}

function getContactAction(contact) {
  const c = (contact || '').trim()
  if (c.startsWith('@') && !c.includes(' ') && c.length > 1) {
    return { label: 'Instagram', href: 'https://instagram.com/' + c.slice(1) }
  }
  if (c.includes('@') && c.includes('.') && !c.includes(' ')) {
    return { label: 'Email', href: 'mailto:' + c }
  }
  if (/^[+\d\s().-]{7,}$/.test(c)) {
    return { label: 'Text', href: 'sms:' + c.replace(/[^\d+]/g, '') }
  }
  return null
}
export default function BrowsePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profiles, setProfiles] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser()
      setUser(userData.user)
      if (userData.user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('name')
        if (error) setError(error.message)
        else setProfiles(data)
      }
      setLoading(false)
    }
    load()
  }, [])

  function toggle(field, option) {
    setFilters((prev) => {
      const current = prev[field]
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option]
      return { ...prev, [field]: next }
    })
  }

  const results = profiles.filter(
    (p) =>
      p.name.toLowerCase().includes(filters.search.toLowerCase()) &&
      matchesAny(p.instruments, filters.instruments) &&
      matchesAny(p.genres, filters.genres) &&
      matchesAny(p.goals, filters.goals) &&
      matchesAny(p.looking_for, filters.looking_for)
  )

  if (loading) return <main className="max-w-3xl mx-auto p-8">Loading...</main>

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto p-8">
        <p className="mb-4">Please sign in first.</p>
        <a href="/" className="underline">Go to sign in</a>
      </main>
    )
  }

  return (
    <main className="max-w-3xl mx-auto p-8">
      <a href="/" className="underline">← Back</a>
      <h1 className="text-3xl font-bold my-4">Find Musicians</h1>

      <input
        placeholder="Search by name..."
        value={filters.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        className="w-full p-2 border rounded mb-4 bg-white text-black"
      />

      <FilterGroup
        title="Plays"
        options={INSTRUMENTS}
        selected={filters.instruments}
        onToggle={(o) => toggle('instruments', o)}
      />
      <FilterGroup
        title="Genre"
        options={GENRES}
        selected={filters.genres}
        onToggle={(o) => toggle('genres', o)}
      />
      <FilterGroup
        title="Goals"
        options={GOALS}
        selected={filters.goals}
        onToggle={(o) => toggle('goals', o)}
      />
      <FilterGroup
        title="They're looking for"
        options={LOOKING_FOR}
        selected={filters.looking_for}
        onToggle={(o) => toggle('looking_for', o)}
      />

      <button
        type="button"
        onClick={() => setFilters(emptyFilters)}
        className="underline mb-4"
      >
        Clear all filters
      </button>

      {error && <p className="text-red-600 mb-4">Error: {error}</p>}

      <p className="mb-4 font-semibold">
        {results.length} musician{results.length === 1 ? '' : 's'} found
      </p>

      <div className="space-y-4">
        {results.map((p) => (
          <div key={p.id} className="border rounded p-4">
            <h2 className="text-xl font-bold">
              {p.name}
              {p.id === user.id && ' (you)'}
            </h2>
            <p className="text-sm mb-2">
              {[p.grade, p.school].filter(Boolean).join(' · ')}
            </p>
            <Line label="Plays" value={p.instruments} />
            <Line label="Genres" value={p.genres} />
            <Line label="Goals" value={p.goals} />
            <Line label="Looking for" value={p.looking_for} />
            <Line label="Experience" value={p.years_played} />
            <Line label="Time per week" value={p.hours_per_week} />
            <Line label="Open to a band" value={p.interested_in_band} />
            <Line label="Writes songs" value={p.songwriter ? 'Yes' : ''} />
            <Line label="Music to check out" value={p.released_music} />
            <Line label="Inspirations" value={p.inspirations} />
            <Line label="Live experience" value={p.live_experience} />
                        <div className="mt-3 flex items-center gap-3">
              {getContactAction(p.contact) && (
                <a
                  href={getContactAction(p.contact).href}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-black text-white rounded no-underline"
                >
                  {getContactAction(p.contact).label}
                </a>
              )}
              <span className="text-sm">{p.contact}</span>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}