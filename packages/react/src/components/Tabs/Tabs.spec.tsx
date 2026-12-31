import { useState } from 'react'
import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen
} from '@testing-library/react'
import {
  type TabListProps,
  type TabPanelProps,
  type TabProps,
  type TabsProps,
  Tab,
  TabList,
  TabPanel,
  Tabs
} from './Tabs.tsx'

const GRID = `
  .grid {
    display: grid;
  }
`
const ROW = `
  .row {
    display: flex;
    inline-size: 100px;
    overflow-x: auto;
  }

  .row > * {
    flex: none;
    inline-size: 80px;
  }
`

interface PlantProps extends Partial<TabsProps> {
  list?: TabListProps
  photos?: Omit<TabProps, 'value'>
  panel?: Omit<TabPanelProps, 'value'>
}

function Plant({
  list,
  photos,
  panel,
  onValueChange,
  ...props
}: PlantProps) {
  const [tab, setTab] = useState('notes')

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        onValueChange?.(value)
        setTab(value)
      }}
      {...props}
    >
      <TabList
        {...list}
        aria-label='Basil'
      >
        <Tab value='notes'>Notes</Tab>
        <Tab
          {...photos}
          value='photos'
        >
          Photos
        </Tab>
      </TabList>
      <TabPanel
        {...panel}
        value='notes'
      >
        <input aria-label='Note'/>
      </TabPanel>
      <TabPanel
        {...panel}
        value='photos'
      >
        No photos yet
      </TabPanel>
    </Tabs>
  )
}

function getTab(name: string) {
  return screen.getByRole('tab', {
    name
  })
}

function getPanel(name: string) {
  return document.getElementById(getTab(name).getAttribute('aria-controls')!)!
}

describe('react', () => {
  describe('components', () => {
    describe('Tabs', () => {
      it('should join each tab and its panel', () => {
        render(
          <Plant/>
        )

        for (const name of ['Notes', 'Photos']) {
          expect(getPanel(name)).toHaveRole('tabpanel')
          expect(getPanel(name)).toHaveAttribute('aria-labelledby', getTab(name).id)
        }
      })

      it('should derive the ids from the one given', () => {
        render(
          <Plant id='basil'/>
        )

        expect(getTab('Photos')).toHaveAttribute('id', 'basil-photos')
        expect(getPanel('Photos')).toHaveAttribute('id', 'basil-photos-panel')
      })

      it('should show the panel of the selected tab alone, whatever its `display`', () => {
        render(
          <>
            <style>
              {GRID}
            </style>
            <Plant
              value='photos'
              panel={{
                className: 'grid'
              }}
            />
          </>
        )

        expect(getTab('Notes')).toHaveAttribute('aria-selected', 'false')
        expect(getPanel('Notes')).not.toBeVisible()
        expect(getTab('Photos')).toHaveAttribute('aria-selected', 'true')
        expect(getPanel('Photos')).toHaveStyle({
          display: 'grid'
        })
      })

      it('should select a tab with a press, and not again', async () => {
        const onValueChange = vi.fn()

        render(
          <Plant onValueChange={onValueChange}/>
        )
        await userEvent.click(getTab('Photos'))

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith('photos')
        expect(getPanel('Photos')).toBeVisible()
        expect(getPanel('Notes')).not.toBeVisible()

        await userEvent.click(getTab('Photos'))

        expect(onValueChange).toHaveBeenCalledOnce()
      })

      it('should bring a tab cut at the edge of its row into sight as it is pressed', async () => {
        render(
          <>
            <style>
              {ROW}
            </style>
            <Plant
              list={{
                className: 'row'
              }}
            />
          </>
        )
        expect(screen.getByRole('tablist').scrollLeft).toBe(0)

        await userEvent.click(getTab('Photos'), {
          position: {
            x: 10,
            y: 10
          }
        })

        expect(screen.getByRole('tablist').scrollLeft).toBe(60)
      })

      it('should stay with the tab its owner says', async () => {
        const onValueChange = vi.fn()

        render(
          <Plant
            value='notes'
            onValueChange={onValueChange}
          />
        )
        await userEvent.click(getTab('Photos'))

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith('photos')
        expect(getPanel('Notes')).toBeVisible()
      })

      it('should select a tab with an arrow', async () => {
        render(
          <Plant/>
        )
        getTab('Notes').focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getTab('Photos')).toHaveFocus()
        expect(getPanel('Photos')).toBeVisible()
      })

      it('should be one stop of Tab, and then the panel', async () => {
        render(
          <Plant value='photos'/>
        )
        await userEvent.tab()

        expect(getTab('Photos')).toHaveFocus()

        await userEvent.tab()

        expect(getPanel('Photos')).toHaveFocus()
      })

      it('should go on past a panel that takes no focus', async () => {
        render(
          <Plant
            panel={{
              tabIndex: -1
            }}
          />
        )
        getTab('Notes').focus()
        await userEvent.tab()

        expect(screen.getByLabelText('Note')).toHaveFocus()
      })

      it('should keep what was done in a panel while another is shown', async () => {
        render(
          <Plant/>
        )
        await userEvent.type(screen.getByLabelText('Note'), 'Two new leaves')
        await userEvent.click(getTab('Photos'))
        await userEvent.click(getTab('Notes'))

        expect(screen.getByLabelText('Note')).toHaveValue('Two new leaves')
      })

      it('should refuse a busy tab', async () => {
        const onValueChange = vi.fn()

        render(
          <Plant
            photos={{
              busy: true
            }}
            onValueChange={onValueChange}
          />
        )
        await userEvent.click(getTab('Photos'), {
          force: true
        })
        getTab('Notes').focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(getTab('Photos')).toHaveFocus()
        expect(onValueChange).not.toHaveBeenCalled()
      })

      it('should leave alone a press and a key that are prevented', async () => {
        const onClick = vi.fn(event => event.preventDefault())
        const onKeyDown = vi.fn(event => event.preventDefault())

        render(
          <Plant
            photos={{
              onClick
            }}
            list={{
              onKeyDown
            }}
          />
        )
        await userEvent.click(getTab('Photos'))

        expect(onClick).toHaveBeenCalledOnce()
        expect(getPanel('Notes')).toBeVisible()

        getTab('Notes').focus()
        await userEvent.keyboard('{ArrowRight}')

        expect(onKeyDown).toHaveBeenCalledOnce()
        expect(getTab('Notes')).toHaveFocus()
      })

      it('should refuse what follows from the tabs', () => {
        expectTypeOf<TabListProps>().not.toHaveProperty('role')
        expectTypeOf<TabListProps>().not.toHaveProperty('tabIndex')
        expectTypeOf<TabProps>().not.toHaveProperty('as')
        expectTypeOf<TabProps>().not.toHaveProperty('id')
        expectTypeOf<TabProps>().not.toHaveProperty('tabIndex')
        expectTypeOf<boolean>().not.toExtend<TabProps['aria-selected']>()
        expectTypeOf<string>().not.toExtend<TabProps['aria-controls']>()
        expectTypeOf<TabPanelProps>().not.toHaveProperty('id')
        expectTypeOf<TabPanelProps>().not.toHaveProperty('hidden')
        expectTypeOf<string>().not.toExtend<TabPanelProps['aria-labelledby']>()
      })
    })
  })
})
