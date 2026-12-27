import type {
  Meta,
  StoryObj
} from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../Button/index.ts'
import {
  Dialog,
  DialogCloseButton
} from '../Dialog/index.ts'
import {
  type MenuListProps,
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger
} from './Menu.tsx'

const LANGUAGES = [
  ['en', 'English'],
  ['de', 'Deutsch'],
  ['ja', '日本語']
]
const meta = {
  title: 'Components/Menu',
  component: MenuList,
  parameters: {
    layout: 'centered'
  },
  args: {
    onClose: fn()
  },
  render: props => (
    <Menu>
      <MenuTrigger as={Button}>Basil</MenuTrigger>
      <MenuList {...props}>
        <MenuItem>Water</MenuItem>
        <MenuItem disabled>Move to the balcony</MenuItem>
        <MenuItem>Delete</MenuItem>
      </MenuList>
    </Menu>
  ),
  play: async ({
    canvas,
    userEvent
  }) => {
    await userEvent.click(canvas.getByRole('button'))
  }
} satisfies Meta<typeof MenuList>

export default meta

type Story = StoryObj<typeof meta>

/** The arrows pass over the item that is disabled */
export const Default: Story = {}

function ChoicesRender(props: MenuListProps) {
  const [access, setAccess] = useState('view')

  return (
    <Menu>
      <MenuTrigger as={Button}>
        {access === 'view' ? 'Can view' : 'Can edit'}
      </MenuTrigger>
      <MenuList {...props}>
        <MenuItem
          role='menuitemradio'
          onClick={() => setAccess('edit')}
          aria-checked={access === 'edit'}
        >
          Can edit
        </MenuItem>
        <MenuItem
          role='menuitemradio'
          onClick={() => setAccess('view')}
          aria-checked={access === 'view'}
        >
          Can view
        </MenuItem>
      </MenuList>
    </Menu>
  )
}

/** Choices alone: it opens on the one that is chosen */
export const Choices: Story = {
  render: ChoicesRender
}

/** Links, choices with a name of their own, and a line: the arrows go through all of them */
export const Groups: Story = {
  render: function Render(props) {
    const [language, setLanguage] = useState('en')

    return (
      <Menu>
        <MenuTrigger as={Button}>Anna</MenuTrigger>
        <MenuList {...props}>
          <MenuItem
            as='a'
            href='#profile'
          >
            Profile
          </MenuItem>
          <MenuItem
            as='a'
            href='#settings'
          >
            Settings
          </MenuItem>
          <hr/>
          <div
            role='group'
            aria-label='Language'
          >
            {LANGUAGES.map(([value, name]) => (
              <MenuItem
                key={value}
                lang={value}
                role='menuitemradio'
                onClick={() => setLanguage(value)}
                aria-checked={language === value}
              >
                {name}
              </MenuItem>
            ))}
          </div>
          <hr/>
          <MenuItem>Sign out</MenuItem>
        </MenuList>
      </Menu>
    )
  }
}

/** Its items are on their way: focus is on the menu, and the arrow down goes to them as they come */
export const Loading: Story = {
  render: props => (
    <Menu>
      <MenuTrigger as={Button}>Move to</MenuTrigger>
      <MenuList
        {...props}
        aria-busy
      >
        Loading…
      </MenuList>
    </Menu>
  )
}

/** Sign out takes two seconds: the menu stays open for it, and then its owner closes it */
export const Busy: Story = {
  render: function Render(props) {
    const [open, setOpen] = useState(false)
    const [signingOut, setSigningOut] = useState(false)

    return (
      <Menu
        open={open}
        onOpenChange={setOpen}
      >
        <MenuTrigger as={Button}>Anna</MenuTrigger>
        <MenuList {...props}>
          <MenuItem busy={signingOut}>Settings</MenuItem>
          <MenuItem
            busy={signingOut}
            onClick={(event) => {
              event.preventDefault()
              setSigningOut(true)
              setTimeout(() => {
                setSigningOut(false)
                setOpen(false)
              }, 2000)
            }}
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </MenuItem>
        </MenuList>
      </Menu>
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
  render: function Render(props) {
    const [asked, setAsked] = useState(false)

    return (
      <>
        <Menu>
          <MenuTrigger as={Button}>Basil</MenuTrigger>
          <MenuList {...props}>
            <MenuItem>Water</MenuItem>
            <MenuItem
              onClick={() => setAsked(true)}
              aria-haspopup='dialog'
            >
              Delete
            </MenuItem>
          </MenuList>
        </Menu>
        <Dialog
          role='alertdialog'
          open={asked}
          onClose={() => setAsked(false)}
          aria-labelledby='delete-title'
        >
          <h2 id='delete-title'>Delete basil?</h2>
          <DialogCloseButton as={Button}>Cancel</DialogCloseButton>
          {' '}
          <Button onClick={() => setAsked(false)}>Delete</Button>
        </Dialog>
      </>
    )
  }
}
