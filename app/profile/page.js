'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import ProfileDetails from '../../lib/ProfileDetails'
import {
  INSTRUMENTS,
  GENRES,
  GOALS,
  LOOKING_FOR,
  GRADES,
  SCHOOLS,
  YEARS,
  HOURS,
  BAND,
  withOther,
} from '../../lib/options'

const emptyForm = {
  name: '',
  grade: '',
  school: '',
  instruments: [],
  other_instrument: '',
  years_played: '',
  songwriter: false,
  released_music: '',
  music_link: '',
  inspirations: '',
  genres: [],
  other_genre: '',
  performed_live: false,
  live_experience: '',
  hours_per_week: '',
  in_band: false,
  band_name: '',
  interested_in_band: '',
  goals: [],
  other_goal: '',
  looking_for: [],
  other_looking_for: '',
  contact_email: '',
  contact_phone: '',
  contact_social: '',
  is_active: true,
}

const inputStyle = 'w-full p-2 border rounded bg-white text-black'

function Checkboxes({ options, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {options.map((option) => (
        <label key={option} className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
          />
          {option}
        </label>
      ))}
    </div>
  )
}

function Dropdown({ value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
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

function YesNo({ value, onChange }) {
  return (
    <div className="flex gap-6">
      <label className="flex items-center gap-2">
        <input type="radio" checked={value === true} onChange={() => onChange(true)} />
        Yes
      </label>
      <label className="flex items-center gap-2">
        <input type="radio" checked={value === false} onChange={() => onChange(false)} />
        No
      </label>
    </div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [mode, setMode] = useState('edit')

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
          setMode('view')
        } else {
          setForm((prev) => ({ ...prev, contact_email: currentUser.email }))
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
    const hasContact = [form.contact_email, form.contact_phone, form.contact_social].some(
      (v) => v && v.trim()
    )
    if (!hasContact) {
      setMessage('Please add at least one way for people to contact you.')
      return
    }
    setMessage('Saving...')
    const payload = {
      id: user.id,
      ...form,
      band_name: form.in_band ? form.band_name : '',
      live_experience: form.performed_live ? form.live_experience : '',
      other_instrument: form.instruments.includes('Other') ? form.other_instrument : '',
      other_genre: form.genres.includes('Other') ? form.other_genre : '',
      other_goal: form.goals.includes('Other') ? form.other_goal : '',
      other_looking_for: form.looking_for.includes('Other') ? form.other_looking_for : '',
    }
    const { error } = await supabase.from('profiles').upsert(payload)
    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      setForm({
        ...form,
        band_name: payload.band_name,
        live_experience: payload.live_experience,
        other_instrument: payload.other_instrument,
        other_genre: payload.other_genre,
        other_goal: payload.other_goal,
        other_looking_for: payload.other_looking_for,
      })
      setMessage('Profile saved!')
      setMode('view')
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete your profile? This removes you from the finder.')) return
    const { error } = await supabase.from('profiles').delete().eq('id', user.id)
    if (error) {
      setMessage('Error: ' + error.message)
      return
    }
    setForm({ ...emptyForm, contact_email: user.email })
    setMessage('Your profile was deleted.')
    setMode('edit')
  }

  async function handleToggleActive() {
    const next = !form.is_active
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: next })
      .eq('id', user.id)
    if (error) {
      setMessage('Error: ' + error.message)
      return
    }
    setForm((prev) => ({ ...prev, is_active: next }))
    setMessage(
      next
        ? 'Your profile is visible in Find Musicians.'
        : 'Your profile is hidden from Find Musicians.'
    )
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

  if (mode === 'view') {
    return (
      <main className="max-w-xl mx-auto p-8">
        <a href="/" className="underline">← Back</a>
        <h1 className="text-3xl font-bold my-4">My Profile</h1>

        {message && <p className="mb-4">{message}</p>}

        <div className="border rounded-2xl p-4 mb-4 bg-white flex items-center justify-between gap-4">
          <div>
                        <p className="font-semibold">
              Status: {form.is_active ? 'Visible to members' : 'Not visible to members'}
            </p>
            </p>
            <p className="text-sm">
              {form.is_active
                ? 'Other members can find you.'
                : 'Pause is on. Nobody else can see your card.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleActive}
            className="px-4 py-2 border-2 border-[var(--accent)] rounded-xl font-semibold whitespace-nowrap"
          >
            {form.is_active ? 'Hide my profile' : 'Show my profile'}
          </button>
        </div>

        <div className="border rounded-2xl p-5 bg-white shadow-sm">
          <h2 className="text-2xl font-bold mb-1">{form.name}</h2>
          <p className="mb-3">
            {[form.school, form.grade].filter(Boolean).join(' · ')}
          </p>
          <p className="text-sm mb-1">
            <span className="font-semibold">Plays: </span>
            {withOther(form.instruments, form.other_instrument).join(', ')}
          </p>
          <p className="text-sm mb-1">
            <span className="font-semibold">Genres: </span>
            {withOther(form.genres, form.other_genre).join(', ')}
          </p>
          <ProfileDetails p={form} />
        </div>

        <button
          type="button"
          onClick={() => {
            setMessage('')
            setMode('edit')
          }}
          className="mt-6 w-full text-lg font-semibold py-4 rounded-2xl bg-black text-white shadow-md hover:opacity-90"
        >
          Edit my profile
        </button>
      </main>
    )
  }

  return (
    <main className="max-w-xl mx-auto p-8">
      <a href="/" className="underline">← Back</a>
      <h1 className="text-3xl font-bold my-4">Edit My Profile</h1>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <p className="font-semibold mb-1">Name</p>
          <input
            required
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Grade</p>
          <Dropdown value={form.grade} options={GRADES} onChange={(v) => setField('grade', v)} />
        </div>

        <div>
          <p className="font-semibold mb-1">School</p>
          <Dropdown value={form.school} options={SCHOOLS} onChange={(v) => setField('school', v)} />
        </div>

        <div>
          <p className="font-semibold mb-1">Instrument(s) played</p>
          <Checkboxes
            options={INSTRUMENTS}
            selected={form.instruments}
            onToggle={(o) => toggle('instruments', o)}
          />
          {form.instruments.includes('Other') && (
            <input
              value={form.other_instrument}
              onChange={(e) => setField('other_instrument', e.target.value)}
              placeholder="Which instrument(s)?"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">How long have you played?</p>
          <Dropdown value={form.years_played} options={YEARS} onChange={(v) => setField('years_played', v)} />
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
          <p className="font-semibold mb-1">Released music? Names of songs, albums, or your artist name</p>
          <textarea
            value={form.released_music}
            onChange={(e) => setField('released_music', e.target.value)}
            className={inputStyle}
            rows={4}
          />
          <input
            value={form.music_link}
            onChange={(e) => setField('music_link', e.target.value)}
            placeholder="Link to your music (Spotify, SoundCloud, YouTube...)"
            className={inputStyle + ' mt-2'}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Biggest inspirations</p>
          <input
            value={form.inspirations}
            onChange={(e) => setField('inspirations', e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Genre(s)</p>
          <Checkboxes
            options={GENRES}
            selected={form.genres}
            onToggle={(o) => toggle('genres', o)}
          />
          {form.genres.includes('Other') && (
            <input
              value={form.other_genre}
              onChange={(e) => setField('other_genre', e.target.value)}
              placeholder="Your genre(s), e.g. math rock, bluegrass"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Have you performed live before?</p>
          <YesNo value={form.performed_live} onChange={(v) => setField('performed_live', v)} />
          {form.performed_live && (
            <textarea
              value={form.live_experience}
              onChange={(e) => setField('live_experience', e.target.value)}
              placeholder="Tell us about your live experience"
              className={inputStyle + ' mt-2'}
              rows={5}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Time per week you spend on music</p>
          <Dropdown value={form.hours_per_week} options={HOURS} onChange={(v) => setField('hours_per_week', v)} />
        </div>

        <div>
          <p className="font-semibold mb-1">Are you already part of a band at BC?</p>
          <YesNo value={form.in_band} onChange={(v) => setField('in_band', v)} />
          {form.in_band && (
            <input
              value={form.band_name}
              onChange={(e) => setField('band_name', e.target.value)}
              placeholder="Band name"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Interested in joining a band?</p>
          <Dropdown value={form.interested_in_band} options={BAND} onChange={(v) => setField('interested_in_band', v)} />
        </div>

        <div>
          <p className="font-semibold mb-1">Goals</p>
          <Checkboxes
            options={GOALS}
            selected={form.goals}
            onToggle={(o) => toggle('goals', o)}
          />
          {form.goals.includes('Other') && (
            <input
              value={form.other_goal}
              onChange={(e) => setField('other_goal', e.target.value)}
              placeholder="Your goal"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Looking for</p>
          <Checkboxes
            options={LOOKING_FOR}
            selected={form.looking_for}
            onToggle={(o) => toggle('looking_for', o)}
          />
          {form.looking_for.includes('Other') && (
            <input
              value={form.other_looking_for}
              onChange={(e) => setField('other_looking_for', e.target.value)}
              placeholder="What are you looking for?"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">How can people reach you? (add at least one)</p>
          <div className="space-y-2">
            <input
              value={form.contact_email}
              onChange={(e) => setField('contact_email', e.target.value)}
              placeholder="BC Email"
              className={inputStyle}
            />
            <input
              value={form.contact_phone}
              onChange={(e) => setField('contact_phone', e.target.value)}
              placeholder="Phone"
              className={inputStyle}
            />
            <input
              value={form.contact_social}
              onChange={(e) => setField('contact_social', e.target.value)}
              placeholder="Social Media (Instagram, TikTok, etc.)"
              className={inputStyle}
            />
          </div>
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