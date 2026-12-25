import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  div,
  fragment,
  style
} from 'nanoviews'
import { TextArea } from '../TextArea/index.ts'
import {
  Tab,
  TabList,
  TabPanel,
  Tabs
} from './Tabs.ts'

// The look is the application's: which tab is selected, a line under it, and a row that scrolls where it is too long
const STYLES = `
  .tabs > [aria-selected=true] {
    background: Highlight;
    color: HighlightText;
  }

  .line {
    display: flex;
    gap: 24px;
    margin-block-end: 16px;
    border-block-end: 1px solid #ccc;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .line > [role=tab] {
    flex: none;
    gap: 6px;
    border: 0;
    border-block-end: 2px solid transparent;
    padding: 8px 0;
    background: none;
    color: #666;
    font: inherit;
    /* The next one is seen too */
    scroll-margin-inline: 48px;
  }

  .line > [aria-selected=true] {
    border-block-end-color: currentColor;
    color: #000;
  }

  /* The row would cut a ring round the tab */
  .line > :focus-visible {
    outline-offset: -2px;
  }

  .line [data-part=end] {
    border-radius: 8px;
    padding-inline: 6px;
    background: #eee;
    font-size: .75em;
  }

  .column {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 16px;
  }

  .column > .tabs {
    display: grid;
    align-content: start;
  }
`
const PARTS = [
  ['photos', 'Photos', 12],
  ['notes', 'Notes', 4],
  ['care', 'Care', 2],
  ['neighbours', 'Neighbours', 3],
  ['history', 'History', 31]
] as const
const meta: Meta<{
  onSelect(value: string): void
}> = {
  title: 'Components/Tabs',
  args: {
    onSelect: fn()
  },
  render: ({ onSelect }) => {
    const $tab = signal('notes')

    return (
      fragment(
        style()(STYLES),
        Tabs({
          value: $tab,
          onSelect(value) {
            onSelect(value)
            $tab(value)
          }
        })(
          TabList({
            class: 'tabs',
            'aria-label': 'Basil'
          })(
            Tab({
              value: 'notes'
            })(
              'Notes'
            ),
            Tab({
              value: 'photos',
              disabled: true
            })(
              'Photos'
            ),
            Tab({
              value: 'care'
            })(
              'Care'
            )
          ),
          TabPanel({
            value: 'notes',
            // Its field takes focus
            tabIndex: -1
          })(
            TextArea({
              'aria-label': 'Notes'
            })
          ),
          TabPanel({
            value: 'photos'
          })(
            'No photos yet.'
          ),
          TabPanel({
            value: 'care'
          })(
            'Water it once the soil is dry.'
          )
        )
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over the tab that is disabled, and what is typed in a panel is there after another */
export const Default: Story = {}

/** As an application draws it: a line under the selected tab, a count, and a row that scrolls in a narrow place */
export const Line: Story = {
  render: ({ onSelect }) => {
    const $tab = signal('photos')

    return (
      fragment(
        style()(STYLES),
        Tabs({
          value: $tab,
          onSelect(value) {
            onSelect(value)
            $tab(value)
          }
        })(
          TabList({
            class: 'line',
            'aria-label': 'Basil'
          })(
            ...PARTS.map(([value, name, count]) => (
              Tab({
                value,
                end: count
              })(
                name
              )
            ))
          ),
          ...PARTS.map(([value, name]) => (
            TabPanel({
              value
            })(
              name, ' of the basil'
            )
          ))
        )
      )
    )
  }
}

/** The tabs in a column: the arrows up and down go from one to the other */
export const Column: Story = {
  render: ({ onSelect }) => {
    const $tab = signal('photos')

    return (
      fragment(
        style()(STYLES),
        Tabs({
          value: $tab,
          onSelect(value) {
            onSelect(value)
            $tab(value)
          }
        })(
          div({
            class: 'column'
          })(
            TabList({
              class: 'tabs',
              'aria-label': 'Basil',
              'aria-orientation': 'vertical'
            })(
              ...PARTS.map(([value, name]) => (
                Tab({
                  value
                })(
                  name
                )
              ))
            ),
            ...PARTS.map(([value, name]) => (
              TabPanel({
                value
              })(
                name, ' of the basil'
              )
            ))
          )
        )
      )
    )
  }
}
