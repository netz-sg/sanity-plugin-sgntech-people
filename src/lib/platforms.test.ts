import {describe, expect, it} from 'vitest'

import {detectPlatform, usableProfiles} from './platforms'

describe('detectPlatform', () => {
  it('recognises the big platforms and reads the account', () => {
    const cases: [string, string, string | undefined][] = [
      ['https://www.instagram.com/nocturnal/', 'instagram', '@nocturnal'],
      ['https://www.tiktok.com/@artist', 'tiktok', '@artist'],
      ['https://www.youtube.com/@channel', 'youtube', '@channel'],
      ['https://x.com/sanity_io', 'x', '@sanity_io'],
      ['https://twitter.com/sanity_io', 'x', '@sanity_io'],
      ['https://www.facebook.com/somepage', 'facebook', 'somepage'],
      ['https://www.threads.net/@zuck', 'threads', '@zuck'],
      ['https://bsky.app/profile/sanity.io', 'bluesky', '@sanity.io'],
      ['https://www.linkedin.com/in/jane-doe/', 'linkedin', 'jane-doe'],
      ['https://www.twitch.tv/streamer', 'twitch', 'streamer'],
      ['https://soundcloud.com/band', 'soundcloud', 'band'],
      ['https://nocturnal.bandcamp.com/', 'bandcamp', 'nocturnal'],
      ['https://github.com/netz-sg', 'github', 'netz-sg'],
      ['https://t.me/durov', 'telegram', '@durov'],
      ['https://www.reddit.com/user/spez', 'reddit', 'u/spez'],
      ['https://writer.substack.com', 'substack', 'writer'],
    ]

    for (const [url, platform, handle] of cases) {
      const profile = detectPlatform(url)
      expect(profile?.platform, url).toBe(platform)
      expect(profile?.handle, url).toBe(handle)
    }
  })

  it('knows platforms without an account in the URL', () => {
    expect(detectPlatform('https://open.spotify.com/artist/0OdUWJ0sBjDrqHygGUXeCF')).toMatchObject({
      platform: 'spotify',
      label: 'Spotify',
    })
    expect(detectPlatform('https://music.apple.com/de/artist/x/123')?.platform).toBe('applemusic')
    expect(detectPlatform('https://www.deezer.com/artist/27')?.platform).toBe('deezer')
  })

  it('reads what editors paste without a scheme or with tracking parameters', () => {
    expect(detectPlatform('instagram.com/nocturnal?igsh=abc')).toEqual({
      platform: 'instagram',
      label: 'Instagram',
      handle: '@nocturnal',
      url: 'https://instagram.com/nocturnal?igsh=abc',
    })
    expect(detectPlatform('  m.facebook.com/somepage ')?.platform).toBe('facebook')
  })

  it('does not take pages of a platform for accounts', () => {
    expect(detectPlatform('https://www.instagram.com/p/DbdPtqcDQs3/')?.handle).toBeUndefined()
    expect(detectPlatform('https://www.youtube.com/watch?v=abc')?.handle).toBeUndefined()
    expect(detectPlatform('https://www.facebook.com/profile.php?id=1')?.handle).toBeUndefined()
    expect(detectPlatform('https://bsky.app/profile/did:plc:abc')?.handle).toBeUndefined()
  })

  it('recognises Mastodon on known and configured instances', () => {
    expect(detectPlatform('https://mastodon.social/@user')).toMatchObject({
      platform: 'mastodon',
      handle: '@user@mastodon.social',
    })
    expect(detectPlatform('https://mastodon.example.org/@user')?.platform).toBe('mastodon')
    expect(detectPlatform('https://social.example.org/@user')?.platform).toBe('website')
    expect(
      detectPlatform('https://social.example.org/@user', {mastodonHosts: ['social.example.org']})
        ?.platform,
    ).toBe('mastodon')
  })

  it('treats everything else as a website', () => {
    expect(detectPlatform('https://www.example.com/about')).toEqual({
      platform: 'website',
      label: 'Website',
      handle: 'example.com',
      url: 'https://www.example.com/about',
    })
  })

  it('refuses what is not a web address', () => {
    expect(detectPlatform('')).toBeUndefined()
    expect(detectPlatform(undefined)).toBeUndefined()
    expect(detectPlatform('hello')).toBeUndefined()
    expect(detectPlatform('not a url.com')).toBeUndefined()
    expect(detectPlatform('mailto:someone@example.com')).toBeUndefined()
    expect(detectPlatform('javascript:alert(1)')).toBeUndefined()
    expect(detectPlatform('ftp://example.com/file')).toBeUndefined()
  })
})

describe('usableProfiles', () => {
  it('keeps the order and drops empty, broken and duplicate entries', () => {
    const profiles = usableProfiles([
      'https://www.tiktok.com/@artist',
      '',
      'nope',
      'https://www.instagram.com/nocturnal/',
      'https://www.tiktok.com/@artist',
      42,
    ])
    expect(profiles.map((profile) => profile.platform)).toEqual(['tiktok', 'instagram'])
  })

  it('returns nothing for a missing list', () => {
    expect(usableProfiles(undefined)).toEqual([])
    expect(usableProfiles('https://x.com/a')).toEqual([])
  })
})
