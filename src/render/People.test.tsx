import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'

import {People} from './People'

const value = {
  heading: 'In this article',
  people: [
    {
      _key: 'a',
      name: 'Ada Lovelace',
      role: 'Mathematician',
      photo: {asset: {url: 'https://cdn.sanity.io/images/p/d/abc-800x800.jpg'}},
      links: ['https://www.instagram.com/ada', 'https://www.linkedin.com/in/ada'],
    },
    {_key: 'b', name: 'Grace Hopper'},
  ],
}

describe('People', () => {
  it('renders every person with photo or initials, role and links', () => {
    const html = renderToStaticMarkup(<People value={value} injectStyles={false} />)

    expect(html).toContain('aria-label="In this article"')
    expect(html).toContain('data-count="2"')
    expect(html).toContain('<p class="sgn-people__heading">In this article</p>')
    expect(html).toContain('src="https://cdn.sanity.io/images/p/d/abc-800x800.jpg?rect=0,0,800,800')
    expect(html).toContain('alt=""')
    expect(html).toContain('aria-label="Ada Lovelace on Instagram"')
    expect(html).toContain('data-platform="linkedin"')
    expect(html).toContain('>GH</span>')
    expect(html).not.toContain('target="_blank"')
    expect(html).not.toContain('application/ld+json')
  })

  it('marks a single person and uses the fallback region name', () => {
    const html = renderToStaticMarkup(
      <People value={{people: [{name: 'Grace Hopper'}]}} injectStyles={false} />,
    )
    expect(html).toContain('class="sgn-people sgn-people--single"')
    expect(html).toContain('aria-label="People in this article"')
  })

  it('switches to text links, new tabs and JSON-LD on request', () => {
    const html = renderToStaticMarkup(
      <People value={value} showIcons={false} openInNewTab jsonLd injectStyles={false} />,
    )
    expect(html).toContain('<span class="sgn-people__link-text">Instagram</span>')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('"@type":"Person"')
  })

  it('escapes a closing script tag inside the markup', () => {
    const html = renderToStaticMarkup(
      <People value={{people: [{name: '</script><b>x'}]}} jsonLd injectStyles={false} />,
    )
    expect(html).not.toContain('</script><b>')
    expect(html).toContain('\\u003c/script>')
  })

  it('renders nothing without people', () => {
    expect(renderToStaticMarkup(<People value={{people: []}} injectStyles={false} />)).toBe('')
  })
})
