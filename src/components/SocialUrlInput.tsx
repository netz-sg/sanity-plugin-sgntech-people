import {Flex, Stack, Text} from '@sanity/ui'
import type {StringInputProps} from 'sanity'

import {detectPlatform, type DetectPlatformOptions} from '../lib/platforms'

/**
 * The default URL input, with the platform it was recognised as underneath.
 * Editors see right away whether a pasted address will get its icon or ends up
 * as a plain website link.
 *
 * @public
 */
export function SocialUrlInput(
  props: StringInputProps & {detectOptions?: DetectPlatformOptions},
): React.JSX.Element {
  const {value, detectOptions, ...inputProps} = props
  const profile = detectPlatform(value, detectOptions)

  return (
    <Stack gap={2}>
      {props.renderDefault({...inputProps, value})}
      {profile && (
        <Flex gap={2} paddingX={1}>
          <Text size={1} weight="medium">
            {profile.label}
          </Text>
          {profile.handle && (
            <Text size={1} muted>
              {profile.handle}
            </Text>
          )}
        </Flex>
      )}
    </Stack>
  )
}

/**
 * {@link SocialUrlInput} with fixed detection options, for the Mastodon hosts
 * from the plugin configuration.
 *
 * @public
 */
export function createSocialUrlInput(
  detectOptions: DetectPlatformOptions,
): (props: StringInputProps) => React.JSX.Element {
  return function ConfiguredSocialUrlInput(props: StringInputProps) {
    return <SocialUrlInput {...props} detectOptions={detectOptions} />
  }
}
