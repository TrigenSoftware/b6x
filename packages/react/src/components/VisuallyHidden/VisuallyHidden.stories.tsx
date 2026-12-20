import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { TextInput } from '../TextInput/index.ts'
import { VisuallyHidden } from './VisuallyHidden.tsx'

const meta = {
  title: 'Components/VisuallyHidden',
  component: VisuallyHidden,
  parameters: {
    layout: 'centered'
  }
} satisfies Meta<typeof VisuallyHidden>

export default meta

type Story = StoryObj<typeof meta>

/** Among other links of the list it is heard as "Read more about basil" */
export const Default: Story = {
  render: () => (
    <a href='#basil'>
      Read more
      <VisuallyHidden>about basil</VisuallyHidden>
    </a>
  )
}

/** The words go on from the visible ones with a comma: "Next, 2 plants", with no space before it */
export const Inline: Story = {
  render: () => (
    <a href='#next'>
      Next
      <VisuallyHidden inline>, 2 plants</VisuallyHidden>
    </a>
  )
}

/** A field that the page around it explains to the eye keeps a label of its own */
export const Label: Story = {
  render: () => (
    <>
      <VisuallyHidden
        as='label'
        htmlFor='search'
      >
        Search plants
      </VisuallyHidden>
      <TextInput
        id='search'
        type='search'
        placeholder='Basil'
      />
    </>
  )
}
