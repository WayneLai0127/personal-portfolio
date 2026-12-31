# Personal Portfolio

Wayne's portfolio site: <https://wayne-swe.vercel.app>

Built with [Astro](https://astro.build). Every page is hand-written HTML in an `.astro` file, with no Markdown or MDX.

## Run it

```shell
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # type check, then build to dist/
pnpm preview  # serve the build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/pages/` | One file per page. The path is the URL |
| `src/data/site.ts` | Site details and the list of all pages |
| `src/data/keyboard.ts` | What each key on the home page says and opens |
| `src/data/events.ts` | Conference badges |
| `src/data/previews.ts` | Link preview pictures, stored in `public/og/` |
| `src/scripts/keyboard.js` | The 3D keyboard, drawn with three.js |
| `src/scripts/legends.js` | The lettering on the keys |
| `src/scripts/event-badges.js` | The hanging badges on `/events` |
| `src/components/PlaceSwitch.astro` | The Office/Home switch. The colours, light and sound of the two keyboards are in `PLACES` in `src/data/keyboard.ts` |
| `src/styles/home.css` | The plain home page |
| `src/styles/simple.css` | What the simple view changes on every page |
| `src/layouts/Base.astro` | Page head, header and menu |
| `src/components/` | Parts of the inner pages, such as `InnerPage` (the page frame), `Keyboard` (the board at the foot) and `Figure` (resized images) |
| `src/assets/` | Images. The build resizes them and removes photo metadata, such as location |
| `src/snippets/` | Code samples shown in articles |

## The home page

Browsers with WebGL 2 get the keyboard. Others get a plain page with the same text and links.

That plain page is also the home of the simple view. The "Simple view" button or `/?plain` turns it on, and "Keyboard view" or `/?keyboard` turns it off. The choice is remembered, and inner pages then leave out the keyboard and all motion.

## Add things

- **A page:** create the file in `src/pages/` and add it to `src/data/site.ts`. To give it a key, add it to `src/data/keyboard.ts`. The boards on the inner pages use the same keys.
- **A badge:** put a straight front photo in `src/assets/badges/` and add the event to `src/data/events.ts`.
