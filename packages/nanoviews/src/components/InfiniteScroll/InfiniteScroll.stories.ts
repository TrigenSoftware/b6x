import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import { signal } from 'nanoviews/store'
import {
  a,
  component$,
  fragment,
  h2,
  li,
  ol,
  p,
  for_,
  if_
} from 'nanoviews'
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
} from './InfiniteScroll.ts'

const PAGE = 12
const TOTAL = 96
const LOADING_TIME = 600
const PlantsRender = component$(({
  // How many plants there are as a page fails to come, the first time
  failsAt,
  onLoadMore,
  ...props
}: Omit<InfiniteScrollProps, 'loading' | 'paused'> & {
  failsAt?: number
}) => {
  const $count = signal(PAGE)
  const $loading = signal(false)
  const $failed = signal(false)
  const load = (fails: boolean) => {
    onLoadMore()
    $loading(true)
    $failed(false)
    setTimeout(() => {
      if (fails) {
        $failed(true)
      } else {
        $count($count() + PAGE)
      }

      $loading(false)
    }, LOADING_TIME)
  }

  return (
    fragment(
      ol()(
        for_(() => Array.from({
          length: $count()
        }, (_, index) => index + 1), plant => plant)(
          (_$plant, _$index, plant) => (
            li({
              style: {
                paddingBlock: '8px'
              }
            })(
              a({
                href: `#plant-${plant}`
              })(
                `Plant ${plant}`
              )
            )
          )
        )
      ),
      if_(() => $count() < TOTAL)(
        () => (
          InfiniteScroll({
            ...props,
            loading: $loading,
            paused: $failed,
            onLoadMore() {
              load($count() === failsAt)
            }
          })(
            Status()(
              if_($loading)(() => 'Loading more…')
            ),
            if_($failed)(() => (
              p({
                role: 'alert'
              })(
                'Could not load more ',
                Button({
                  onClick() {
                    load(false)
                  }
                })(
                  'Try again'
                )
              )
            ))
          )
        ),
        () => p()('These are all your plants')
      )
    )
  )
})
const meta: Meta<{
  ahead: number
  onLoadMore(): void
}> = {
  title: 'Components/InfiniteScroll',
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
    ahead: 0.5,
    onLoadMore: fn()
  },
  render: props => PlantsRender(props)
}

export default meta

type Story = StoryObj<typeof meta>

/** The next page is there before a person comes to the end, and the first ones come until it is out of sight */
export const Default: Story = {}

/** A page that could not come: only the button asks for it again, and gives focus to the last plant as it goes */
export const Failed: Story = {
  render: props => (
    PlantsRender({
      failsAt: 24,
      ...props
    })
  )
}

/** In a box that scrolls it is the foot of that which counts */
export const InDialog: Story = {
  render: (props) => {
    const $open = signal(true)

    return (
      fragment(
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Plants'
        ),
        Dialog({
          style: {
            blockSize: '300px'
          },
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'plants-title'
        })(
          DialogHeader()(
            h2({
              id: 'plants-title'
            })(
              'Plants'
            ),
            DialogCloseButton({
              as: Button
            })(
              'Close'
            )
          ),
          PlantsRender(props)
        )
      )
    )
  }
}
