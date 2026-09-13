/**
 * Platforms a profile URL is recognised as. Anything else is a `website`.
 *
 * @public
 */
export type SocialPlatformId =
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'x'
  | 'facebook'
  | 'threads'
  | 'bluesky'
  | 'mastodon'
  | 'linkedin'
  | 'twitch'
  | 'spotify'
  | 'applemusic'
  | 'soundcloud'
  | 'bandcamp'
  | 'deezer'
  | 'github'
  | 'snapchat'
  | 'pinterest'
  | 'patreon'
  | 'telegram'
  | 'discord'
  | 'vimeo'
  | 'reddit'
  | 'substack'
  | 'tumblr'
  | 'website'

/**
 * What a profile URL turned out to be.
 *
 * @public
 */
export interface SocialProfile {
  platform: SocialPlatformId
  /** Human readable platform name, e.g. `Instagram`. */
  label: string
  /** Account name when the URL carries one, e.g. `@nocturnal`. */
  handle?: string
  /** The URL as it should be linked, with `https://` added when it was left out. */
  url: string
}

/**
 * Options for {@link detectPlatform}.
 *
 * @public
 */
export interface DetectPlatformOptions {
  /** Mastodon instances beyond the well-known ones. */
  mastodonHosts?: string[]
}

/**
 * Display names of every platform.
 *
 * @public
 */
export const PLATFORM_LABELS: Record<SocialPlatformId, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  x: 'X',
  facebook: 'Facebook',
  threads: 'Threads',
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
  linkedin: 'LinkedIn',
  twitch: 'Twitch',
  spotify: 'Spotify',
  applemusic: 'Apple Music',
  soundcloud: 'SoundCloud',
  bandcamp: 'Bandcamp',
  deezer: 'Deezer',
  github: 'GitHub',
  snapchat: 'Snapchat',
  pinterest: 'Pinterest',
  patreon: 'Patreon',
  telegram: 'Telegram',
  discord: 'Discord',
  vimeo: 'Vimeo',
  reddit: 'Reddit',
  substack: 'Substack',
  tumblr: 'Tumblr',
  website: 'Website',
}

const MASTODON_HOSTS = [
  'mastodon.social',
  'mastodon.online',
  'mastodon.world',
  'mas.to',
  'mstdn.social',
  'fosstodon.org',
  'hachyderm.io',
  'chaos.social',
  'troet.cafe',
  'norden.social',
  'social.tchncs.de',
  'det.social',
  'infosec.exchange',
]

/** Path segments that are pages of the platform, not accounts. */
const RESERVED = new Set([
  'p',
  'reel',
  'reels',
  'tv',
  'explore',
  'watch',
  'shorts',
  'embed',
  'channel',
  'c',
  'user',
  'home',
  'search',
  'hashtag',
  'intent',
  'share',
  'sharer',
  'i',
  'pages',
  'groups',
  'profile.php',
  'in',
  'company',
  'artist',
  'album',
  'track',
  'playlist',
  'videos',
])

type Handle = (segments: string[], host: string) => string | undefined

interface Rule {
  platform: Exclude<SocialPlatformId, 'website' | 'mastodon'>
  hosts: RegExp
  handle?: Handle
}

function first(segments: string[]): string | undefined {
  const segment = segments[0]
  if (!segment || RESERVED.has(segment.toLowerCase())) return undefined
  return segment
}

function at(name: string | undefined): string | undefined {
  if (!name) return undefined
  return name.startsWith('@') ? name : `@${name}`
}

function prefixed(segments: string[]): string | undefined {
  return segments[0]?.startsWith('@') ? segments[0] : undefined
}

function subdomain(host: string, domain: string): string | undefined {
  if (host === domain) return undefined
  const name = host.slice(0, -(domain.length + 1))
  return name && name !== 'www' ? name : undefined
}

