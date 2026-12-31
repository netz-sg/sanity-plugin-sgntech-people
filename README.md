<!-- Social preview / OpenGraph image -->
<p align="center">
  <img src="https://raw.githubusercontent.com/netz-sg/sanity-plugin-sgntech-people/main/assets/og-image.png" alt="sanity-plugin-sgntech-people, a people block for Sanity Studio" width="640" />
</p>

<h1 align="center">sanity-plugin-sgntech-people</h1>

<p align="center">
  The people an article is about, as a Portable Text block. Photo, name, role and social profiles, with the platform recognised from the URL.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/sanity-plugin-sgntech-people"><img alt="npm version" src="https://img.shields.io/npm/v/sanity-plugin-sgntech-people.svg?style=flat-square" /></a>
  <a href="./LICENSE"><img alt="license" src="https://img.shields.io/npm/l/sanity-plugin-sgntech-people.svg?style=flat-square" /></a>
</p>

---

## What you get

- **One person or a whole lineup.** A news item about a single artist and a festival report with twelve names use the same block, placed wherever it belongs in the text.
- **Paste a URL, get the icon.** Instagram, TikTok, YouTube, X, Facebook, Threads, Bluesky, Mastodon, LinkedIn, Spotify and more are recognised from the address. The Studio shows under each field what a link was recognised as, so a typo is caught before publishing.
- **Nothing about the platform is stored.** Only the URL goes into the dataset. Support for a new platform in a later version applies to every old article as well.
- **Photos cropped around the face.** The hotspot set in the Studio decides where the square sits, without `@sanity/image-url`.
- **Accessible by default.** Links are announced as "Mara Lindqvist on Instagram", the photo does not repeat the name printed next to it, and people without a photo get their initials.
- **`schema.org/Person` with `sameAs`** for the article's `mentions`, so search engines can tell which person of that name is meant.
- **A renderer without a design of its own.** No colours and no fonts, every size is a CSS custom property.

## Installation

```sh
npm install sanity-plugin-sgntech-people
```

Sanity Studio 6.27 or newer, or Studio 7 (Sanity UI v4), React 19.2.2 and Node.js 22.12 or newer. For Studio v5 or v6 releases before 6.9.2, install version 1.x; for 6.9.2 to 6.26, version 2.x.

## Usage

```ts
// sanity.config.ts
import {defineArrayMember, defineConfig, defineField, defineType} from 'sanity'
import {people} from 'sanity-plugin-sgntech-people'

export default defineConfig({
  plugins: [people()],
  schema: {
    types: [
      defineType({
        type: 'document',
        name: 'post',
        fields: [
          defineField({type: 'string', name: 'title'}),
          defineField({
            type: 'array',
            name: 'body',
            of: [defineArrayMember({type: 'block'}), defineArrayMember({type: 'peopleBlock'})],
          }),
        ],
      }),
    ],
  },
})
```

The block then shows up in the insert menu of the body as **People**. Each person has a photo, a
name, an optional role and a list of profile URLs, one per row.

### Options

```ts
people({
  name: 'peopleBlock', // block type name
  title: 'People',
  maxPeople: undefined, // e.g. 6
  requirePhoto: false,
  roles: true, // adds the role field
  hotspot: true, // hotspot and crop editor on photos
  mastodonHosts: [], // e.g. ['social.example.org']
})
```

Mastodon runs on thousands of servers, so only the well-known instances and hosts named
`mastodon.*` or `mstdn.*` are recognised on their own. Add your own with `mastodonHosts` and pass
the same list to the renderer.

## Rendering

```tsx
import {PortableText} from '@portabletext/react'
import {createPeoplePortableTextComponents} from 'sanity-plugin-sgntech-people/render'

const components = createPeoplePortableTextComponents({
  projectId: 'your-project-id',
  dataset: 'production',
  headingAs: 'h2',
})

export function Article({post}) {
  return <PortableText value={post.body} components={components} />
}
```

With `projectId` and `dataset` the renderer builds photo URLs from the plain asset reference, so the
GROQ query needs no `asset->`. Without them, dereference the asset instead.

```groq
*[_type == "post"][0]{..., body[]{..., _type == "peopleBlock" => {..., people[]{..., photo{..., asset->}}}}}
```

The component can also be used on its own.

```tsx
import {People} from 'sanity-plugin-sgntech-people/render'

export function PeopleInArticle({block}) {
  return <People value={block} projectId="your-project-id" dataset="production" />
}
```

### Props

