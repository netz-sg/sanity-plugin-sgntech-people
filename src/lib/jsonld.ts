import {photoUrl, usablePeople, type PhotoUrlOptions} from './people'
import {usableProfiles, type DetectPlatformOptions} from './platforms'
import type {PeopleValue} from './types'

/**
 * Options for {@link peopleJsonLd}.
 *
 * @public
 */
export interface PeopleJsonLdOptions extends PhotoUrlOptions, DetectPlatformOptions {}

/**
 * The people of a block as `schema.org/Person` objects, meant for the
 * `mentions` or `about` property of the article's own JSON-LD.
 *
 * Profile URLs go into `sameAs`, which is how search engines tie a name on a
 * page to one particular person rather than everybody who shares it. The role
 * becomes `description`: it says what somebody is in the context of the
 * article, which is not necessarily a job title.
 *
 * @example
 * ```ts
 * const article = {
 *   '@context': 'https://schema.org',
 *   '@type': 'NewsArticle',
 *   headline: post.title,
 *   mentions: post.body.filter((block) => block._type === 'peopleBlock').flatMap((block) => peopleJsonLd(block)),
 * }
 * ```
 *
 * @public
 */
export function peopleJsonLd(
  value: PeopleValue | undefined,
  options: PeopleJsonLdOptions = {},
): Record<string, unknown>[] {
  return usablePeople(value).map((person) => {
    const entry: Record<string, unknown> = {'@type': 'Person', 'name': (person.name ?? '').trim()}

    const description = (person.role ?? '').trim()
    if (description) entry.description = description

    const image = photoUrl(person.photo, {size: 800, ...options})
    if (image) entry.image = image

    const sameAs = usableProfiles(person.links, options).map((profile) => profile.url)
    if (sameAs.length > 0) entry.sameAs = sameAs

    return entry
  })
}