const RULES: Rule[] = [
  {platform: 'instagram', hosts: /(^|\.)instagram\.com$/, handle: (s) => at(first(s))},
  {platform: 'tiktok', hosts: /(^|\.)tiktok\.com$/, handle: prefixed},
  {platform: 'youtube', hosts: /(^|\.)(youtube\.com|youtu\.be)$/, handle: prefixed},
  {platform: 'x', hosts: /(^|\.)(x\.com|twitter\.com)$/, handle: (s) => at(first(s))},
  {platform: 'facebook', hosts: /(^|\.)(facebook\.com|fb\.com)$/, handle: first},
  {platform: 'threads', hosts: /(^|\.)threads\.(net|com)$/, handle: prefixed},
  {
    platform: 'bluesky',
    hosts: /(^|\.)bsky\.app$/,
    handle: (s) => (s[0] === 'profile' && s[1] && !s[1].startsWith('did:') ? at(s[1]) : undefined),
  },
  {
    platform: 'linkedin',
    hosts: /(^|\.)linkedin\.com$/,
    handle: (s) => (s[0] === 'in' ? s[1] : undefined),
  },
  {platform: 'twitch', hosts: /(^|\.)twitch\.tv$/, handle: first},
  {platform: 'spotify', hosts: /(^|\.)spotify\.com$/},
  {platform: 'applemusic', hosts: /^music\.apple\.com$/},
  {platform: 'soundcloud', hosts: /(^|\.)soundcloud\.com$/, handle: first},
  {
    platform: 'bandcamp',
    hosts: /(^|\.)bandcamp\.com$/,
    handle: (_, host) => subdomain(host, 'bandcamp.com'),
  },
  {platform: 'deezer', hosts: /(^|\.)(deezer\.com|deezer\.page\.link)$/},
  {platform: 'github', hosts: /(^|\.)github\.com$/, handle: first},
  {
    platform: 'snapchat',
    hosts: /(^|\.)snapchat\.com$/,
    handle: (s) => (s[0] === 'add' ? s[1] : undefined),
  },
  {platform: 'pinterest', hosts: /(^|\.)pinterest\.[a-z.]+$/, handle: first},
  {platform: 'patreon', hosts: /(^|\.)patreon\.com$/, handle: first},
  {platform: 'telegram', hosts: /^(t\.me|telegram\.me)$/, handle: (s) => at(first(s))},
  {platform: 'discord', hosts: /(^|\.)(discord\.gg|discord\.com)$/},
  {platform: 'vimeo', hosts: /(^|\.)vimeo\.com$/, handle: first},
  {
    platform: 'reddit',
    hosts: /(^|\.)reddit\.com$/,
    handle: (s) => ((s[0] === 'user' || s[0] === 'u') && s[1] ? `u/${s[1]}` : undefined),
  },
  {
    platform: 'substack',
    hosts: /(^|\.)substack\.com$/,
    handle: (s, host) => subdomain(host, 'substack.com') ?? prefixed(s),
  },
  {
    platform: 'tumblr',
    hosts: /(^|\.)tumblr\.com$/,
    handle: (s, host) => subdomain(host, 'tumblr.com') ?? first(s),
  },
]

function parseUrl(input: string): URL | undefined {
  const raw = input.trim()
  if (!raw || /\s/.test(raw)) return undefined

  const hasScheme = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw)
  // `mailto:` and friends would otherwise be read as a user name in front of a host.
  if (hasScheme && !/^https?:\/\//i.test(raw)) return undefined

  try {
    const url = new URL(hasScheme ? raw : `https://${raw}`)
    return url.hostname.includes('.') ? url : undefined
  } catch {
    return undefined
  }
}

function decode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

function isMastodon(host: string, segments: string[], extra: string[]): boolean {
  const known = [...MASTODON_HOSTS, ...extra.map((entry) => entry.trim().toLowerCase())]
  if (known.includes(host)) return true
  // Instances named after the software, e.g. `mastodon.example.org`.
  return /(^|\.)(mastodon|mstdn)\./.test(host) && Boolean(prefixed(segments))
}

/**
 * Works out which platform a profile URL belongs to and which account it
 * points at.
 *
 * Accepts what editors actually paste, with or without `https://`, with
 * tracking parameters, with `www.` or a mobile subdomain. Returns `undefined`
 * for anything that is not a web address, so a typo is never rendered as a
 * link.
 *
 * @example
 * ```ts
 * detectPlatform('instagram.com/nocturnal?igsh=abc')
 * // => {platform: 'instagram', label: 'Instagram', handle: '@nocturnal', url: 'https://instagram.com/nocturnal?igsh=abc'}
 * ```
 *
 * @public
 */
export function detectPlatform(
  input: string | undefined,
  options: DetectPlatformOptions = {},
): SocialProfile | undefined {
  if (typeof input !== 'string') return undefined
  const url = parseUrl(input)
  if (!url) return undefined

  const host = url.hostname.toLowerCase().replace(/^(www|m|mobile)\./, '')
  const segments = url.pathname.split('/').filter(Boolean).map(decode)
  const href = url.toString()

  const rule = RULES.find((candidate) => candidate.hosts.test(host))
  if (rule) {
    const handle = rule.handle?.(segments, host)
    return {
      platform: rule.platform,
      label: PLATFORM_LABELS[rule.platform],
      url: href,
      ...(handle ? {handle} : {}),
    }
  }

  if (isMastodon(host, segments, options.mastodonHosts ?? [])) {
    const name = prefixed(segments)
    const handle = name ? (name.includes('@', 1) ? name : `${name}@${host}`) : undefined
    return {
      platform: 'mastodon',
      label: PLATFORM_LABELS.mastodon,
      url: href,
      ...(handle ? {handle} : {}),
    }
  }

  return {platform: 'website', label: PLATFORM_LABELS.website, url: href, handle: host}
}

/**
 * The profiles of a person that can actually be linked, in the order the
 * editor entered them. Empty entries, unreadable URLs and duplicates are
 * dropped.
 *
 * @public
 */
export function usableProfiles(
  links: unknown,
  options: DetectPlatformOptions = {},
): SocialProfile[] {
  if (!Array.isArray(links)) return []

  const seen = new Set<string>()
  return links.flatMap((link) => {
    const profile = detectPlatform(typeof link === 'string' ? link : undefined, options)
    if (!profile || seen.has(profile.url)) return []
    seen.add(profile.url)
    return [profile]
  })
}
