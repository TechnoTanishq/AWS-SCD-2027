// Working creative labels are separate from fields awaiting organizer sign-off.
// Only enter approved, PUBLIC values here. Use ISO timestamps with UTC offsets.
export const identity = {
  theme: 'Cloud City',
  event: 'AWS Student Community Day 2027',
  chapter: 'AWS Student Builder Group, PICT Pune',
  line: 'Above the Clouds. Beyond the Limits.',
}
export const unconfirmed = 'Unconfirmed'
export const display = (value?: string | number | null) => value ?? unconfirmed
const pending = <T = string>(approved: T | null = null): T | null => approved
// The six photographs were supplied for the SCD 2026 archive.
const archive = [
  ['group', 'Together on stage', 'A large group in matching dark shirts gathers on stage for a photo.'],
  ['talk', 'At the microphone', 'A speaker in a gold jacket addresses the audience from the SCD stage.'],
  ['audience', 'The full house', 'The audience faces the camera behind the AWS SCD letters.'],
  ['guests', 'A moment by the stage', 'Six people pose between the AWS Student Community Day banners.'],
  ['stage', 'In the spotlight', 'A line of students stands behind the AWS SCD letters on stage.'],
  ['gathering', 'Around the room', 'A small group gathers near the auditorium seating.'],
].map(([id, title, caption]) => ({
  src: '/art/scd-2026/' + id + '.webp',
  thumb: '/art/scd-2026/' + id + '-small.webp',
  title,
  caption,
  category: null,
  date: null,
  stat: null,
}))

export const event = {
  officialTitle: pending(),
  approvedTagline: pending(),
  officialChapter: pending(),
  officialLogo: pending(),
  domain: pending(),
  date: pending(),
  start: pending(),
  gateTime: pending(),
  keynote: pending(),
  close: pending(),
  capacity: pending<number>(),
  timezone: 'Asia/Kolkata',
  support: pending(),
  conductEmail: pending(),
  privacy: pending(),
  terms: pending(),
  code: pending(),
  social: {
    Instagram: pending(),
    LinkedIn: pending(),
    GitHub: pending(),
    Community: pending(),
    X: pending(),
  },
  venue: {
    Name: pending(),
    Address: pending(),
    Transit: pending(),
    Parking: pending(),
    'Check-in': pending(),
    Accessibility: pending(),
    Facilities: pending(),
  },
  maps: pending(),
  mapEmbed: pending(),
  wifi: pending(),
  cloakroom: pending(),
  booking: { provider: pending<'konfhub' | 'onsite'>(), url: pending(), endpoint: pending() },
  cfp: { url: pending(), tracks: pending<string[]>(), deadline: pending() },
  partnership: { url: pending(), deck: pending(), tiers: pending<string[]>(), benefits: pending() },
  challenge: {
    format: pending(),
    teamSize: pending(),
    rules: pending(),
    prizes: pending(),
    signup: pending(),
  },
  districtInfo: [0, 1, 2, 3].map(() => ({
    hours: pending(),
    location: pending(),
    activities: pending(),
    amenities: pending(),
  })),
  speakers: pending<
    {
      name: string
      photo: string | null
      role: string | null
      company: string | null
      bio: string | null
      talk: string | null
      link: string | null
    }[]
  >(),
  agenda: pending<
    {
      start: string
      end: string
      title: string
      track: string | null
      speaker: string | null
      description: string | null
    }[]
  >(),
  partners: pending<
    {
      name: string
      tier: string | null
      logo: string | null
      url: string | null
      booth: string | null
    }[]
  >(),
  memories: pending<
    {
      src: string
      thumb: string
      caption: string
      title: string
      category: string | null
      date: string | null
      stat: string | null
    }[]
  >(archive),
}
export const passes = ['Early Bird', 'Regular', 'Group Discount'].map((name) => ({
  name,
  price: pending<number>(),
  reference: pending<number>(),
  status: pending<'open' | 'closed' | 'sold out'>(),
  quota: pending<number>(),
  opens: pending(),
  closes: pending(),
  minimumGroup: pending<number>(),
  inclusions: pending(),
}))
export const questions = [
  'Who can attend?',
  'How do I register?',
  'What experience do I need?',
  'Should I bring a laptop? Will Wi-Fi be available?',
  'Can I cancel, refund or transfer a pass?',
  'How do group bookings work?',
  'Are meals and refreshments included?',
  'Will there be certificates or swag?',
  'Where can I park?',
  'What do I need for check-in?',
  'Will there be a hackathon?',
  'What is the code of conduct?',
].map((question) => ({ question, answer: pending() }))
export function bookable(pass: (typeof passes)[number], booking = event.booking, now = Date.now()) {
  return (
    pass.status === 'open' &&
    pass.price !== null &&
    (!pass.opens || Date.parse(pass.opens) <= now) &&
    (!pass.closes || now < Date.parse(pass.closes)) &&
    Boolean(
      booking.provider === 'konfhub' ? booking.url : booking.provider === 'onsite' && booking.endpoint,
    )
  )
}
export const districts = [
  {
    id: 'gate',
    name: 'Welcome Gate',
    copy: 'Start at the glowing arch that connects the skybridge to Cloud City.',
    detail: 'Check-in and badge collection',
  },
  {
    id: 'speakers',
    name: 'Speakers District',
    copy: 'Follow the light to the auditorium, home to the city’s main stage.',
    detail: 'Speakers and sessions',
  },
  {
    id: 'arcade',
    name: 'Arcade Alley',
    copy: 'Walk between holographic displays and the neon towers of the innovation district.',
    detail: 'Demos and challenges',
  },
  {
    id: 'cafe',
    name: 'Compute Cafe',
    copy: 'Take the skybridge to a quieter terrace overlooking the city.',
    detail: 'Networking and refreshments',
  },
]
export const sections = [
  'home',
  'gate',
  'passes',
  'explore',
  'speakers',
  'agenda',
  'arcade',
  'cafe',
  'memories',
  'partners',
  'venue',
  'faq',
  'final',
]
export const navigation = [
  'Home',
  'Welcome Gate',
  'Passes',
  'Explore City',
  'Speakers',
  'Agenda',
  'Arcade Alley',
  'Compute Cafe',
  'Memories',
  'Partners',
  'Venue',
  'FAQ',
  'Cloud City',
]
export const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
export function calendar(rows: NonNullable<typeof event.agenda>) {
  const safe = (s: string) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/([,;])/g, '\\$1')
      .replace(/\r?\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cloud City//Community Day//EN',
    ...rows.flatMap((s, i) => [
      'BEGIN:VEVENT',
      'UID:' + i + '-' + stamp(s.start) + '@cloud-city',
      'DTSTAMP:' + stamp(new Date().toISOString()),
      'DTSTART:' + stamp(s.start),
      'DTEND:' + stamp(s.end),
      'SUMMARY:' + safe(s.title),
      ...(s.description ? ['DESCRIPTION:' + safe(s.description)] : []),
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

// Apply only organizer-approved overrides here, one row at a time.
// Use a number for price, ISO 8601 for opens/closes and an explicit status.
// Use questions[i].answer for a verified FAQ and event.districtInfo[i] for a district.
