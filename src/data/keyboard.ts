// The look of the board. Each key is [KeyboardEvent.code, legend, width in units (default 1)].
export const BOARD = {
  caseColor: 0xd6d3cb,
  plateColor: 0x8f8c84,
  capColor: 0xfdfcf8,
  deskColor: 0x6d8f82,
  // keys right of the space bar, before the arrows (3u in total)
  rightModifiers: [['MetaRight', '⌘'], ['AltRight', '⌥'], ['Fn', 'fn']],
  // the single column down the right edge, top row to fourth row
  rightColumn: [['Backquote', ['~', '`']], ['Delete', '⌦'], ['PageUp', '⇞'], ['PageDown', '⇟']],
};

interface Item {
  /** Legend, group and the name printed on the cap */
  k: string
  g: 'me' | 'app' | 'time' | 'write'
  cap: string
  title: string
  kind: string
  /** Shorter name for the timeline and the list */
  short?: string
  long?: boolean
  body?: string[]
  when?: string
  where?: string
  yr?: string
  /** Entry of DEMOS shown beside the text */
  demo?: string
  /** Sections of the plain page to copy in */
  from?: string[]
  links?: { label: string; href: string }[]
  /** Leaves for this page instead of opening a panel */
  goto?: string
}

export const ITEMS: Record<string, Item> = {
  KeyA: { k: 'A', g: 'me', cap: 'About\nme', title: 'About me', kind: 'Wayne', from: ['#about', '#languages'] },
  KeyP: { k: 'P', g: 'app', cap: 'Port\nPulse', title: 'Port Pulse', kind: 'Mac menu bar app',
    body: ['Shows what is listening on a port, its process and how long it has been up. And stops it.'], demo: 'pp',
    links: [{ label: 'More about Port Pulse', href: '/projects/port-pulse' }] },
  KeyC: { k: 'C', g: 'app', cap: 'Chat+', title: 'Chat+ for Synology', kind: 'Mac app',
    body: ['A keyboard-first Mac app. <span class="keys-line"><kbd>⌘</kbd><kbd>T</kbd></span> jumps to any conversation.'], demo: 'chat',
    links: [{ label: 'More about Chat+', href: '/projects/chat-plus-for-synology' }] },
  KeyL: { k: 'L', g: 'app', cap: 'Better\nLine', title: 'Better Line Notification', kind: 'Android app',
    body: ['Stacks a LINE chat’s recent messages into one notification, without sending a read receipt.'], demo: 'line',
    links: [{ label: 'More about Better Line Notification', href: '/projects/better-line-notification' }] },
  KeyH: { k: 'H', g: 'app', cap: 'Quick\nHistory', title: 'Quick History Viewer', kind: 'Chrome extension',
    body: ['<span class="keys-line"><kbd>⌥</kbd><kbd>1</kbd></span> lists the pages you visited on the site you are on.'], demo: 'hist',
    links: [{ label: 'More about Quick History Viewer', href: '/projects/quick-history-viewer' }] },
  KeyZ: { k: 'Z', g: 'app', cap: 'zenrc', title: 'zenrc', kind: 'Zen Browser',
    body: ['Styles and settings for Zen Browser. A small thank-you to Arc.'], demo: 'zen',
    links: [{ label: 'More about zenrc', href: '/projects/zenrc' }] },
  KeyI: { k: 'I', g: 'app', cap: 'insta-\nmap', title: 'insta-map', kind: 'Web app',
    body: ['Shows Instagrammers’ posts about places on a map.'],
    links: [{ label: 'More about insta-map', href: '/projects/insta-map' }] },
  Digit1: { k: '1', g: 'time', cap: '2018\nNCHU', title: 'National Chung Hsing University', kind: 'Timeline, 1 of 4',
    body: ['Information Management, double major in Computer Science.'], when: '2018/09 to 2022/06', where: 'Taichung', short: 'NCHU', yr: '2018',
    links: [{ label: 'Educational Background', href: '/education' }, { label: '資工系專題', href: '/independent-study-cs' }] },
  Digit2: { k: '2', g: 'time', cap: '2021\nTankong', title: 'Tankong Precision Technology', kind: 'Timeline, 2 of 4',
    body: ['Intern Assistant Engineer.'], when: '2021/09 to 2022/06', where: 'Taichung', short: 'Tankong', yr: '2021' },
  Digit3: { k: '3', g: 'time', cap: '2022\nBrilltek', title: 'Brilltek Technology', kind: 'Timeline, 3 of 4',
    body: ['Backend Developer.'], when: '2022/06 to 2023/05', where: 'Taichung', short: 'Brilltek', yr: '2022' },
  Digit4: { k: '4', g: 'time', cap: 'now\n97 Tech', title: '97 Technology', kind: 'Timeline, 4 of 4',
    body: ['Backend Developer, unofficial tool guy.'], when: '2023/12 to present', where: 'Taichung', short: '97 Technology', yr: '2023' },
  KeyU: { k: 'U', g: 'write', cap: 'Unit\ntests', title: 'Unit Testing Demystified: Best Practices with Mocha, Sinon, and Proxyquire', kind: 'Article', long: true, short: 'Unit test article',
    body: [],
    links: [{ label: 'Read the article', href: '/tech-notes/unit-tests' }] },
  KeyE: { k: 'E', g: 'write', cap: 'Events', title: 'Conference badges', kind: 'Events', goto: '/events' },
  KeyR: { k: 'R', g: 'write', cap: 'Resume', title: 'Resume', kind: 'Resume', body: [],
    links: [{ label: 'Open the resume', href: '/resume' }] },
};
export const ORDER = ['KeyA','KeyP','KeyC','KeyL','KeyH','KeyZ','KeyI','Digit1','Digit2','Digit3','Digit4','KeyU','KeyE','KeyR'];
export const TIME = ['Digit1','Digit2','Digit3','Digit4'];
export const GROUP_NAME = { me: 'About', app: 'Things I built', time: 'Timeline', write: 'Writing, events, resume' };
export const LIST_KEY = { code: 'Slash', cap: 'List', title: 'List everything' };
export const nameOf = (it: Item) => it.short && it.long ? it.short : it.title;
