import '@sanity/ui/styles.css'
import {definePlugin} from 'sanity'

import type {PeopleConfig} from './lib/types'
import {createPeopleBlockType} from './schema/peopleBlock'

/**
 * Adds a `peopleBlock` to Sanity Studio, a block in the article body for the
 * people the article is about. One block holds one person or several, each
 * with photo, name, role and links to their profiles. The platform of every
 * link is recognised from the URL, so editors paste addresses and never pick
 * from a list.
 *
 * ```ts
 * import {defineArrayMember, defineConfig, defineField} from 'sanity'
 * import {people} from 'sanity-plugin-sgntech-people'
 *
 * export default defineConfig({
 *   plugins: [people()],
 *   schema: {
 *     types: [
 *       {
 *         type: 'document',
 *         name: 'post',
 *         fields: [
 *           defineField({
 *             type: 'array',
 *             name: 'body',
 *             of: [defineArrayMember({type: 'block'}), defineArrayMember({type: 'peopleBlock'})],
 *           }),
 *         ],
 *       },
 *     ],
 *   },
 * })
 * ```
 *
 * The React renderer lives under `sanity-plugin-sgntech-people/render` and
 * imports neither `sanity` nor `@sanity/ui`.
 *
 * @public
 */
export const people = definePlugin<PeopleConfig | void>((config) => {
  const options = config || {}

  return {
    name: 'sanity-plugin-sgntech-people',
    schema: {types: [createPeopleBlockType(options)]},
  }
})

export {createSocialUrlInput, SocialUrlInput} from './components/SocialUrlInput'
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
export type {
  PeopleConfig,
  PeopleValue,
  PersonPhoto,
  PersonPhotoAsset,
  PersonValue,
} from './lib/types'
export {createPeopleBlockType} from './schema/peopleBlock'
