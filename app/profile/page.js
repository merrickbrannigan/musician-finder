'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

const INSTRUMENTS = ['Vocals', 'Acoustic guitar', 'Electric guitar', 'Bass', 'Drums', 'Piano/Keys', 'Violin', 'Cello', 'Saxophone', 'Trumpet', 'Banjo', 'Mandolin', 'Ukulele', 'Production/DJ', 'Other']
const GENRES = ['Indie-folk', 'Folk', 'Indie rock', 'Rock', 'Pop', 'Singer-songwriter', 'Country', 'R&B/Soul', 'Hip-hop', 'Jazz', 'Blues', 'Electronic', 'Classical', 'Alternative', 'Other']
const GOALS = ['Casual jamming', 'Original songs band', 'Cover band', 'Songwriting', 'Any opportunities']
const LOOKING_FOR = ['Vocalist', 'Guitarist', 'Bassist', 'Drummer', 'Keys/Pianist', 'Strings', 'Horns', 'Songwriting partner', 'Producer', 'Not looking right now']
const GRADES = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Grad student']
const SCHOOLS = ['Morrissey College of Arts & Sciences', 'Carroll School of Management', 'Lynch School of Education and Human Development', 'Connell School of Nursing', 'Other']
const YEARS = ['Less than 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years']
const HOURS = ['0-2 hours', '3-5 hours', '6-10 hours', '10+ hours']
const BAND = ['Yes', 'Maybe', 'No']

const emptyForm = {
  name: '',
  grade: '',
  school: '',
  instruments: [],
  years_played: '',
  songwriter: false,
  released_music: '',
  inspirations: '',
  genres: [],
  live_experience: '',
  hours_per_week: '',
  interested_in_band: '',
  goals: [],
  looking_for: [],
  contact: '',
}

const inputStyle = 'w-full p-2 border rounded bg-white text-black'

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser()
      const currentUser = userData.user
      setUser(currentUser)
      if (currentUser) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .maybeSingle()
        if (data) {
          const loaded = {}
          for (const key of Object.keys(emptyForm)) {
            loaded[key] = data[key] ?? emptyForm[key]
          }
          setForm(loaded)
        }
      }
      setLoading(false)
    }
    load()
  }, [])

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggle(field, option) {
    setForm((prev) => {
      const current = prev[field]
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option]
      return { ...prev, [field]: next }
    })
  }

  async function handleSave(e) {
    e.preventDefault()
    setMessage('Saving...')
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, ...form })
    setMessage(error ? 'Error: ' + error.message : 'Profile saved!')
  }

  function Checkboxes({ field, options }) {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={form[field].includes(option)}
              onChange={() => toggle(field, option)}
            />
            {option}
          </label>
        ))}
      </div>
    )
  }

  function Dropdown({ field, options }) {
    return (
      <select
        value={form[field]}
        onChange={(e) => setField(field, e.target.value)}
        className={inputStyle}
      >
        <option value="">Select...</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }
  async function handleDelete() {
    if (!window.confirm('Delete your profile? This removes you from the finder.')) return
    const { error } = await supabase.from('profiles').delete().eq('id', user.id)
    if (error) {
      setMessage('Error: ' + error.message)
      return
    }
    setForm(emptyForm)
    setMessage('Your profile was deleted.')
  }
  if (loading) return <main className="max-w-xl mx-auto p-8">Loading...</main>

  if (!user) {
    return (
      <main className="max-w-xl mx-auto p-8">
        <p className="mb-4">Please sign in first.</p>
        <a href="/" className="underline">Go to sign in</a>
      </main>
    )
  }

  return (
    <main className="max-w-xl mx-auto p-8">
      <a href="/" className="underline">← Back</a>
      <h1 className="text-3xl font-bold my-4">My Profile</h1>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block font-semibold mb-1">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Grade</label>
          <Dropdown field="grade" options={GRADES} />
        </div>

        <div>
          <label className="block font-semibold mb-1">School</label>
          <Dropdown field="school" options={SCHOOLS} />
        </div>

        <div>
          <label className="block font-semibold mb-1">Instrument(s) played</label>
          <Checkboxes field="instruments" options={INSTRUMENTS} />
        </div>

        <div>
          <label className="block font-semibold mb-1">How long have you played?</label>
          <Dropdown field="years_played" options={YEARS} />
        </div>

        <div>
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={form.songwriter}
              onChange={(e) => setField('songwriter', e.target.checked)}
            />
            I write my own songs
          </label>
        </div>

        <div>
          <label className="block font-semibold mb-1">
            Released music? Give a name or song to check out
          </label>
          <input
            value={form.released_music}
            onChange={(e) => setField('released_music', e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Biggest inspirations</label>
          <input
            value={form.inspirations}
            onChange={(e) => setField('inspirations', e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Genre(s)</label>
          <Checkboxes field="genres" options={GENRES} />
        </div>

        <div>
          <label className="block font-semibold mb-1">
            Performed live before? What experience?
          </label>
          <textarea
            value={form.live_experience}
            onChange={(e) => setField('live_experience', e.target.value)}
            className={inputStyle}
            rows={3}
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Time per week on music</label>
          <Dropdown field="hours_per_week" options={HOURS} />
        </div>

        <div>
          <label className="block font-semibold mb-1">Interested in joining a band?</label>
          <Dropdown field="interested_in_band" options={BAND} />
        </div>

        <div>
          <label className="block font-semibold mb-1">Goals</label>
          <Checkboxes field="goals" options={GOALS} />
        </div>

        <div>
          <label className="block font-semibold mb-1">Looking for</label>
          <Checkboxes field="looking_for" options={LOOKING_FOR} />
        </div>

        <div>
          <label className="block font-semibold mb-1">
            Contact (email, Instagram, phone...)
          </label>
          <input
            required
            value={form.contact}
            onChange={(e) => setField('contact', e.target.value)}
            className={inputStyle}
          />
        </div>

        <button type="submit" className="px-4 py-2 bg-black text-white rounded">
          Save profile
        </button>
                <button
          type="button"
          onClick={handleDelete}
          className="px-4 py-2 border border-red-600 text-red-600 rounded ml-3"
        >
          Delete my profile
        </button>
        {message && <p>{message}</p>}
      </form>
    </main>
  )
}