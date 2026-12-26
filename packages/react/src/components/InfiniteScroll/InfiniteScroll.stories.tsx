import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton,
  DialogHeader
} from '../Dialog/index.ts'
import { Status } from '../Status/index.ts'
import {
  type InfiniteScrollProps,
  InfiniteScroll
} from './InfiniteScroll.tsx'

const PAGE = 12
const TOTAL = 96
const LOADING_TIME = 600

function PlantsRender({
  // How many plants there are as a page fails to come, the first time
  failsAt,
  onLoadMore,
  ...props
}: InfiniteScrollProps & {
  failsAt?: number
}) {
  const [count, setCount] = useState(PAGE)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const load = (fails: boolean) => {
    onLoadMore()
    setLoading(true)
    setFailed(false)
    setTimeout(() => {
      setLoading(false)

      if (fails) {
        setFailed(true)
      } else {
        setCount(count + PAGE)
      }
    }, LOADING_TIME)
  }
  let end = <p>These are all your plants</p>

  if (count < TOTAL) {
    end = (
      <InfiniteScroll
        {...props}
        loading={loading}
        paused={failed}
        onLoadMore={() => load(count === failsAt)}
      >
        <Status>
          {loading && 'Loading more…'}
        </Status>
        {failed && (
          <p role='alert'>
            Could not load more
            {' '}
            <Button onClick={() => load(false)}>Try again</Button>
          </p>
        )}
      </InfiniteScroll>
    )
  }

  return (
    <>
      <ol>
        {Array.from({
          length: count
        }, (_, index) => (
          <li
            key={index}
            style={{
              paddingBlock: '8px'
            }}
          >
            <a href={`#plant-${index + 1}`}>
              {`Plant ${index + 1}`}
            </a>
          </li>
        ))}
      </ol>
      {end}
    </>
  )
}

const meta = {
  title: 'Components/InfiniteScroll',
  component: InfiniteScroll,
  parameters: {
    controls: {
      exclude: ['loading', 'paused']
    }
  },
  argTypes: {
    ahead: {
      control: {
        type: 'range',
        min: 0,
        max: 2,
        step: 0.1
      }
    }
  },
  args: {
    loading: false,
    ahead: 0.5,
    onLoadMore: fn()
  },
  render: PlantsRender
} satisfies Meta<typeof InfiniteScroll>

export default meta

type Story = StoryObj<typeof meta>

/** The next page is there before a person comes to the end, and the first ones come until it is out of sight */
export const Default: Story = {}

/** A page that could not come: only the button asks for it again, and gives focus to the last plant as it goes */
export const Failed: Story = {
  render: props => (
    <PlantsRender
      failsAt={24}
      {...props}
    />
  )
}

/** In a box that scrolls it is the foot of that which counts */
export const InDialog: Story = {
  render: function Render(props) {
    const [open, setOpen] = useState(true)

    return (
      <>
        <Button
          aria-haspopup='dialog'
          onClick={() => setOpen(true)}
        >
          Plants
        </Button>
        <Dialog
          style={{
            blockSize: '300px'
          }}
          open={open}
          onClose={() => setOpen(false)}
          aria-labelledby='plants-title'
        >
          <DialogHeader>
            <h2 id='plants-title'>Plants</h2>
            <DialogCloseButton as={Button}>Close</DialogCloseButton>
          </DialogHeader>
          <PlantsRender {...props}/>
        </Dialog>
      </>
    )
  }
}
