import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  a,
  div,
  fragment,
  img,
  label,
  span,
  style
} from 'nanoviews'
import { Checkbox } from '../components/Checkbox/index.ts'
import { drawPhoto } from '../shared/photo.mock.ts'
import './onLongPress.ts'

// The look is the application's: a card, and one that is selected
const CARD = `
  .card {
    border-radius: 12px;
    inline-size: min(280px, calc(100vw - 32px));
    background: #eee;
    overflow: clip;
  }

  .card:has(:checked) {
    outline: 3px solid Highlight;
  }

  .card > a {
    display: grid;
    gap: 12px;
    color: inherit;
  }

  .card > label {
    display: block;
    padding-block: 12px;
  }

  .card :is(span, label) {
    padding-inline: 12px;
  }

  .card img {
    inline-size: 100%;
  }
`
const meta: Meta<{
  onLongPress(): void
}> = {
  title: 'Custom Events/onLongPress',
  parameters: {
    layout: 'centered'
  },
  args: {
    onLongPress: fn()
  },
  render: ({ onLongPress }) => {
    const $selected = signal(false)

    return (
      fragment(
        style()(CARD),
        div({
          class: 'card',
          onLongPress() {
            $selected(true)
            onLongPress()
          }
        })(
          a({
            href: '#basil',
            onClick(event) {
              event.preventDefault()
            }
          })(
            img({
              src: drawPhoto(1200, 900, 190),
              alt: ''
            }),
            span()('Basil')
          ),
          label()(
            Checkbox({
              checked: $selected
            }),
            ' Selected'
          )
        )
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** A finger held on the card selects it, and the phone opens no preview of the link. The checkbox does the same for a mouse and a keyboard */
export const Default: Story = {}
