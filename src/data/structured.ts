import { pages, site } from './site'

export interface Article {
  headline: string
  /** YYYY-MM-DD */
  published: string
}

const home = (base: URL) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: site.title, alternateName: base.host, url: base.href },
    {
      '@type': 'ProfilePage',
      url: base.href,
      mainEntity: {
        '@type': 'Person',
        name: site.title,
        url: base.href,
        jobTitle: 'Backend developer',
        worksFor: { '@type': 'Organization', name: '97 Technology' },
        workLocation: { '@type': 'Place', name: 'Taichung, Taiwan' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'National Chung Hsing University' },
        sameAs: ['https://github.com/WayneLai0127']
      }
    }
  ]
})

const articleData = ({ headline, published }: Article, url: URL, base: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline,
  url: url.href,
  datePublished: published,
  author: { '@type': 'Person', name: site.title, url: base.href }
})

// Only pages below another page, such as the event notes, have a trail
const breadcrumbs = (path: string, base: URL) => {
  const trail = pages
    .flatMap((page) => [page, ...(page.children ?? [])])
    .filter(({ href }) => href !== '/' && (path === href || path.startsWith(`${href}/`)))
  return (
    trail.length > 1 && {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(({ title, href }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: title,
        item: new URL(href, base).href
      }))
    }
  )
}

/** JSON-LD blocks for a page */
export const structuredData = (url: URL, base: URL, article?: Article) =>
  [url.pathname === '/' && home(base), article && articleData(article, url, base), breadcrumbs(url.pathname, base)].filter(Boolean)
