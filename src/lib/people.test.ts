import {describe, expect, it} from 'vitest'

import {initials, photoAlt, photoUrl, usablePeople} from './people'

describe('usablePeople', () => {
  it('keeps everyone with a name', () => {
    const people = usablePeople({
      people: [{name: 'Ada Lovelace'}, {name: '   '}, {role: 'No name'}, {name: 'Grace Hopper'}],
    })
    expect(people.map((person) => person.name)).toEqual(['Ada Lovelace', 'Grace Hopper'])
  })

  it('returns nothing for an empty block', () => {
    expect(usablePeople(undefined)).toEqual([])
    expect(usablePeople({})).toEqual([])
  })
})

describe('initials', () => {
  it('takes the first and the last word', () => {
    expect(initials('Ada Marie Lovelace')).toBe('AL')
    expect(initials('cher')).toBe('C')
    expect(initials('émile zola')).toBe('ÉZ')
  })

  it('is empty without a name', () => {
    expect(initials('  ')).toBe('')
    expect(initials(undefined)).toBe('')
  })
})

describe('photoAlt', () => {
  it('uses the alt text from the block, then from the Media Library', () => {
    expect(photoAlt({name: 'Ada', photo: {alt: 'Ada on stage'}})).toBe('Ada on stage')
    expect(photoAlt({name: 'Ada', photo: {asset: {altText: 'Portrait'}}})).toBe('Portrait')
  })

  it('does not repeat the name that is printed next to the photo', () => {
    expect(photoAlt({name: 'Ada', photo: {}})).toBe('')
  })
})

describe('photoUrl', () => {
  const ref = {_ref: 'image-abc123-1000x500-jpg'}

  it('builds a centred square from a bare reference', () => {
    expect(photoUrl({asset: ref}, {projectId: 'p', dataset: 'd', size: 100})).toBe(
      'https://cdn.sanity.io/images/p/d/abc123-1000x500.jpg?rect=250,0,500,500&w=100&h=100&fit=crop&auto=format',
    )
  })

  it('needs projectId and dataset for a bare reference', () => {
    expect(photoUrl({asset: ref})).toBeUndefined()
  })

  it('moves the square towards the hotspot, but not out of the image', () => {
    expect(
      photoUrl({asset: ref, hotspot: {x: 0.1, y: 0.5}}, {projectId: 'p', dataset: 'd', size: 100}),
    ).toContain('rect=0,0,500,500')
    expect(
      photoUrl({asset: ref, hotspot: {x: 0.7, y: 0.5}}, {projectId: 'p', dataset: 'd', size: 100}),
    ).toContain('rect=450,0,500,500')
  })

  it('stays inside the crop', () => {
    const photo = {
      asset: {url: 'https://cdn.sanity.io/images/p/d/abc-1000x1000.jpg'},
      crop: {left: 0.2, right: 0.2, top: 0, bottom: 0.5},
    }
    expect(photoUrl(photo, {size: 50})).toBe(
      'https://cdn.sanity.io/images/p/d/abc-1000x1000.jpg?rect=250,0,500,500&w=50&h=50&fit=crop&auto=format',
    )
  })

  it('reads the size from a dereferenced URL', () => {
    expect(photoUrl({asset: {url: 'https://cdn.sanity.io/images/p/d/abc-800x600.jpg'}})).toContain(
      'rect=100,0,600,600&w=240&h=240',
    )
  })

  it('falls back to a focal point when the size is unknown', () => {
    expect(
      photoUrl({
        asset: {url: 'https://cdn.sanity.io/images/p/d/file.jpg'},
        hotspot: {x: 0.3, y: 0.4},
      }),
    ).toBe(
      'https://cdn.sanity.io/images/p/d/file.jpg?crop=focalpoint&fp-x=0.3&fp-y=0.4&w=240&h=240&fit=crop&auto=format',
    )
  })

  it('leaves other hosts alone and lets a resolver win', () => {
    expect(photoUrl({asset: {url: 'https://example.com/a.jpg'}})).toBe('https://example.com/a.jpg')
    expect(
      photoUrl({asset: ref}, {resolveImageUrl: () => 'https://images.example.com/custom.jpg'}),
    ).toBe('https://images.example.com/custom.jpg')
  })

  it('returns nothing without an asset', () => {
    expect(photoUrl(undefined)).toBeUndefined()
    expect(photoUrl({})).toBeUndefined()
  })
})
