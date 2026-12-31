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
| `src/layouts/Base.astro` | Page head, header and menu |
| `src/components/` | `Figure` (resized images with captions), `CodeBlock` (highlighted code), `ProjectTitle` and `Keycaps` (a project's languages) |
| `src/data/site.ts` | Site details and the list of all pages |
| `src/assets/` | Images. The build resizes them and removes photo metadata, such as location |
| `src/snippets/` | Code samples shown in articles |

To add a page, create the file in `src/pages/` and add it to `src/data/site.ts`.
