'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { Line } from '../../lib/ProfileDetails'
import { INSTRUMENTS, STAGES, withOther, safeUrl } from '../../lib/options'

const solid = 'px-4 py-2 bg-black text-white rounded-xl no-underline font-semibold'
const outlined =
  'px-4 py-2 bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] rounded-xl no-underline font-semibold'

function socialLink(social) {
  const s = (social || '').trim()
  if (!s || s.startsWith('@') || s.includes(' ') || !s.includes('.')) return null
  return safeUrl(s)
}

function matchesAny(list, selected) {
  if (selected.length === 0) return true
  return selected.some((item) => (list || []).includes(item))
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

function BandDetails({ b }) {
  const musicUrl = safeUrl(b.music_link)
  const phoneDigits = (b.contact_phone || '').replace(/[^\d+]/g, '')
  const social = socialLink(b.contact_social)
  const bandSocial = socialLink(b.band_social)

  return (
    <div className="mt-4 pt-3 border-t">
      <Line label="Fans of" value={b.fans_of} />
      <Line label="Stage" value={b.stage} />
      <Line label="Goals" value={b.goals} />
      <Line label="Rehearsals" value={b.rehearsals} />
      <Line label="About us" value={b.about} />
      <Line label="Looking for in members" value={b.requirements} />
      <Line label="Contact person" value={b.contact_person} />
      <Line label="Email" value={b.contact_email} />
      <Line label="Phone" value={b.contact_phone} />
      <Line label="Social" value={b.contact_social} />
      <Line label="Band social" value={b.band_social} />
      <Line
        label="Last updated"
        value={b.updated_at ? new Date(b.updated_at).toLocaleDateString() : ''}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {musicUrl && (
          <a href={musicUrl} target="_blank" rel="noreferrer" className={outlined}>
            Listen
          </a>
        )}
        {b.contact_email && (
          <a href={'mailto:' + b.contact_email} className={solid}>
            Email
          </a>
        )}
        {phoneDigits.length >= 7 && (
          <a href={'sms:' + phoneDigits} className={solid}>
            Text
          </a>
        )}
        {social && (
          <a href={social} target="_blank" rel="noreferrer" className={solid}>
            Social
          </a>
        )}
        {bandSocial && (
          <a href={bandSocial} target="_blank" rel="noreferrer" className={outlined}>
            Band page
          </a>
        )}
      </div>
    </div>
  )
}

export default function BandsPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bands, setBands] = useState([])
  const [error, setError] = useState('')
  const [open, setOpen] = useState({})
  const [filters, setFilters] = useState({
    search: '',
    needs: [],
    stages: [],
    onlyRecruiting: true,
  })

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser()
      setUser(userData.user)
      if (userData.user) {
        const { data, error } = await supabase
          .from('bands')
          .select('*')
          .order('updated_at', { ascending: false })
        if (error) setError(error.message)
        else setBands(data)
      }
      setLoading(false)
    }
    load()
  }, [])

  function toggleFilter(field, option) {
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

  async function toggleRecruiting(b) {
    const next = !b.is_recruiting
    const { error } = await supabase
      .from('bands')
      .update({ is_recruiting: next, updated_at: new Date().toISOString() })
      .eq('id', b.id)
    if (error) {
      setError(error.message)
      return
    }
    setBands((prev) =>
      prev.map((x) =>
        x.id === b.id
          ? { ...x, is_recruiting: next, updated_at: new Date().toISOString() }
          : x
      )
    )
  }

  const results = bands.filter((b) => {
    const mine = b.owner_id === user.id
    if (!mine && filters.onlyRecruiting && b.is_recruiting === false) return false
    const text = [
      b.name,
      b.genre_vibe,
      b.fans_of,
      b.about,
      b.requirements,
      b.other_lineup,
      b.other_needs,
      b.contact_person,
    ]
      .join(' ')
      .toLowerCase()
    return (
      text.includes(filters.search.toLowerCase()) &&
      matchesAny(b.needs, filters.needs) &&
      (filters.stages.length === 0 || filters.stages.includes(b.stage))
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
      <h1 className="text-3xl font-bold my-4">Find Bands</h1>

      <p className="mb-4">
        Starting a group or looking to join one? Post your band, or reach out to
        any band using the contact info they shared. Please be respectful. The
        Music Guild also hosts band mixer events about once a semester.
      </p>

      <a
        href="/bands/edit"
        className="block text-center text-lg font-semibold py-4 rounded-2xl bg-black text-white no-underline shadow-md hover:opacity-90 mb-6"
      >
        Post a band
      </a>

      <input
        placeholder="Search by band name, genre, fans of, or anything..."
        value={filters.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        className="w-full p-2 border rounded mb-4 bg-white text-black"
      />

      <FilterGroup
        title="Looking for"
        options={INSTRUMENTS}
        selected={filters.needs}
        onToggle={(o) => toggleFilter('needs', o)}
      />
      <FilterGroup
        title="Stage"
        options={STAGES}
        selected={filters.stages}
        onToggle={(o) => toggleFilter('stages', o)}
      />

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          checked={filters.onlyRecruiting}
          onChange={(e) => setFilters({ ...filters, onlyRecruiting: e.target.checked })}
        />
        Only show bands that are recruiting
      </label>

      {error && <p className="text-red-600 mb-4">Error: {error}</p>}

      <p className="mb-4 font-semibold">
        {results.length} band{results.length === 1 ? '' : 's'} found
      </p>

      <div className="space-y-4">
        {results.map((b) => {
          const isOpen = !!open[b.id]
          const mine = b.owner_id === user.id
          return (
            <div key={b.id} className="border rounded-2xl p-4 bg-white shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xl font-bold">
                  {b.name && b.name.trim() ? b.name : 'No name yet'}
                  {mine && ' (yours)'}
                </h2>
                <span className="text-xs border rounded-full px-2 py-1 whitespace-nowrap">
                  {b.is_recruiting ? 'Looking for members' : 'Not recruiting'}
                </span>
              </div>

              <div className="mt-2">
                <Line label="Genre / vibe" value={b.genre_vibe} />
                <Line label="Lineup" value={withOther(b.lineup, b.other_lineup)} />
                <Line label="Looking for" value={withOther(b.needs, b.other_needs)} />
              </div>

              <button
                type="button"
                onClick={() => toggleOpen(b.id)}
                className="mt-3 px-4 py-2 bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] rounded-xl font-semibold"
              >
                {isOpen ? 'Collapse band' : 'Expand band'}
              </button>

              {isOpen && <BandDetails b={b} />}

              {mine && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={'/bands/edit?id=' + b.id} className={outlined + ' text-sm'}>
                    Edit
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleRecruiting(b)}
                    className="px-4 py-2 border-2 border-[var(--accent)] rounded-xl font-semibold text-sm"
                  >
                    {b.is_recruiting ? 'Mark as not recruiting' : 'Mark as recruiting'}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </main>
  )
}