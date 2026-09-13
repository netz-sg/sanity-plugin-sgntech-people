/**
 * Framework-side entry point with the React renderer for people blocks. This
 * entry imports neither `sanity` nor `@sanity/ui`, so it can be used in a
 * Next.js, Remix or Astro app without pulling the Studio into the bundle.
 *
 * ```ts
 * import {People, peopleJsonLd} from 'sanity-plugin-sgntech-people/render'
 * ```
 *
 * @packageDocumentation
 */

export {People, type PeopleLabels, type PeopleProps} from './render/People'
export {
  createPeoplePortableTextComponents,
  PeopleBlock,
  peoplePortableTextComponents,
} from './render/portableText'
export {GENERIC_ICON, PLATFORM_ICONS} from './render/icons'
export {ensurePeopleStyles, peopleStyles} from './render/styles'
export {peopleJsonLd, type PeopleJsonLdOptions} from './lib/jsonld'
export {initials, photoAlt, photoUrl, usablePeople, type PhotoUrlOptions} from './lib/people'
export {
  detectPlatform,
  PLATFORM_LABELS,
  usableProfiles,
  type DetectPlatformOptions,
  type SocialPlatformId,
  type SocialProfile,
} from './lib/platforms'
export type {PeopleValue, PersonPhoto, PersonPhotoAsset, PersonValue} from './lib/types'
