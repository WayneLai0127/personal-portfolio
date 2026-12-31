import { ITEMS } from '../data/keyboard'

export interface Key {
  legend: string
  /** Width in key units */
  width?: number
  /** Left out on phones, where only the letter block fits */
  wide?: boolean
  name?: string
  /** The name as printed on the key */
  cap?: string
  href?: string
  /** Other pages that belong to this key */
  also?: string[]
}

const caps = (legends: string): Key[] => [...legends].map((legend) => ({ legend }))
const wide = (legend: string, width = 1): Key => ({ legend, width, wide: true })
const pageKeys: Record<string, Omit<Key, 'legend'>> = {
  '/': { name: 'All pages', cap: 'List', href: '/#pages' }
}
for (const { k, title, cap, goto, links = [] } of Object.values(ITEMS)) {
  const [href, ...also] = goto ? [goto] : links.map((link) => link.href)
  if (href) pageKeys[k] = { name: title, cap, href, also }
}

const esc: Key = { legend: 'esc', name: 'Wayne', cap: 'Wayne', href: '/' }

// The home page's keyboard: 65%, US layout, Mac modifiers.
export const rows: Key[][] = [
  [esc, ...caps('1234567890'), wide('-'), wide('='), wide('⌫', 2), wide('~')],
  [wide('⇥', 1.5), ...caps('QWERTYUIOP'), wide('['), wide(']'), wide('\\', 1.5), wide('⌦')],
  [wide('⇪', 1.75), ...caps('ASDFGHJKL'), wide(';'), wide("'"), wide('↩', 2.25), wide('⇞')],
  [wide('⇧', 2.25), ...caps('ZXCVBNM'), wide(','), wide('.'), ...caps('/'), wide('⇧', 1.75), wide('↑'), wide('⇟')],
  [
    wide('⌃', 1.25), wide('⌥', 1.25), wide('⌘', 1.25), { legend: '', width: 6.25 },
    wide('⌘'), wide('⌥'), wide('fn'), wide('←'), wide('↓'), wide('→')
  ]
].map((row) => row.map((key) => ({ ...key, ...pageKeys[key.legend] })))

/** The key that opens a page. Event notes belong to Events, and an unknown page to esc. */
export function keyFor(path: string): Key {
  const owns = ({ href, also = [] }: Key) =>
    href !== '/' && [href, ...also].some((page) => page && (path === page || path.startsWith(`${page}/`)))
  return rows.flat().find(owns) ?? esc
}
/** The accessible name starts with the words printed on the key, for people who speak to click. */
export function labelFor({ name = '', cap = '' }: Key) {
  const printed = cap.replace('-\n', '-').replace('\n', ' ')
  return name.toLowerCase().includes(printed.toLowerCase()) ? name : `${printed}: ${name}`
}
export const currentPath = (url: URL) => url.pathname.replace(/\/$/, '')
