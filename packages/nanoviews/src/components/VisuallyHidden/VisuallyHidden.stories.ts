import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import {
  a,
  fragment,
  label
} from 'nanoviews'
import { TextInput } from '../TextInput/index.ts'
import { VisuallyHidden } from './VisuallyHidden.ts'

const meta: Meta = {
  title: 'Components/VisuallyHidden',
  parameters: {
    layout: 'centered'
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** Among other links of the list it is heard as "Read more about basil" */
export const Default: Story = {
  render: () => (
    a({
      href: '#basil'
    })(
      'Read more',
      VisuallyHidden()('about basil')
    )
  )
}

/** The words go on from the visible ones with a comma: "Next, 2 plants", with no space before it */
export const Inline: Story = {
  render: () => (
    a({
      href: '#next'
    })(
      'Next',
      VisuallyHidden({
        inline: true
      })(
        ', 2 plants'
      )
    )
  )
}

/** A field that the page around it explains to the eye keeps a label of its own */
export const Label: Story = {
  render: () => (
    fragment(
      VisuallyHidden({
        as: label,
        for: 'search'
      })(
        'Search plants'
      ),
      TextInput({
        id: 'search',
        type: 'search',
        placeholder: 'Basil'
      })
    )
  )
}
