export interface Key {
  legend: string
  /** Width in key units */
  width?: number
  /** Left out on phones, where only the letter block fits */
  wide?: boolean
  name?: string
  href?: string
  /** Other pages that belong to this key */
  also?: string[]
}

const caps = (legends: string): Key[] => [...legends].map((legend) => ({ legend }))
const wide = (legend: string, width = 1): Key => ({ legend, width, wide: true })
const pageKeys: Record<string, Omit<Key, 'legend'>> = {
  '1': { name: 'Degree', href: '/education', also: ['/independent-study-cs'] },
  E: { name: 'Events', href: '/events' },
  R: { name: 'Resume', href: '/resume' },
  U: { name: 'Unit tests', href: '/tech-notes/unit-tests' },
  I: { name: 'insta-map', href: '/projects/insta-map' },
  P: { name: 'Port Pulse', href: '/projects/port-pulse' },
  H: { name: 'Quick History', href: '/projects/quick-history-viewer' },
  L: { name: 'Better Line', href: '/projects/better-line-notification' },
  Z: { name: 'zenrc', href: '/projects/zenrc' },
  C: { name: 'Chat+', href: '/projects/chat-plus-for-synology' },
  '/': { name: 'All pages', href: '/#pages' }
}

const esc: Key = { legend: 'esc', name: 'Wayne', href: '/' }

// The home page's keyboard: 65%, US layout, Mac modifiers.
export const rows: Key[][] = [
  [esc, ...caps('1234567890'), wide('-'), wide('='), wide('delete', 2), wide('~')],
  [wide('tab', 1.5), ...caps('QWERTYUIOP'), wide('['), wide(']'), wide('\\', 1.5), wide('del')],
  [wide('caps lock', 1.75), ...caps('ASDFGHJKL'), wide(';'), wide("'"), wide('return', 2.25), wide('pg up')],
  [wide('shift', 2.25), ...caps('ZXCVBNM'), wide(','), wide('.'), ...caps('/'), wide('shift', 1.75), wide('↑'), wide('pg dn')],
  [
    wide('control', 1.25), wide('option', 1.25), wide('command', 1.25), { legend: '', width: 6.25 },
    wide('cmd'), wide('opt'), wide('fn'), wide('←'), wide('↓'), wide('→')
  ]
].map((row) => row.map((key) => ({ ...key, ...pageKeys[key.legend] })))

/** The key that opens a page. Event notes belong to Events, and an unknown page to esc. */
export function keyFor(path: string): Key {
  const owns = ({ href, also = [] }: Key) =>
    href !== '/' && [href, ...also].some((page) => page && (path === page || path.startsWith(`${page}/`)))
  return rows.flat().find(owns) ?? esc
}
export const currentPath = (url: URL) => url.pathname.replace(/\/$/, '')
