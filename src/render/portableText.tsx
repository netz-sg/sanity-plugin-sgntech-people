import type {PeopleValue} from '../lib/types'
import {People, type PeopleProps} from './People'

type PeopleRenderOptions = Omit<PeopleProps, 'value'>

/**
 * Portable Text block renderer for the `peopleBlock` object type.
 *
 * @public
 */
export function PeopleBlock(props: {
  value: PeopleValue
  options?: PeopleRenderOptions
}): React.JSX.Element | null {
  const {value, options} = props
  return <People value={value} {...options} />
}

/**
 * Drop-in `components` fragment for `@portabletext/react`.
 *
 * @example
 * ```tsx
 * import {PortableText} from '@portabletext/react'
 * import {peoplePortableTextComponents} from 'sanity-plugin-sgntech-people/render'
 *
 * <PortableText value={post.body} components={peoplePortableTextComponents} />
 * ```
 *
 * @public
 */
export const peoplePortableTextComponents = {
  types: {
    peopleBlock: ({value}: {value: PeopleValue}) => <PeopleBlock value={value} />,
  },
}

/**
 * Same as {@link peoplePortableTextComponents}, but for a custom type name or
 * with fixed options, typically `projectId` and `dataset`.
 *
 * @public
 */
export function createPeoplePortableTextComponents(
  options?: PeopleRenderOptions & {typeName?: string},
): {types: Record<string, (props: {value: PeopleValue}) => React.JSX.Element | null>} {
  const {typeName = 'peopleBlock', ...rest} = options || {}
  return {
    types: {
      [typeName]: ({value}: {value: PeopleValue}) => <PeopleBlock value={value} options={rest} />,
    },
  }
}
