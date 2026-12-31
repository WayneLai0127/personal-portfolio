import { jobs } from './jobs';

const jobText = (name: string) => jobs.find(({ place }) => place.startsWith(name))!.text!;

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
// The two boards: the NiZ in daylight at the office, the Lucky65 under a desk lamp at home. Colours here win over BOARD.
// `sound` names an entry of SOUNDS.
export const PLACES = {
  office: {
    sound: 'topre', lowercase: false, caseRough: 0.62, caseMetal: 0,
    haze: 0xe9e4da, main: 0xffdcb4, mainPower: 3.2, sky: 0xfaf9f6, ground: 0xb9b5aa, skyPower: 2.5, fill: 0xdfe9ff, fillPower: 0.4,
    well: 0xfff6e6, keyPower: 0.6, sheet: 0xfbf7ee, sheetGlow: 0.42,
  },
  home: {
    sound: 'tactile', lowercase: true, caseColor: 0xf8f0da, capColor: 0xfdf8ec, caseRough: 0.4, caseMetal: 0.12,
    // The set has one accent key, printed ⊖. Put its KeyboardEvent.code here, like 'Escape', to show it.
    accentKey: null as string | null,
    deskColor: 0x45665f,
    haze: 0x1a1a17, main: 0xffdfb8, mainPower: 780, sky: 0xaaa6a4, ground: 0xa08c70, skyPower: 0.85, fill: 0xffead4, fillPower: 1.2,
    well: 0xffc46e, keyPower: 2.4, sheet: 0xf8e6c4, sheetGlow: 0.52,
  },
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
  /** One line under the name when you point at the key */
  note?: string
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
  KeyA: { k: 'A', g: 'me', cap: 'About\nme', title: 'About me', kind: 'Wayne', from: ['#about', '#keyboards', '#languages'] },
  KeyP: { note: "See what's on a port. Stop it.", k: 'P', g: 'app', cap: 'Port\nPulse', title: 'Port Pulse', kind: 'Mac menu bar app',
    body: ['Shows what is listening on a port, its process and how long it has been up. And stops it.'], demo: 'pp',
    links: [{ label: 'More about Port Pulse', href: '/projects/port-pulse' }] },
  KeyC: { note: "A keyboard-first Mac app for Synology Chat.", k: 'C', g: 'app', cap: 'Chat+', title: 'Chat+ for Synology', kind: 'Mac app',
    body: ['A keyboard-first Mac app. <span class="keys-line"><kbd>⌘</kbd><kbd>T</kbd></span> jumps to any conversation.'], demo: 'chat',
    links: [{ label: 'More about Chat+', href: '/projects/chat-plus-for-synology' }] },
  KeyL: { note: "Recent LINE messages, stacked. No read receipt.", k: 'L', g: 'app', cap: 'Better\nLine', title: 'Better Line Notification', kind: 'Android app',
    body: ['Stacks a LINE chat’s recent messages into one notification, without sending a read receipt.'], demo: 'line',
    links: [{ label: 'More about Better Line Notification', href: '/projects/better-line-notification' }] },
  KeyH: { note: "Find that page again with Alt+1.", k: 'H', g: 'app', cap: 'Quick\nHistory', title: 'Quick History Viewer', kind: 'Chrome extension',
    body: ['<span class="keys-line"><kbd>⌥</kbd><kbd>1</kbd></span> lists the pages you visited on the site you are on.'], demo: 'hist',
    links: [{ label: 'More about Quick History Viewer', href: '/projects/quick-history-viewer' }] },
  KeyZ: { note: "A small thank-you to Arc.", k: 'Z', g: 'app', cap: 'zenrc', title: 'zenrc', kind: 'Zen Browser',
    body: ['Styles and settings for Zen Browser. A small thank-you to Arc.'], demo: 'zen',
    links: [{ label: 'More about zenrc', href: '/projects/zenrc' }] },
  KeyI: { note: "Instagram posts about places, on a map.", k: 'I', g: 'app', cap: 'insta-\nmap', title: 'insta-map', kind: 'Web app',
    body: ['Shows Instagrammers’ posts about places on a map.'],
    links: [{ label: 'More about insta-map', href: '/projects/insta-map' }] },
  Digit1: { note: "Information Management, plus Computer Science.", k: '1', g: 'time', cap: '2018\nNCHU', title: 'National Chung Hsing University', kind: 'Timeline, 1 of 4',
    body: ['Information Management, double major in Computer Science.'], when: '2018/09 to 2022/06', where: 'Taichung', short: 'NCHU', yr: '2018',
    links: [{ label: 'Education', href: '/education' }, { label: 'College project (in Chinese)', href: '/independent-study-cs' }] },
  Digit2: { k: '2', g: 'time', cap: '2021\nTankong', title: 'Tankong Precision Technology', kind: 'Timeline, 2 of 4',
    body: ['Intern assistant engineer.', jobText('Tankong')], when: '2021/09 to 2022/06', where: 'Taichung', short: 'Tankong', yr: '2021' },
  Digit3: { k: '3', g: 'time', cap: '2022\nBrilltek', title: 'Brilltek Technology', kind: 'Timeline, 3 of 4',
    body: ['Backend developer.', jobText('Brilltek')], when: '2022/06 to 2023/05', where: 'Taichung', short: 'Brilltek', yr: '2022' },
  Digit4: { note: "Backend developer, unofficial tool guy.", k: '4', g: 'time', cap: 'now\n97 Tech', title: '97 Technology', kind: 'Timeline, 4 of 4',
    body: ['Backend developer, unofficial tool guy.'], when: '2023/12 to present', where: 'Taichung', short: '97 Technology', yr: '2023' },
  KeyU: { k: 'U', g: 'write', cap: 'Unit\ntests', title: 'Unit testing with Mocha, Sinon and Proxyquire', kind: 'Article', long: true, short: 'Unit test article',
    body: [],
    links: [{ label: 'Read the article', href: '/tech-notes/unit-tests' }] },
  KeyE: { note: "Eight badges so far: AWS, CYBERSEC, DevDays and GDG.", k: 'E', g: 'write', cap: 'Events', title: 'Events', kind: 'Conference badges', goto: '/events' },
  KeyR: { k: 'R', g: 'write', cap: 'Resume', title: 'Resume', kind: 'Resume', body: [],
    links: [{ label: 'Open the resume', href: '/resume' }] },
};
export const ORDER = ['KeyA','KeyP','KeyC','KeyL','KeyH','KeyZ','KeyI','Digit1','Digit2','Digit3','Digit4','KeyU','KeyE','KeyR'];
export const TIME = ['Digit1','Digit2','Digit3','Digit4'];
export const GROUP_NAME = { me: 'About', app: 'Things I built', time: 'Timeline', write: 'Writing, events, resume' };
export const LIST_KEY = { code: 'Slash', cap: 'List', title: 'List everything' };
export const nameOf = (it: Item) => it.short && it.long ? it.short : it.title;
