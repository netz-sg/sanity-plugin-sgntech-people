import type {PeopleValue, PersonPhoto, PersonValue} from './types'

/**
 * People worth rendering, which means everyone with a name. An editor who adds
 * a row and never fills it in leaves an empty object behind, and that should
 * not turn into a blank card.
 *
 * @public
 */
export function usablePeople(value: PeopleValue | undefined): PersonValue[] {
  if (!Array.isArray(value?.people)) return []
  return value.people.filter((person) => Boolean(person?.name?.trim()))
}

/**
 * Up to two letters for a placeholder when there is no photo. Takes the first
 * and the last word, so `Ada Marie Lovelace` becomes `AL`.
 *
 * @public
 */
export function initials(name: string | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''

  const letter = (word: string | undefined) => Array.from(word ?? '')[0] ?? ''
  const firstLetter = letter(words[0])
  const lastLetter = words.length > 1 ? letter(words[words.length - 1]) : ''
  return `${firstLetter}${lastLetter}`.toUpperCase()
}

/**
 * The alternative text for a photo. Uses the text written on the block or in
 * the Media Library and otherwise returns an empty string. The name is printed
 * right next to the photo, so repeating it in `alt` would make a screen reader
 * announce every person twice.
 *
 * @public
 */
export function photoAlt(person: PersonValue | undefined): string {
  return (person?.photo?.alt ?? person?.photo?.asset?.altText ?? '').trim()
}

/**
 * Options for {@link photoUrl}.
 *
 * @public
 */
export interface PhotoUrlOptions {
  /** Edge length of the square image in pixels. Defaults to `240`. */
  size?: number
  /** Needed to build the URL from a bare asset reference, without `asset->`. */
  projectId?: string
  dataset?: string
  /** Build the URL yourself, for example with `@sanity/image-url`. */
  resolveImageUrl?: (photo: PersonPhoto) => string | undefined
}

const ASSET_REF = /^image-([a-f0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/i
const ASSET_URL = /-(\d+)x(\d+)\.[a-z0-9]+(?:$|\?)/i

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function dimensions(photo: PersonPhoto, url: string): {width: number; height: number} | undefined {
  const fromMeta = photo.asset?.metadata?.dimensions
  if (fromMeta?.width && fromMeta.height) return {width: fromMeta.width, height: fromMeta.height}

  const fromRef = (photo.asset?._ref ?? photo.asset?._id ?? '').match(ASSET_REF)
  if (fromRef) return {width: Number(fromRef[2]), height: Number(fromRef[3])}

  const fromUrl = url.match(ASSET_URL)
  if (fromUrl) return {width: Number(fromUrl[1]), height: Number(fromUrl[2])}
  return undefined
}

function baseUrl(photo: PersonPhoto, options: PhotoUrlOptions): string | undefined {
  if (photo.asset?.url) return photo.asset.url

  const match = (photo.asset?._ref ?? photo.asset?._id ?? '').match(ASSET_REF)
  if (!match || !options.projectId || !options.dataset) return undefined
  const [, hash, width, height, format] = match
  return `https://cdn.sanity.io/images/${options.projectId}/${options.dataset}/${hash}-${width}x${height}.${format}`
}

/**
 * A square image URL for a person's photo that honours the crop and hotspot
 * set in the Studio.
 *
 * The largest square inside the crop is placed as close to the hotspot as the
 * crop allows, which is what `@sanity/image-url` does as well. A face marked in
 * the Studio therefore stays in the picture. Works from a dereferenced
 * `asset->url` or, given `projectId` and `dataset`, from the bare reference.
 *
 * @public
 */
export function photoUrl(
  photo: PersonPhoto | undefined,
  options: PhotoUrlOptions = {},
): string | undefined {
  if (!photo?.asset) return undefined

  const resolved = options.resolveImageUrl?.(photo)
  if (resolved) return resolved

  const url = baseUrl(photo, options)
  if (!url) return undefined
  // Only the Sanity CDN understands the parameters below.
  if (!url.startsWith('https://cdn.sanity.io/')) return url

  const size = Math.max(1, Math.round(options.size ?? 240))
  const params = new URLSearchParams()
  const box = dimensions(photo, url)

  if (box) {
    const crop = photo.crop ?? {top: 0, bottom: 0, left: 0, right: 0}
    const cropLeft = crop.left * box.width
    const cropTop = crop.top * box.height
    const cropWidth = (1 - crop.left - crop.right) * box.width
    const cropHeight = (1 - crop.top - crop.bottom) * box.height
    const side = Math.min(cropWidth, cropHeight)

    const centerX = photo.hotspot ? photo.hotspot.x * box.width : cropLeft + cropWidth / 2
    const centerY = photo.hotspot ? photo.hotspot.y * box.height : cropTop + cropHeight / 2
    const left = clamp(centerX - side / 2, cropLeft, cropLeft + cropWidth - side)
    const top = clamp(centerY - side / 2, cropTop, cropTop + cropHeight - side)

    params.set('rect', [left, top, side, side].map((n) => Math.round(n)).join(','))
  } else if (photo.hotspot) {
    params.set('crop', 'focalpoint')
    params.set('fp-x', String(photo.hotspot.x))
    params.set('fp-y', String(photo.hotspot.y))
  }

  params.set('w', String(size))
  params.set('h', String(size))
  params.set('fit', 'crop')
  params.set('auto', 'format')

  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}${params.toString().replace(/%2C/g, ',')}`
}
