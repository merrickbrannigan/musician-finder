'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabase'
import { INSTRUMENTS, STAGES, REHEARSALS, BAND_GOALS } from '../../../lib/options'

const emptyBand = {
  name: '',
  genre_vibe: '',
  fans_of: '',
  lineup: [],
  other_lineup: '',
  needs: [],
  other_needs: '',
  stage: '',
  goals: [],
  rehearsals: '',
  about: '',
  requirements: '',
  music_link: '',
  contact_person: '',
  contact_email: '',
  contact_phone: '',
  contact_social: '',
  band_social: '',
  is_recruiting: true,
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

export default function EditBandPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyBand)
  const [bandId, setBandId] = useState(null)
  const [blocked, setBlocked] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser()
      const currentUser = userData.user
      setUser(currentUser)
      const id = new URLSearchParams(window.location.search).get('id')

      if (currentUser && id) {
        const { data } = await supabase
          .from('bands')
          .select('*')
          .eq('id', id)
          .maybeSingle()
        if (data && data.owner_id === currentUser.id) {
          const loaded = {}
          for (const key of Object.keys(emptyBand)) {
            loaded[key] = data[key] ?? emptyBand[key]
          }
          setForm(loaded)
          setBandId(id)
        } else {
          setBlocked(true)
        }
      } else if (currentUser) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('name, contact_email, contact_phone, contact_social')
          .eq('id', currentUser.id)
          .maybeSingle()
        setForm((prev) => ({
          ...prev,
          contact_person: prof?.name || '',
          contact_email: prof?.contact_email || currentUser.email,
          contact_phone: prof?.contact_phone || '',
          contact_social: prof?.contact_social || '',
        }))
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
      ...form,
      owner_id: user.id,
      updated_at: new Date().toISOString(),
      other_lineup: form.lineup.includes('Other') ? form.other_lineup : '',
      other_needs: form.needs.includes('Other') ? form.other_needs : '',
    }
    const { error } = bandId
      ? await supabase.from('bands').update(payload).eq('id', bandId)
      : await supabase.from('bands').insert(payload)
    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      router.push('/bands')
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this band listing? This cannot be undone.')) return
    const { error } = await supabase.from('bands').delete().eq('id', bandId)
    if (error) {
      setMessage('Error: ' + error.message)
      return
    }
    router.push('/bands')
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

  if (blocked) {
    return (
      <main className="max-w-xl mx-auto p-8">
        <p className="mb-4">That band could not be found, or it is not yours to edit.</p>
        <a href="/bands" className="underline">Back to Find Bands</a>
      </main>
    )
  }

  return (
    <main className="max-w-xl mx-auto p-8">
      <a href="/bands" className="underline">← Back to Find Bands</a>
      <h1 className="text-3xl font-bold my-4">
        {bandId ? 'Edit Your Band' : 'Post a Band'}
      </h1>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <p className="font-semibold mb-1">Band name</p>
          <input
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Leave blank if you don't have a name yet"
            className={inputStyle}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Genre / vibe</p>
          <textarea
            value={form.genre_vibe}
            onChange={(e) => setField('genre_vibe', e.target.value)}
            placeholder="Be as specific as you like, e.g. mathy noise-rock, post-rock, no-wave"
            className={inputStyle}
            rows={2}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">For fans of (optional)</p>
          <input
            value={form.fans_of}
            onChange={(e) => setField('fans_of', e.target.value)}
            placeholder="Bands or artists you sound like"
            className={inputStyle}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Who's in the band so far?</p>
          <Checkboxes
            options={INSTRUMENTS}
            selected={form.lineup}
            onToggle={(o) => toggle('lineup', o)}
          />
          {form.lineup.includes('Other') && (
            <input
              value={form.other_lineup}
              onChange={(e) => setField('other_lineup', e.target.value)}
              placeholder="Which instrument(s)?"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Who are you looking for?</p>
          <Checkboxes
            options={INSTRUMENTS}
            selected={form.needs}
            onToggle={(o) => toggle('needs', o)}
          />
          {form.needs.includes('Other') && (
            <input
              value={form.other_needs}
              onChange={(e) => setField('other_needs', e.target.value)}
              placeholder="Which instrument(s)?"
              className={inputStyle + ' mt-2'}
            />
          )}
        </div>

        <div>
          <p className="font-semibold mb-1">Where is the band at?</p>
          <Dropdown value={form.stage} options={STAGES} onChange={(v) => setField('stage', v)} />
        </div>

        <div>
          <p className="font-semibold mb-1">Goals</p>
          <Checkboxes
            options={BAND_GOALS}
            selected={form.goals}
            onToggle={(o) => toggle('goals', o)}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">How often do you rehearse?</p>
          <Dropdown
            value={form.rehearsals}
            options={REHEARSALS}
            onChange={(v) => setField('rehearsals', v)}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">About us</p>
          <textarea
            value={form.about}
            onChange={(e) => setField('about', e.target.value)}
            placeholder="Do you have material? Are you gigging? What's the vision?"
            className={inputStyle}
            rows={4}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">What are you looking for in members?</p>
          <textarea
            value={form.requirements}
            onChange={(e) => setField('requirements', e.target.value)}
            placeholder="Skill level, commitment, anything specific"
            className={inputStyle}
            rows={3}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Link to your music (optional)</p>
          <input
            value={form.music_link}
            onChange={(e) => setField('music_link', e.target.value)}
            placeholder="Spotify, SoundCloud, YouTube, Bandcamp..."
            className={inputStyle}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Contact (add at least one)</p>
          <div className="space-y-2">
            <input
              value={form.contact_person}
              onChange={(e) => setField('contact_person', e.target.value)}
              placeholder="Contact person's name"
              className={inputStyle}
            />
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
            <input
              value={form.band_social}
              onChange={(e) => setField('band_social', e.target.value)}
              placeholder="Band's social media (optional)"
              className={inputStyle}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={form.is_recruiting}
            onChange={(e) => setField('is_recruiting', e.target.checked)}
          />
          We're currently looking for members
        </label>

        <button type="submit" className="px-4 py-2 bg-black text-white rounded">
          {bandId ? 'Save changes' : 'Post band'}
        </button>
        {bandId && (
          <button
            type="button"
            onClick={handleDelete}
            className="px-4 py-2 border border-red-600 text-red-600 rounded ml-3"
          >
            Delete band
          </button>
        )}
        {message && <p>{message}</p>}
      </form>
    </main>
  )
}