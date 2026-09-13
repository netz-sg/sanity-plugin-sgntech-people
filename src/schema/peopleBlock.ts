import {UserIcon} from '@sanity/icons/User'
import {UsersIcon} from '@sanity/icons/Users'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {createSocialUrlInput} from '../components/SocialUrlInput'
import {usableProfiles} from '../lib/platforms'
import type {PeopleConfig} from '../lib/types'

function names(people: unknown): string[] {
  if (!Array.isArray(people)) return []
  return people.flatMap((person) => {
    const name: unknown = person && typeof person === 'object' ? Reflect.get(person, 'name') : ''
    return typeof name === 'string' && name.trim() ? [name.trim()] : []
  })
}

/**
 * Creates the `peopleBlock` object type. Use it directly to get the type
 * without installing the plugin, for example inside another plugin.
 *
 * @public
 */
export function createPeopleBlockType(config: PeopleConfig = {}) {
  const {
    name = 'peopleBlock',
    title = 'People',
    maxPeople,
    requirePhoto = false,
    roles = true,
    hotspot = true,
    mastodonHosts = [],
  } = config

  const detectOptions = {mastodonHosts}

  return defineType({
    name,
    title,
    type: 'object',
    icon: UsersIcon,
    fields: [
      defineField({
        name: 'heading',
        description: 'Optional line above the people, e.g. “In this article”.',
        type: 'string',
      }),

      defineField({
        name: 'people',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'mentionedPerson',
            title: 'Person',
            icon: UserIcon,
            fields: [
              defineField({
                name: 'photo',
                type: 'image',
                options: {hotspot},
                description: hotspot
                  ? 'Set the hotspot on the face. The photo is cropped to a square around it.'
                  : undefined,
                fields: [
                  defineField({
                    name: 'alt',
                    title: 'Alternative text',
                    description:
                      'Leave empty unless the photo shows more than the person. The name is printed next to it anyway.',
                    type: 'string',
                  }),
                ],
                validation: requirePhoto ? (rule) => rule.required() : undefined,
              }),

              defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),

              ...(roles
                ? [
                    defineField({
                      name: 'role',
                      description: 'Shown under the name, e.g. Singer or Founder of the festival.',
                      type: 'string',
                    }),
                  ]
                : []),

              defineField({
                name: 'links',
                title: 'Social media and websites',
                description:
                  'One profile URL per row. Instagram, TikTok, YouTube, X, Bluesky, Mastodon and many more are recognised from the address.',
                type: 'array',
                of: [
                  defineArrayMember({
                    type: 'url',
                    components: {input: createSocialUrlInput(detectOptions)},
                    validation: (rule) => rule.uri({scheme: ['http', 'https']}),
                  }),
                ],
                validation: (rule) => rule.unique(),
              }),
            ],
            preview: {
              select: {title: 'name', role: 'role', media: 'photo', links: 'links'},
              prepare: (select) => {
                const platforms = usableProfiles(select.links, detectOptions).map(
                  (profile) => profile.label,
                )
                const role = typeof select.role === 'string' ? select.role : ''

                return {
                  title: typeof select.title === 'string' ? select.title : 'Person',
                  subtitle: [role, platforms.join(', ')].filter(Boolean).join(' · '),
                  media: select.media ?? UserIcon,
                }
              },
            },
          }),
        ],
        validation: (rule) => {
          const base = rule.required().min(1)
          return maxPeople ? base.max(maxPeople) : base
        },
      }),
    ],

    preview: {
      select: {heading: 'heading', people: 'people', media: 'people.0.photo'},
      prepare: (select) => {
        const all = names(select.people)
        const shown = all.slice(0, 3).join(', ')
        const rest = all.length > 3 ? ` +${all.length - 3}` : ''
        const count = all.length === 1 ? '1 person' : `${all.length} people`
        const heading = typeof select.heading === 'string' ? select.heading : ''

        return {
          title: all.length > 0 ? `${shown}${rest}` : 'People',
          subtitle: [heading, count].filter(Boolean).join(' · '),
          media: select.media ?? UsersIcon,
        }
      },
    },
  })
}
