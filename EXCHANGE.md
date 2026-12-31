# Sanity Exchange submission

Copy-paste sheet for [community.sanity.tools](https://community.sanity.tools). Everything below is
ready to go into the form fields of the same name.

## Title

```
People Block
```

## Description

```
The people an article is about, as a Portable Text block. One block holds a single person or a whole lineup, each with photo, name, role and links to their profiles. Editors paste profile URLs and the plugin recognises the platform from the address, Instagram, TikTok, YouTube, X, Facebook, Threads, Bluesky, Mastodon, LinkedIn, Spotify and more, and shows right under the field what a link was recognised as. Only the URL is stored, so support for a new platform applies to every old article as well. Photos are cropped to a square around the hotspot set in the Studio, without pulling in an image URL builder. The React renderer ships separately from the Studio code and carries no design of its own. Links are announced as "name on platform", photos do not repeat the name printed next to them, people without a photo get their initials, and every size is a CSS custom property. A helper returns the people as schema.org Person objects with sameAs, ready for the mentions of the article's own JSON-LD.
```

## Relative address in the community site

```
sgntech-people
```

Full address `sanity.io/plugins/sgntech-people`

## Author(s)

```
SGNTech (@sgntech)
```

## Main image

**Logo / Icon** `assets/icon.png` in this repository, 300 × 300 PNG.

**Background color** Pick the darkest option available. The icon is drawn on `#0D0E12` with a
`#FF5500` accent, so a dark background blends seamlessly.

## Source code

**Git repository URL**

```
https://github.com/netz-sg/sanity-plugin-sgntech-people
```

**Raw README URL**

```
https://raw.githubusercontent.com/netz-sg/sanity-plugin-sgntech-people/main/README.md
```

## Studio version

```
Studio v3
```

The form only offers N/A, v2 and v3. This plugin targets Studio v6 and v7, which continue the v3
architecture, so v3 is the correct choice among the options given.

## Package URL

```
https://www.npmjs.com/package/sanity-plugin-sgntech-people
```

## Installation command

```
npm i sanity-plugin-sgntech-people
```

## Categories / Solutions

- Portable Text
- Editorial
- Journalism

Pick the closest matches the form offers. The list above is what this plugin actually is.

## Frameworks used

- React
- Next.js

## Integrations & services used

- none

## Contest tags

```
none
```
