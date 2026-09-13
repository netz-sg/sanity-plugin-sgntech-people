/**
 * A Sanity image asset as it comes back from GROQ, either as a plain reference
 * (`_ref`) or dereferenced with `asset->`.
 *
 * @public
 */
export interface PersonPhotoAsset {
  _id?: string
  _ref?: string
  url?: string
  altText?: string | null
  metadata?: {
    lqip?: string
    dimensions?: {width?: number; height?: number}
  }
}

/**
 * The portrait of a person, including the crop and hotspot set in the Studio.
 *
 * @public
 */
export interface PersonPhoto {
  _type?: string
  asset?: PersonPhotoAsset
  /** Alternative text. Falls back to the person's name. */
  alt?: string
  hotspot?: {x: number; y: number; height?: number; width?: number}
  crop?: {top: number; bottom: number; left: number; right: number}
}

/**
 * One person mentioned in the article.
 *
 * @public
 */
export interface PersonValue {
  _key?: string
  _type?: string
  name?: string
  /** Shown under the name, e.g. `Singer` or `Founder of X`. */
  role?: string
  photo?: PersonPhoto
  /** Profile URLs. The platform is detected from each URL, never stored. */
  links?: string[]
}

/**
 * The value stored by the `peopleBlock` object type.
 *
 * @public
 */
export interface PeopleValue {
  _key?: string
  _type?: string
  /** Optional line above the people, e.g. `In this article`. */
  heading?: string
  people?: PersonValue[]
}

/**
 * Configuration for the plugin.
 *
 * @public
 */
export interface PeopleConfig {
  /** Block type name. Defaults to `peopleBlock`. */
  name?: string
  /** Label in the insert menu. Defaults to `People`. */
  title?: string
  /** Upper limit for people in one block. Unlimited by default. */
  maxPeople?: number
  /** Make the photo mandatory. Defaults to `false`. */
  requirePhoto?: boolean
  /** Adds the role field. Defaults to `true`. */
  roles?: boolean
  /** Enables the hotspot and crop editor on photos. Defaults to `true`. */
  hotspot?: boolean
  /**
   * Hosts of Mastodon instances beyond the well-known ones, e.g.
   * `['social.example.org']`. Pass the same list to the renderer.
   */
  mastodonHosts?: string[]
}
