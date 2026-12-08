import { withOther, safeUrl } from './options'

export function Line({ label, value }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null
  return (
    <p className="text-sm mb-1">
      <span className="font-semibold">{label}: </span>
      {Array.isArray(value) ? value.join(', ') : value}
    </p>
  )
}

function socialLink(social) {
  const s = (social || '').trim()
  if (!s || s.startsWith('@') || s.includes(' ') || !s.includes('.')) return null
  return safeUrl(s)
}

const solid = 'px-4 py-2 bg-black text-white rounded-xl no-underline font-semibold'
const outlined =
  'px-4 py-2 bg-white border-2 border-[var(--accent)] text-[var(--accent-dark)] rounded-xl no-underline font-semibold'

export default function ProfileDetails({ p }) {
  const musicUrl = safeUrl(p.music_link)
  const phoneDigits = (p.contact_phone || '').replace(/[^\d+]/g, '')
  const social = socialLink(p.contact_social)

  return (
    <div className="mt-4 pt-3 border-t">
      <Line label="Goals" value={withOther(p.goals, p.other_goal)} />
      <Line label="Looking for" value={withOther(p.looking_for, p.other_looking_for)} />
      <Line label="In a BC band" value={p.in_band ? p.band_name || 'Yes' : ''} />
      <Line label="Open to joining a band" value={p.interested_in_band} />
      <Line label="Experience" value={p.years_played} />
      <Line label="Time per week on music" value={p.hours_per_week} />
      <Line label="Writes songs" value={p.songwriter ? 'Yes' : ''} />
      <Line label="Released music" value={p.released_music} />
      <Line label="Inspirations" value={p.inspirations} />
      <Line label="Live experience" value={p.performed_live ? p.live_experience || 'Yes' : ''} />
      <Line label="Email" value={p.contact_email} />
      <Line label="Phone" value={p.contact_phone} />
      <Line label="Social" value={p.contact_social} />

      <div className="mt-3 flex flex-wrap gap-2">
        {musicUrl && (
          <a href={musicUrl} target="_blank" rel="noreferrer" className={outlined}>
            Listen
          </a>
        )}
        {p.contact_email && (
          <a href={'mailto:' + p.contact_email} className={solid}>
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
      </div>
    </div>
  )
}