import type { ImageMetadata } from 'astro'
import awsDevDay from '../assets/badges/aws-dev-day-2023.jpg'
import gdgDevfest from '../assets/badges/gdg-devfest-taichung-2023.jpg'

export interface EventBadge {
  name: string
  /** YYYY-MM-DD */
  date: string
  place: string
  city: string
  /** Straight front view, about 640 x 985. Without one, a plain badge shows the name. */
  photo?: ImageMetadata
  /** Lanyard colour */
  strap?: string
  notes?: { label: string; href: string }[]
}

export const events: EventBadge[] = [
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
  }
]

/** Blank "next badge" cards that hang beside the real ones */
export const emptySlots = 4
