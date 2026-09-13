import {describe, expect, it} from 'vitest'

import {peopleJsonLd} from './jsonld'

describe('peopleJsonLd', () => {
  it('describes each person with image and profiles', () => {
    const result = peopleJsonLd(
      {
        people: [
          {
            name: ' Ada Lovelace ',
            role: 'Mathematician',
            photo: {asset: {_ref: 'image-abc-800x800-jpg'}},
            links: ['instagram.com/ada', 'https://ada.example.com', 'nonsense'],
          },
        ],
      },
      {projectId: 'p', dataset: 'd'},
    )

    expect(result).toEqual([
      {
        '@type': 'Person',
        'name': 'Ada Lovelace',
        'description': 'Mathematician',
        'image':
          'https://cdn.sanity.io/images/p/d/abc-800x800.jpg?rect=0,0,800,800&w=800&h=800&fit=crop&auto=format',
        'sameAs': ['https://instagram.com/ada', 'https://ada.example.com/'],
      },
    ])
  })

  it('leaves out what is empty and skips people without a name', () => {
    expect(peopleJsonLd({people: [{name: 'Grace'}, {role: 'Nobody'}]})).toEqual([
      {'@type': 'Person', 'name': 'Grace'},
    ])
    expect(peopleJsonLd(undefined)).toEqual([])
  })
})
