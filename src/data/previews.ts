// Link preview pictures (1200 x 630, in public/og). Pages without one use the home picture.
const home = {
  file: 'home.png',
  alt: 'A white keyboard on a green desk. The key between Q and E is extra wide and reads Wayne.'
}

const previews: Record<string, typeof home> = {
  '/events': {
    file: 'events.jpg',
    alt: 'A wide white key that reads Conference badges, with the AWS Dev Day and Google Developer Groups badges hanging from it.'
  },
  '/projects/port-pulse': {
    file: 'port-pulse.png',
    alt: 'A wide white key that reads Port Pulse, above the app’s menu: port 38200 is running, with a Stop button.'
  },
  '/projects/chat-plus-for-synology': {
    file: 'chat-plus-for-synology.png',
    alt: 'A wide white key that reads Chat+ for Synology, above the app’s switcher listing conversations that match “re”.'
  },
  '/projects/better-line-notification': {
    file: 'better-line-notification.png',
    alt: 'A wide white key that reads Better Line Notification, above one notification with stacked messages from a group chat.'
  },
  '/projects/quick-history-viewer': {
    file: 'quick-history-viewer.png',
    alt: 'A wide white key that reads Quick History Viewer, above the extension’s popup with its search box and visited pages.'
  },
  '/projects/zenrc': {
    file: 'zenrc.png',
    alt: 'A wide white key that reads zenrc, above Zen Browser with its quiet, softly tinted sidebar.'
  },
  '/projects/insta-map': {
    file: 'insta-map.png',
    alt: 'A wide white key that reads insta-map, above a map of plain white keys with three pins dropped on it.'
  }
}

export const previewFor = (pathname: string) => previews[pathname.replace(/\/$/, '')] ?? home