| Prop              | Default | What it does                                                    |
| ----------------- | ------- | --------------------------------------------------------------- |
| `value`           |         | The `peopleBlock` value                                         |
| `headingAs`       | `p`     | Element for the heading, `h2`, `h3`, `h4` or `p`                |
| `imageSize`       | `240`   | Edge length of the requested photo in pixels                    |
| `projectId`       |         | Builds photo URLs from bare asset references, with `dataset`    |
| `resolveImageUrl` |         | Build photo URLs yourself, for example with `@sanity/image-url` |
| `mastodonHosts`   | `[]`    | Same list as in the Studio                                      |
| `showIcons`       | `true`  | Brand icons, or text links when `false`                         |
| `renderIcon`      |         | Replace the icon of a link with your own                        |
| `openInNewTab`    | `false` | Adds `target="_blank"` and `rel="noopener noreferrer"`          |
| `jsonLd`          | `false` | Writes `schema.org/Person` JSON-LD next to the block            |
| `injectStyles`    | `true`  | Adds the structural stylesheet once                             |
| `labels`          | English | `region` and `profile(name, profile)` for translations          |

A German site, for example.

```tsx
<People
  value={block}
  labels={{
    region: 'Personen in diesem Artikel',
    profile: (name, profile) => `${name} auf ${profile.label}`,
  }}
/>
```

### Styling

A single person is laid out as one row with a larger photo. Several people flow into as many
columns as there is room for. Every value is a custom property with its default at the point of
use, so setting one on any ancestor works.

```css
.article {
  --sgn-people-photo-size: 3.5rem;
  --sgn-people-single-photo-size: 6rem;
  --sgn-people-min-width: 18rem;
  --sgn-people-photo-radius: 0.5rem;
  --sgn-people-icon-size: 1.25rem;
}
```

Every link carries `data-platform`, so brand colours are one selector away.

```css
.sgn-people__link[data-platform='instagram']:hover {
  color: #e4405f;
}
```

The full list of properties is in [`src/render/styles.ts`](./src/render/styles.ts).

## JSON-LD

The people belong into the markup of the article itself, as `mentions`. `peopleJsonLd` returns
them in that shape, with the role as `description` and the profile URLs as `sameAs`.

```ts
import {peopleJsonLd} from 'sanity-plugin-sgntech-people/render'

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  'headline': post.title,
  'mentions': post.body
    .filter((block) => block._type === 'peopleBlock')
    .flatMap((block) => peopleJsonLd(block, {projectId, dataset})),
}
```

For pages without article markup, `jsonLd` on the component writes the same data next to the
block.

## Recognised platforms

Instagram, TikTok, YouTube, X and Twitter, Facebook, Threads, Bluesky, Mastodon, LinkedIn, Twitch,
Spotify, Apple Music, SoundCloud, Bandcamp, Deezer, GitHub, Snapchat, Pinterest, Patreon, Telegram,
Discord, Vimeo, Reddit, Substack and Tumblr. Every other address is shown as a website.

`detectPlatform` is exported from both entry points, if you need the same logic elsewhere.

```ts
detectPlatform('instagram.com/nocturnal?igsh=abc')
// {platform: 'instagram', label: 'Instagram', handle: '@nocturnal', url: 'https://instagram.com/nocturnal?igsh=abc'}
```

## What is stored

```json
{
  "_type": "peopleBlock",
  "heading": "In this article",
  "people": [
    {
      "_type": "mentionedPerson",
      "_key": "a1b2c3",
      "name": "Mara Lindqvist",
      "role": "Vocals, Nocturnal",
      "photo": {
        "_type": "image",
        "asset": {"_type": "reference", "_ref": "image-abc123-1200x1600-jpg"},
        "hotspot": {"x": 0.52, "y": 0.31, "width": 0.4, "height": 0.3}
      },
      "links": ["https://www.instagram.com/mara", "https://www.tiktok.com/@mara"]
    }
  ]
}
```

## Develop

```sh
npm install
npm test            # platform detection, photo crops, JSON-LD and the renderer
npm run lint
npm run build
npm run icons       # regenerates src/render/icons.ts from simple-icons
npm run link-watch
```

Built with [@sanity/plugin-kit](https://github.com/sanity-io/plugins/tree/main/packages/@sanity/plugin-kit).

Brand icons come from [Simple Icons](https://simpleicons.org) (CC0). The marks remain trademarks of
their owners. LinkedIn asked Simple Icons to remove its logo, so LinkedIn links get the generic link
icon.

## License

MIT © SGNTech
