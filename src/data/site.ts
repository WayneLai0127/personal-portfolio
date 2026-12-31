export const site = {
  title: "Wayne's Portfolio",
  description: "Hello, I'm Wayne, a fullstack developer.",
  email: 'fssher107@gmail.com',
  repo: 'https://github.com/WayneLai0127/personal-portfolio'
}

export interface Page {
  title: string
  href: string
  children?: Page[]
}

// Every page of the site, in menu order.
export const pages: Page[] = [
  { title: 'Introduction', href: '/' },
  { title: 'Educational Background', href: '/education' },
  { title: '資工系專題 - PCDIRDH', href: '/independent-study-cs' },
  {
    title: 'AWS Dev Day 2023',
    href: '/events/aws-dev-day-2023',
    children: [
      {
        title: 'Keynote #1 在 AWS 上改善開發者體驗，深入探討產業最佳實踐',
        href: '/events/aws-dev-day-2023/keynote-1'
      },
      {
        title: 'Keynote #2 用生成式 AI 翻轉數位體驗：影片搜尋和內容審查',
        href: '/events/aws-dev-day-2023/keynote-2'
      }
    ]
  },
  {
    title: 'GDG Devfest Taichung 2023',
    href: '/events/gdg-devfest-taichung-2023',
    children: [
      {
        title: 'Serverless API - Powered w/ GCP',
        href: '/events/gdg-devfest-taichung-2023/workshop-1'
      }
    ]
  },
  { title: 'Port Pulse', href: '/projects/port-pulse' },
  { title: 'Chat+ for Synology', href: '/projects/chat-plus-for-synology' },
  { title: 'Better Line Notification', href: '/projects/better-line-notification' },
  { title: 'Quick History Viewer', href: '/projects/quick-history-viewer' },
  { title: 'zenrc', href: '/projects/zenrc' },
  { title: 'insta-map', href: '/projects/insta-map' },
  {
    title: 'Unit Testing Demystified: Best Practices with Mocha, Sinon, and Proxyquire',
    href: '/tech-notes/unit-tests'
  },
  { title: 'Resume', href: '/resume' }
]
