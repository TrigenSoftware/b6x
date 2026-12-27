import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  is,
  signal
} from 'nanoviews/store'
import {
  a,
  div,
  fragment,
  h2,
  hr
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton
} from '../Dialog/index.ts'
import {
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger
} from './Menu.ts'

const LANGUAGES = [
  ['en', 'English'],
  ['de', 'Deutsch'],
  ['ja', '日本語']
]
const meta: Meta<{
  onClose(event: ToggleEvent): void
}> = {
  title: 'Components/Menu',
  parameters: {
    layout: 'centered'
  },
  args: {
    onClose: fn()
  },
  render: props => (
    Menu()(
      MenuTrigger({
        as: Button
      })(
        'Basil'
      ),
      MenuList(props)(
        MenuItem()('Water'),
        MenuItem({
          disabled: true
        })(
          'Move to the balcony'
        ),
        MenuItem()('Delete')
      )
    )
  ),
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
}

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over the item that is disabled */
export const Default: Story = {}

/** Choices alone: it opens on the one that is chosen */
export const Choices: Story = {
  render: (props) => {
    const $access = signal('view')

    return (
      Menu()(
        MenuTrigger({
          as: Button
        })(
          () => ($access() === 'view' ? 'Can view' : 'Can edit')
        ),
        MenuList(props)(
          MenuItem({
            role: 'menuitemradio',
            onClick() {
              $access('edit')
            },
            'aria-checked': is($access, 'edit')
          })(
            'Can edit'
          ),
          MenuItem({
            role: 'menuitemradio',
            onClick() {
              $access('view')
            },
            'aria-checked': is($access, 'view')
          })(
            'Can view'
          )
        )
      )
    )
  }
}

/** Links, choices with a name of their own, and a line: the arrows go through all of them */
export const Groups: Story = {
  render: (props) => {
    const $language = signal('en')

    return (
      Menu()(
        MenuTrigger({
          as: Button
        })(
          'Anna'
        ),
        MenuList(props)(
          MenuItem({
            as: a,
            href: '#profile'
          })(
            'Profile'
          ),
          MenuItem({
            as: a,
            href: '#settings'
          })(
            'Settings'
          ),
          hr(),
          div({
            role: 'group',
            'aria-label': 'Language'
          })(
            ...LANGUAGES.map(([value, name]) => (
              MenuItem({
                lang: value,
                role: 'menuitemradio',
                onClick() {
                  $language(value)
                },
                'aria-checked': is($language, value)
              })(
                name
              )
            ))
          ),
          hr(),
          MenuItem()('Sign out')
        )
      )
    )
  }
}

/** Its items are on their way: focus is on the menu, and the arrow down goes to them as they come */
export const Loading: Story = {
  render: props => (
    Menu()(
      MenuTrigger({
        as: Button
      })(
        'Move to'
      ),
      MenuList({
        ...props,
        'aria-busy': true
      })(
        'Loading…'
      )
    )
  )
}

/** Sign out takes two seconds: the menu stays open for it, and then its owner closes it */
export const Busy: Story = {
  render: (props) => {
    const $open = signal(false)
    const $signingOut = signal(false)

    return (
      Menu({
        $open
      })(
        MenuTrigger({
          as: Button
        })(
          'Anna'
        ),
        MenuList(props)(
          MenuItem({
            busy: $signingOut
          })(
            'Settings'
          ),
          MenuItem({
            busy: $signingOut,
            onClick(event) {
              event.preventDefault()
              $signingOut(true)
              setTimeout(() => {
                $signingOut(false)
                $open(false)
              }, 2000)
            }
          })(
            () => ($signingOut() ? 'Signing out…' : 'Sign out')
          )
        )
      )
    )
  },
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByText('Anna'))
    await userEvent.click(canvas.getByText('Sign out'))
  }
}

/** An item opens a dialog, and as that closes, focus is back on the button */
export const WithDialog: Story = {
  render: (props) => {
    const $asked = signal(false)

    return (
      fragment(
        Menu()(
          MenuTrigger({
            as: Button
          })(
            'Basil'
          ),
          MenuList(props)(
            MenuItem()('Water'),
            MenuItem({
              onClick() {
                $asked(true)
              },
              'aria-haspopup': 'dialog'
            })(
              'Delete'
            )
          )
        ),
        Dialog({
          role: 'alertdialog',
          open: $asked,
          onClose() {
            $asked(false)
          },
          'aria-labelledby': 'delete-title'
        })(
          h2({
            id: 'delete-title'
          })(
            'Delete basil?'
          ),
          DialogCloseButton({
            as: Button
          })(
            'Cancel'
          ),
          ' ',
          Button({
            onClick() {
              $asked(false)
            }
          })(
            'Delete'
          )
        )
      )
    )
  }
}
