import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { signal } from 'nanoviews/store'
import {
  fragment,
  style
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { RangeInput } from '../RangeInput/index.ts'
import { Toolbar } from './Toolbar.ts'

// The look is the application's: a row or a column, and which tool is on
const STYLES = `
  .tools {
    display: flex;
    gap: 4px;
  }

  .tools[aria-orientation=vertical] {
    flex-direction: column;
  }

  .tools > [aria-pressed=true] {
    background: Highlight;
    color: HighlightText;
  }
`
const meta: Meta<{
  class: string
  'aria-label': string
  'aria-orientation'?: 'horizontal' | 'vertical'
}> = {
  title: 'Components/Toolbar',
  parameters: {
    layout: 'centered'
  },
  args: {
    class: 'tools',
    'aria-label': 'Photo'
  },
  render: (props) => {
    const $turns = signal(0)
    const $mirrored = signal(false)

    return (
      fragment(
        style()(STYLES),
        Toolbar(props)(
          Button({
            onClick() {
              $turns($turns() + 1)
            }
          })(
            'Rotate'
          ),
          Button({
            onClick() {
              $mirrored(!$mirrored())
            },
            'aria-pressed': $mirrored
          })(
            'Mirror'
          ),
          Button({
            disabled: () => !$turns(),
            onClick() {
              $turns($turns() - 1)
            }
          })(
            'Rotate back'
          ),
          Button()('Crop')
        )
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over "Rotate back" while it is disabled. Its last press disables it, and focus goes on to "Crop" */
export const Default: Story = {}

/** The arrows up and down go from one to the other */
export const Column: Story = {
  args: {
    'aria-orientation': 'vertical'
  }
}

/** The range takes the arrows itself: it has a stop of Tab of its own, and from the buttons they pass over it */
export const WithRange: Story = {
  args: {
    'aria-label': 'Zoom'
  },
  render: (props) => {
    const $zoom = signal('100')

    return (
      fragment(
        style()(STYLES),
        Toolbar(props)(
          Button({
            disabled: () => $zoom() === '50',
            onClick() {
              $zoom(String(Number($zoom()) - 25))
            }
          })(
            'Zoom out'
          ),
          RangeInput({
            min: 50,
            max: 200,
            step: 25,
            value: $zoom,
            'aria-label': 'Zoom',
            'aria-valuetext': () => `${$zoom()}%`
          }),
          Button({
            disabled: () => $zoom() === '200',
            onClick() {
              $zoom(String(Number($zoom()) + 25))
            }
          })(
            'Zoom in'
          ),
          Button({
            onClick() {
              $zoom('100')
            }
          })(
            'Fit'
          )
        )
      )
    )
  }
}
