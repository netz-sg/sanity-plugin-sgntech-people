/**
 * Structural CSS for the people block, covering photo, name, role and links.
 *
 * No colours and no fonts. Every value worth changing is a custom property
 * with its default at the point of use. A default declared on the block itself
 * would beat the same variable set on an ancestor, and theming from a wrapper
 * would silently do nothing.
 *
 * @public
 */
export const peopleStyles = `
.sgn-people {
  margin: 0;
  color: inherit;
  font: inherit;
}

.sgn-people__heading {
  margin: 0 0 var(--sgn-people-heading-gap, 0.875rem);
  font-size: var(--sgn-people-heading-size, 0.8125em);
  font-weight: var(--sgn-people-heading-weight, 600);
  letter-spacing: var(--sgn-people-heading-tracking, 0.06em);
  text-transform: var(--sgn-people-heading-transform, uppercase);
  opacity: var(--sgn-people-heading-opacity, 0.72);
}

.sgn-people__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--sgn-people-min-width, 15rem)), 1fr));
  gap: var(--sgn-people-gap, 1.25rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sgn-people--single .sgn-people__list {
  grid-template-columns: minmax(0, 1fr);
}

.sgn-people__person {
  display: flex;
  align-items: center;
  gap: var(--sgn-people-photo-gap, 1rem);
  min-width: 0;
  margin: 0;
}

.sgn-people__photo {
  flex: none;
  display: block;
  width: var(--sgn-people-photo-size, 4rem);
  height: var(--sgn-people-photo-size, 4rem);
  border-radius: var(--sgn-people-photo-radius, 50%);
  object-fit: cover;
}

.sgn-people--single .sgn-people__photo {
  width: var(--sgn-people-single-photo-size, 5.5rem);
  height: var(--sgn-people-single-photo-size, 5.5rem);
}

.sgn-people__initials {
  display: grid;
  place-items: center;
  font-size: var(--sgn-people-initials-size, 1.25rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  background: var(--sgn-people-placeholder, color-mix(in srgb, currentColor 12%, transparent));
}

.sgn-people__body {
  min-width: 0;
}

.sgn-people__name {
  margin: 0;
  font-weight: var(--sgn-people-name-weight, 600);
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.sgn-people--single .sgn-people__name {
  font-size: var(--sgn-people-single-name-size, 1.125em);
}

.sgn-people__role {
  margin: 0.125rem 0 0;
  font-size: var(--sgn-people-role-size, 0.875em);
  line-height: 1.35;
  opacity: var(--sgn-people-role-opacity, 0.7);
}

.sgn-people__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sgn-people-link-gap, 0.25rem);
  margin: var(--sgn-people-links-gap, 0.375rem) 0 0;
  margin-left: -0.375rem;
  padding: 0;
  list-style: none;
}

.sgn-people__link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  min-height: 2rem;
  padding: 0 0.375rem;
  border-radius: 0.375rem;
  color: inherit;
  font-size: var(--sgn-people-icon-size, 1.125rem);
  text-decoration: none;
  opacity: var(--sgn-people-link-opacity, 0.72);
  transition: opacity 120ms ease;
}

.sgn-people__link:hover,
.sgn-people__link:focus-visible {
  opacity: 1;
}

.sgn-people__icon {
  display: block;
  width: 1em;
  height: 1em;
}

.sgn-people__link-text {
  font-size: var(--sgn-people-link-text-size, 0.8rem);
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

@media (prefers-reduced-motion: reduce) {
  .sgn-people__link {
    transition: none;
  }
}
`

const STYLE_ID = 'sgn-people-styles'

/**
 * Adds {@link peopleStyles} to the document once.
 *
 * Only needed when the stylesheet is not already part of the site's own CSS.
 *
 * @public
 */
export function ensurePeopleStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return

  const element = document.createElement('style')
  element.id = STYLE_ID
  element.textContent = peopleStyles
  document.head.appendChild(element)
}
