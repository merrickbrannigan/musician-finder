export const INSTRUMENTS = ['Vocals', 'Acoustic guitar', 'Electric guitar', 'Bass', 'Drums', 'Piano/Keys', 'Violin', 'Cello', 'Saxophone', 'Trumpet', 'Banjo', 'Mandolin', 'Ukulele', 'Production/DJ', 'Other']
export const GENRES = ['Indie-folk', 'Folk', 'Indie rock', 'Rock', 'Alternative rock', 'Shoegaze', 'Emo', 'Post-punk', 'Pop', 'Singer-songwriter', 'Country', 'R&B/Soul', 'Hip-hop', 'Jazz', 'Blues', 'Electronic', 'Classical', 'Other']
export const GOALS = ['Casual jamming', 'Original songs band', 'Cover band', 'Songwriting', 'Any opportunities', 'Other']
export const LOOKING_FOR = ['Vocalist', 'Guitarist', 'Bassist', 'Drummer', 'Keys/Pianist', 'Strings', 'Horns', 'Songwriting partner', 'Producer', 'Not looking right now', 'Other']
export const GRADES = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Grad student']
export const SCHOOLS = ['Morrissey College of Arts & Sciences', 'Carroll School of Management', 'Lynch School of Education and Human Development', 'Connell School of Nursing', 'Other']
export const YEARS = ['Less than 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years']
export const HOURS = ['0-2 hours', '3-5 hours', '6-10 hours', '10+ hours']
export const BAND = ['Yes', 'Maybe', 'No']

// Swaps "Other" for what the person typed in the Other box
export function withOther(list, other) {
  const selected = list || []
  const items = selected.filter((i) => i !== 'Other')
  if (selected.includes('Other')) {
    items.push(other && other.trim() ? other.trim() : 'Other')
  }
  return items
}

// Only allows normal web links, so nothing unsafe can be saved as a link
export function safeUrl(link) {
  const l = (link || '').trim()
  if (!l) return null
  const withProtocol = /^https?:\/\//i.test(l) ? l : 'https://' + l
  try {
    const u = new URL(withProtocol)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}
export const STAGES = ['Just starting out', 'Writing originals', 'Have material, not gigging yet', 'Gigging', 'Released music']
export const REHEARSALS = ['Occasionally', 'About once a week', '2+ times a week']
export const BAND_GOALS = ['Jam with friends', 'Write originals', 'Play covers', 'Perform on campus', 'Gig around Boston', 'Record or release music']