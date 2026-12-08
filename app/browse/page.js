'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import ProfileDetails, { Line } from '../../lib/ProfileDetails'
import { INSTRUMENTS, GENRES, GOALS, LOOKING_FOR, withOther } from '../../lib/options'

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

export default function BrowsePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profiles, setProfiles] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [error, setError] = useState('')
  const [open, setOpen] = useState({})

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

  function toggleOpen(id) {
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const results = profiles.filter((p) => {
    if (p.is_active === false && p.id !== user.id) return false
    const text = [
      p.name,
      p.band_name,
      p.other_instrument,
      p.other_genre,
      p.other_goal,
      p.other_looking_for,
    ]
      .join(' ')
      .toLowerCase()
    return (
      text.includes(filters.search.toLowerCase()) &&
      matchesAny(p.instruments, filters.instruments) &&
      matchesAny(p.genres, filters.genres) &&
      matchesAny(p.goals, filters.goals) &&
      matchesAny(p.looking_for, filters.looking_for)
    )
  })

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
        placeholder="Search by name, band, or anything..."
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
        {results.map((p) => {
          const isOpen = !!open[p.id]
          return (
            <div key={p.id} className="border rounded-2xl p-4 bg-white shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold">
                    {p.name}
                    {p.id === user.id && ' (you)'}
                  </h2>
                  <p className="text-sm mb-2">
                    {[p.school, p.grade].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {p.is_active === false && (
                  <span className="text-xs border rounded-full px-2 py-1 whitespace-nowrap">
                    Hidden from others
                  </span>
                )}
              </div>

              <Line label="Plays" value={withOther(p.instruments, p.other_instrument)} />
              <Line label="Genres" value={withOther(p.genres, p.other_genre)} />

              <button
                type="button"
                onClick={() => toggleOpen(p.id)}
                className="mt-3 px-4 py-2 bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] rounded-xl font-semibold"
              >
                {isOpen ? 'Collapse profile' : 'Expand profile'}
              </button>

              {isOpen && <ProfileDetails p={p} />}
            </div>
          )
        })}
      </div>
    </main>
  )
}