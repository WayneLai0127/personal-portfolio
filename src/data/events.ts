import type { ImageMetadata } from 'astro'
import awsDevDay from '../assets/badges/aws-dev-day-2023.jpg'
import awsSummit2024 from '../assets/badges/aws-summit-taipei-2024.jpg'
import awsSummit2025 from '../assets/badges/aws-summit-taipei-2025.jpg'
import awsSummit2026 from '../assets/badges/aws-summit-taipei-2026.jpg'
import cybersec2024 from '../assets/badges/cybersec-2024.jpg'
import cybersec2025 from '../assets/badges/cybersec-2025.jpg'
import cybersec2026 from '../assets/badges/cybersec-2026.jpg'
import devdays2024 from '../assets/badges/devdays-asia-2024.jpg'
import devdays2025 from '../assets/badges/devdays-asia-2025.jpg'
import gdgDevfest from '../assets/badges/gdg-devfest-taichung-2023.jpg'

export interface EventBadge {
  name: string
  /** YYYY-MM-DD */
  date: string
  /** Last day, when the event ran for more than one */
  end?: string
  place: string
  city: string
  /** Straight front view, about 640 x 985. Without one, a plain badge shows the name. */
  photo?: ImageMetadata
  /** Lanyard colour */
  strap?: string
  notes?: { label: string; href: string }[]
}

/** Newest first */
export const events: EventBadge[] = [
  {
    name: 'AWS Summit Taipei 2026',
    date: '2026-07-15',
    end: '2026-07-16',
    place: '台北國際會議中心',
    city: 'Taipei',
    photo: awsSummit2026,
    strap: '#1d1d20'
  },
  {
    name: 'CYBERSEC 2026',
    date: '2026-05-05',
    end: '2026-05-07',
    place: '南港展覽館二館',
    city: 'Taipei',
    photo: cybersec2026,
    strap: '#eceae4'
  },
  {
    name: 'DevDays Asia 2025',
    date: '2025-09-23',
    end: '2025-09-25',
    place: '華南國際會議中心',
    city: 'Taipei',
    photo: devdays2025,
    strap: '#22348f'
  },
  {
    name: 'AWS Summit Taipei 2025',
    date: '2025-07-29',
    end: '2025-07-30',
    place: '南港展覽館二館',
    city: 'Taipei',
    photo: awsSummit2025,
    strap: '#1d1d20'
  },
  {
    name: 'CYBERSEC 2025',
    date: '2025-04-15',
    end: '2025-04-17',
    place: '南港展覽館二館',
    city: 'Taipei',
    photo: cybersec2025,
    strap: '#14688c'
  },
  {
    name: 'DevDays Asia 2024',
    date: '2024-08-12',
    end: '2024-08-14',
    place: '華南國際會議中心',
    city: 'Taipei',
    photo: devdays2024
  },
  {
    // A typhoon cancelled the second day.
    name: 'AWS Summit Taipei 2024',
    date: '2024-07-23',
    place: '台北國際會議中心',
    city: 'Taipei',
    photo: awsSummit2024
  },
  {
    name: 'CYBERSEC 2024',
    date: '2024-05-14',
    end: '2024-05-16',
    place: '南港展覽館二館',
    city: 'Taipei',
    photo: cybersec2024,
    strap: '#d9971c'
  },
  {
    name: 'GDG DevFest Taichung 2023',
    date: '2023-12-09',
    place: '逢甲大學學思樓',
    city: 'Taichung',
    photo: gdgDevfest,
    strap: '#1d1d20',
    notes: [
      { label: 'Event notes', href: '/events/gdg-devfest-taichung-2023' },
      { label: 'Workshop 1', href: '/events/gdg-devfest-taichung-2023/workshop-1' }
    ]
  },
  {
    name: 'AWS Dev Day 2023',
    date: '2023-10-20',
    place: '南港展覽館二館',
    city: 'Taipei',
    photo: awsDevDay,
    strap: '#1c2444',
    notes: [
      { label: 'Event notes', href: '/events/aws-dev-day-2023' },
      { label: 'Keynote 1', href: '/events/aws-dev-day-2023/keynote-1' },
      { label: 'Keynote 2', href: '/events/aws-dev-day-2023/keynote-2' }
    ]
  }
]

/** Blank "next badge" cards that hang beside the real ones */
export const emptySlots = 1

/** "14–16 May 2024" */
export const days = ({ date, end = date }: EventBadge, month: 'long' | 'short' = 'long') =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).formatRange(new Date(date), new Date(end))
