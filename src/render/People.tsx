import {useEffect, type ReactNode} from 'react'

import {peopleJsonLd} from '../lib/jsonld'
import {initials, photoAlt, photoUrl, usablePeople} from '../lib/people'
import {usableProfiles, type SocialProfile} from '../lib/platforms'
import type {PeopleValue, PersonPhoto, PersonValue} from '../lib/types'
import {GENERIC_ICON, PLATFORM_ICONS} from './icons'
import {ensurePeopleStyles} from './styles'

/**
 * Words the renderer prints or announces, so a site can translate them.
 *
 * @public
 */
export interface PeopleLabels {
  /** Accessible name of the block when it has no heading of its own. */
  region?: string
  /** Accessible name of a profile link, e.g. `Ada Lovelace on Instagram`. */
  profile?: (name: string, profile: SocialProfile) => string
}

const DEFAULT_LABELS: Required<PeopleLabels> = {
  region: 'People in this article',
  profile: (name, profile) => `${name} on ${profile.label}`,
}

/**
 * Props for {@link People}.
 *
 * @public
 */
export interface PeopleProps {
  /** The `peopleBlock` value from Sanity. */
  value: PeopleValue
  /** Element for the block heading. Defaults to `p`, so it never breaks the outline. */
  headingAs?: 'h2' | 'h3' | 'h4' | 'p'
  /** Edge length of the requested photo in pixels. Defaults to `240`. */
  imageSize?: number
  /** Lets the renderer build photo URLs from bare asset references. */
  projectId?: string
  dataset?: string
  /** Build photo URLs yourself, for example with `@sanity/image-url`. */
  resolveImageUrl?: (photo: PersonPhoto) => string | undefined
  /** Mastodon instances beyond the well-known ones. Use the Studio's list. */
  mastodonHosts?: string[]
  /** Show brand icons for the links. Defaults to `true`. Without, the links are text. */
  showIcons?: boolean
  /** Replace the built-in icon of a link. */
  renderIcon?: (profile: SocialProfile) => ReactNode
  /** Open profile links in a new tab. Defaults to `false`. */
  openInNewTab?: boolean
  /**
   * Emit `schema.org/Person` JSON-LD next to the block. Defaults to `false`,
   * because the people belong into the article's own markup as `mentions`.
   * See `peopleJsonLd`.
   */
  jsonLd?: boolean
  /** Adds the structural stylesheet to the document. Defaults to `true`. */
  injectStyles?: boolean
  className?: string
  labels?: PeopleLabels
}

const BRAND_PAINT = {fill: 'currentColor'}
const OUTLINE_PAINT = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function Icon(props: {profile: SocialProfile}): React.JSX.Element {
  const brand = PLATFORM_ICONS[props.profile.platform]
  return (
    <svg
      className="sgn-people__icon"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
      {...(brand ? BRAND_PAINT : OUTLINE_PAINT)}
    >
      <path d={brand ?? GENERIC_ICON} />
    </svg>
  )
}

function Person(props: {person: PersonValue; options: PeopleProps}): React.JSX.Element {
  const {person, options} = props
  const words = {...DEFAULT_LABELS, ...options.labels}
  const name = (person.name ?? '').trim()
  const role = (person.role ?? '').trim()
  const size = options.imageSize ?? 240
  const src = photoUrl(person.photo, {...options, size})
  const profiles = usableProfiles(person.links, {mastodonHosts: options.mastodonHosts})
  const showIcons = options.showIcons !== false

  return (
    <li className="sgn-people__person">
      {src ? (
        <img
          className="sgn-people__photo"
          src={src}
          alt={photoAlt(person)}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="sgn-people__photo sgn-people__initials" aria-hidden="true">
          {initials(name)}
        </span>
      )}

      <div className="sgn-people__body">
        <p className="sgn-people__name">{name}</p>
        {role && <p className="sgn-people__role">{role}</p>}

        {profiles.length > 0 && (
          <ul className="sgn-people__links">
            {profiles.map((profile) => (
              <li key={profile.url}>
                <a
                  className="sgn-people__link"
                  href={profile.url}
                  data-platform={profile.platform}
                  aria-label={words.profile(name, profile)}
                  title={profile.handle ? `${profile.label} ${profile.handle}` : profile.label}
                  {...(options.openInNewTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
                >
                  {showIcons ? (
                    (options.renderIcon?.(profile) ?? <Icon profile={profile} />)
                  ) : (
                    <span className="sgn-people__link-text">{profile.label}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

/**
 * The people of one block, each with photo, name, role and profile links.
 *
 * A single person is laid out as one row. Several people flow into as many
 * columns as the container has room for. There are no colours or fonts, the
 * block takes both from the page around it.
 *
 * @public
 */
export function People(props: PeopleProps): React.JSX.Element | null {
  const {value, headingAs = 'p', injectStyles = true, className} = props
  const words = {...DEFAULT_LABELS, ...props.labels}

  useEffect(() => {
    if (injectStyles) ensurePeopleStyles()
  }, [injectStyles])

  const list = usablePeople(value)
  if (list.length === 0) return null

  const heading = (value.heading ?? '').trim()
  const Heading = headingAs
  const markup = props.jsonLd
    ? {'@context': 'https://schema.org', '@graph': peopleJsonLd(value, props)}
    : undefined

  return (
    <section
      className={['sgn-people', list.length === 1 ? 'sgn-people--single' : '', className]
        .filter(Boolean)
        .join(' ')}
      data-count={list.length}
      aria-label={heading || words.region}
    >
      {heading && <Heading className="sgn-people__heading">{heading}</Heading>}

      <ul className="sgn-people__list">
        {list.map((person, index) => (
          <Person key={person._key ?? index} person={person} options={props} />
        ))}
      </ul>

      {markup && (
        <script
          type="application/ld+json"
          // JSON-LD has to be raw text, React would escape the quotes otherwise.
          // Escaping `<` keeps a `</script>` inside a string from closing the element.
          dangerouslySetInnerHTML={{__html: JSON.stringify(markup).replace(/</g, '\\u003c')}}
        />
      )}
    </section>
  )
}
