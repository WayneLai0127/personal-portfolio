export const site = {
  title: 'Wayne Lai',
  homeTitle: 'Wayne Lai – Backend developer in Taichung',
  description:
    "I'm Wayne Lai, a backend developer in Taichung, Taiwan. I make small tools for small annoyances, such as Port Pulse and Better Line Notification.",
  email: 'fssher107@gmail.com',
  repo: 'https://github.com/WayneLai0127/personal-portfolio'
}

export interface Page {
  title: string
  href: string
  /** Main languages of a project, shown as keycaps */
  languages?: string[]
  children?: Page[]
}

// Every page of the site, in menu order.
export const pages: Page[] = [
  { title: 'Introduction', href: '/' },
  { title: 'Education', href: '/education' },
  { title: 'College project: hiding data in images (in Chinese)', href: '/independent-study-cs' },
  { title: 'Events', href: '/events' },
  {
    title: 'AWS Dev Day 2023 (in Chinese)',
    href: '/events/aws-dev-day-2023',
    children: [
      {
        title: 'Keynote 1: developer experience on AWS',
        href: '/events/aws-dev-day-2023/keynote-1'
      },
      {
        title: 'Keynote 2: video search and content moderation',
        href: '/events/aws-dev-day-2023/keynote-2'
      }
    ]
  },
  {
    title: 'GDG DevFest Taichung 2023 (in Chinese)',
    href: '/events/gdg-devfest-taichung-2023',
    children: [
      {
        title: 'Workshop: an online shop on Google Cloud',
        href: '/events/gdg-devfest-taichung-2023/workshop-1'
      }
    ]
  },
  { title: 'Port Pulse', href: '/projects/port-pulse', languages: ['Swift'] },
  { title: 'Chat+ for Synology', href: '/projects/chat-plus-for-synology', languages: ['JavaScript'] },
  { title: 'Better Line Notification', href: '/projects/better-line-notification', languages: ['Kotlin'] },
  { title: 'Quick History Viewer', href: '/projects/quick-history-viewer', languages: ['JavaScript'] },
  { title: 'zenrc', href: '/projects/zenrc', languages: ['CSS', 'JavaScript'] },
  { title: 'insta-map', href: '/projects/insta-map', languages: ['TypeScript'] },
  {
    title: 'Unit testing with Mocha, Sinon and Proxyquire',
    href: '/tech-notes/unit-tests'
  },
  { title: 'Resume', href: '/resume' }
]
