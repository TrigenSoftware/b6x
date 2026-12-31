import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { TextArea } from '../TextArea/index.ts'
import {
  Tab,
  TabList,
  TabPanel,
  Tabs
} from './Tabs.tsx'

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
const meta = {
  title: 'Components/Tabs',
  args: {
    onValueChange: fn()
  },
  render: function Render({ onValueChange }) {
    const [tab, setTab] = useState('notes')

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Tabs
          value={tab}
          onValueChange={(value) => {
            onValueChange(value)
            setTab(value)
          }}
        >
          <TabList
            className='tabs'
            aria-label='Basil'
          >
            <Tab value='notes'>Notes</Tab>
            <Tab
              value='photos'
              disabled
            >
              Photos
            </Tab>
            <Tab value='care'>Care</Tab>
          </TabList>
          <TabPanel
            value='notes'
            // Its field takes focus
            tabIndex={-1}
          >
            <TextArea aria-label='Notes'/>
          </TabPanel>
          <TabPanel value='photos'>No photos yet.</TabPanel>
          <TabPanel value='care'>Water it once the soil is dry.</TabPanel>
        </Tabs>
      </>
    )
  }
} satisfies Meta<{
  onValueChange(value: string): void
}>

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over the tab that is disabled, and what is typed in a panel is there after another */
export const Default: Story = {}

/** As an application draws it: a line under the selected tab, a count, and a row that scrolls in a narrow place */
export const Line: Story = {
  render: function Render({ onValueChange }) {
    const [tab, setTab] = useState('photos')

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Tabs
          value={tab}
          onValueChange={(value) => {
            onValueChange(value)
            setTab(value)
          }}
        >
          <TabList
            className='line'
            aria-label='Basil'
          >
            {PARTS.map(([value, name, count]) => (
              <Tab
                key={value}
                value={value}
                end={count}
              >
                {name}
              </Tab>
            ))}
          </TabList>
          {PARTS.map(([value, name]) => (
            <TabPanel
              key={value}
              value={value}
            >
              {name}
              {' '}
              of the basil
            </TabPanel>
          ))}
        </Tabs>
      </>
    )
  }
}

/** The tabs in a column: the arrows up and down go from one to the other */
export const Column: Story = {
  render: function Render({ onValueChange }) {
    const [tab, setTab] = useState('photos')

    return (
      <>
        <style>
          {STYLES}
        </style>
        <Tabs
          value={tab}
          onValueChange={(value) => {
            onValueChange(value)
            setTab(value)
          }}
        >
          <div className='column'>
            <TabList
              className='tabs'
              aria-label='Basil'
              aria-orientation='vertical'
            >
              {PARTS.map(([value, name]) => (
                <Tab
                  key={value}
                  value={value}
                >
                  {name}
                </Tab>
              ))}
            </TabList>
            {PARTS.map(([value, name]) => (
              <TabPanel
                key={value}
                value={value}
              >
                {name}
                {' '}
                of the basil
              </TabPanel>
            ))}
          </div>
        </Tabs>
      </>
    )
  }
}
