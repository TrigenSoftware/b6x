import type {
  Meta,
  StoryObj
} from '@nanoviews/storybook-vite'
import { fn } from 'storybook/test'
import {
  $get,
  is,
  signal,
  toggleOf
} from 'nanoviews/store'
import {
  div,
  effect$,
  fieldset,
  form,
  fragment,
  h2,
  label,
  legend,
  p,
  style,
  if_
} from 'nanoviews'
import { startFocus } from '../../index.ts'
import { Button } from '../Button/index.ts'
import { Radio } from '../Radio/index.ts'
import { TextInput } from '../TextInput/index.ts'
import {
  Dialog,
  DialogCloseButton,
  DialogHandle,
  DialogHeader
} from './Dialog.ts'

const SHELVES = Array.from({
  length: 40
}, (_, index) => `Shelf ${index + 1}`)
// The motion is the application's: the first styles of its way in, and `data-hiding` for its way out
const FADE = `
  .fade,
  .fade::backdrop {
    transition: 200ms ease-out;
    transition-property: opacity, translate;
  }

  .fade[data-hiding],
  .fade[data-hiding]::backdrop {
    opacity: 0;
  }

  .fade[data-hiding] {
    translate: 0 16px;
  }

  @starting-style {
    .fade[open],
    .fade[open]::backdrop {
      opacity: 0;
    }

    .fade[open] {
      translate: 0 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fade,
    .fade::backdrop {
      transition: none;
    }
  }
`
const SHEET = `
  .sheet {
    box-sizing: border-box;
    margin-block-end: 0;
    border-width: 1px 0 0;
    inline-size: 100%;
    max-inline-size: none;
  }

  .sheet,
  .sheet::backdrop {
    transition: 300ms ease-out;
    transition-property: opacity, translate;
  }

  .sheet[data-hiding] {
    translate: 0 100%;
  }

  .sheet[data-hiding]::backdrop {
    opacity: 0;
  }

  @starting-style {
    .sheet[open] {
      translate: 0 100%;
    }

    .sheet[open]::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sheet,
    .sheet::backdrop {
      transition: none;
    }
  }
`
const HEADER = `
  .header {
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
  }
`
const HANDLE = `
  .handle {
    margin-inline: auto;
    border-radius: 2px;
    inline-size: 40px;
    block-size: 4px;
    background: gray;
  }

  @media (width >= 600px) {
    .handle {
      display: none;
    }
  }
`
const meta: Meta<{
  class?: string
  open: boolean
  closedBy: 'any' | 'closerequest' | 'none'
  onCancel(): void
  onClose(): void
}> = {
  title: 'Components/Dialog',
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    closedBy: {
      control: 'inline-radio',
      options: ['any', 'closerequest', 'none']
    }
  },
  args: {
    open: true,
    closedBy: 'closerequest',
    onCancel: fn(),
    onClose: fn()
  },
  render: ({
    open,
    onClose,
    ...props
  }) => {
    const $open = signal($get(open))

    return (
      fragment(
        style()(FADE + SHEET),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Add a plant'
        ),
        Dialog({
          ...props,
          open: $open,
          onClose() {
            onClose()
            $open(false)
          },
          'aria-labelledby': 'dialog-title'
        })(
          h2({
            id: 'dialog-title'
          })(
            'Add a plant'
          ),
          form({
            onSubmit(event) {
              event.preventDefault()
              $open(false)
            }
          })(
            p()(
              label({
                for: 'dialog-name'
              })(
                'Name'
              ),
              ' ',
              TextInput({
                id: 'dialog-name'
              })
            ),
            DialogCloseButton({
              as: Button
            })(
              'Cancel'
            ),
            ' ',
            Button({
              type: 'submit'
            })(
              'Add'
            )
          )
        )
      )
    )
  }
}

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** It fades in and out, its backdrop too: on its way out it is still open, in every browser */
export const Fade: Story = {
  args: {
    class: 'fade',
    closedBy: 'any'
  }
}

/** The same dialog along the bottom edge: it slides back the way it came */
export const Sheet: Story = {
  args: {
    class: 'sheet',
    closedBy: 'any'
  }
}

/** Close stands over the contents, and focus starts on the field below it */
export const WithHeader: Story = {
  render: ({
    open,
    onClose,
    ...props
  }) => {
    const $open = signal($get(open))

    return (
      fragment(
        style()(HEADER),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Add a note'
        ),
        Dialog({
          ...props,
          open: $open,
          onClose() {
            onClose()
            $open(false)
          },
          'aria-labelledby': 'note-title'
        })(
          DialogHeader({
            class: 'header'
          })(
            h2({
              id: 'note-title'
            })(
              'Add a note'
            ),
            DialogCloseButton({
              as: Button,
              'aria-label': 'Close'
            })(
              '×'
            )
          ),
          form({
            onSubmit(event) {
              event.preventDefault()
              $open(false)
            }
          })(
            TextInput({
              'aria-label': 'Note'
            }),
            ' ',
            Button({
              type: 'submit'
            })(
              'Add'
            )
          )
        )
      )
    )
  }
}

/** A finger pulls it away, by its text too. On a wide screen the handle is hidden, and there is no pull */
export const WithHandle: Story = {
  args: {
    class: 'sheet',
    closedBy: 'any'
  },
  globals: {
    viewport: {
      value: 'mobile1',
      isRotated: false
    }
  },
  render: ({
    open,
    onClose,
    ...props
  }) => {
    const $open = signal($get(open))

    return (
      fragment(
        style()(SHEET + HANDLE),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Basil'
        ),
        Dialog({
          ...props,
          open: $open,
          onClose() {
            onClose()
            $open(false)
          },
          'aria-labelledby': 'care-title'
        })(
          DialogHandle({
            class: 'handle'
          }),
          h2({
            id: 'care-title'
          })(
            'Basil'
          ),
          p()('Likes light and warmth. Water it every other day, and pinch the tops off to make it bushy.'),
          DialogCloseButton({
            as: Button
          })(
            'Close'
          )
        )
      )
    )
  }
}

/** A question that waits for an answer: focus starts on the first action, which destroys nothing */
export const Alert: Story = {
  render: ({ onClose }) => {
    const $open = signal(true)

    return (
      fragment(
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Delete'
        ),
        Dialog({
          role: 'alertdialog',
          open: $open,
          onClose() {
            onClose()
            $open(false)
          },
          'aria-labelledby': 'alert-title',
          'aria-describedby': 'alert-text'
        })(
          h2({
            id: 'alert-title'
          })(
            'Delete basil?'
          ),
          p({
            id: 'alert-text'
          })(
            'Its notes and photos go with it.'
          ),
          DialogCloseButton({
            as: Button
          })(
            'Cancel'
          ),
          ' ',
          Button({
            onClick() {
              $open(false)
            }
          })(
            'Delete'
          )
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['closedBy', 'open']
    }
  }
}

/** A save in flight, which cannot be called back: Escape and the backdrop do nothing */
export const Busy: Story = {
  args: {
    closedBy: 'none'
  },
  render: ({
    open,
    closedBy
  }) => (
    Dialog({
      open,
      closedBy,
      'aria-labelledby': 'busy-title'
    })(
      h2({
        id: 'busy-title'
      })(
        'Add a plant'
      ),
      Button({
        busy: true
      })(
        'Adding…'
      )
    )
  )
}

/** What it starts with is on its way: focus waits for it on the dialog, then goes to the checked radio */
export const Loading: Story = {
  render: ({ onClose }) => {
    const $open = signal(true)
    const $loaded = signal(false)

    // The answer of a request made as it opens
    effect$(() => {
      const timer = $open() ? setTimeout(() => $loaded(true), 1000) : undefined

      return () => clearTimeout(timer)
    })

    return (
      fragment(
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Move'
        ),
        Dialog({
          open: $open,
          onClose() {
            onClose()
            $open(false)
            $loaded(false)
          },
          'aria-labelledby': 'move-title'
        })(
          h2({
            id: 'move-title'
          })(
            'Move basil'
          ),
          if_($loaded)(
            () => fieldset()(
              legend()('Room'),
              ...['Kitchen', 'Balcony'].map(room => (
                label()(
                  Radio({
                    name: 'room',
                    value: room,
                    defaultChecked: room === 'Balcony'
                  }),
                  room
                )
              ))
            ),
            () => (
              p({
                'aria-busy': true
              })(
                'Loading the rooms…'
              )
            )
          ),
          p()(
            label({
              for: 'move-note'
            })(
              'Note'
            ),
            ' ',
            TextInput({
              id: 'move-note'
            })
          ),
          Button({
            onClick() {
              $open(false)
            }
          })(
            'Save'
          )
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['closedBy', 'open']
    }
  }
}

/** A long list to choose from: it opens at the shelf that is chosen, under a finger too */
export const ManyItems: Story = {
  render: ({ onClose }) => {
    const $open = signal(true)
    const $shelf = signal('Shelf 35')

    return (
      fragment(
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          $shelf
        ),
        Dialog({
          open: $open,
          onClose() {
            onClose()
            $open(false)
          },
          'aria-labelledby': 'shelf-title'
        })(
          h2({
            id: 'shelf-title'
          })(
            'Where basil stands'
          ),
          ...SHELVES.map(name => (
            div()(
              label()(
                Radio({
                  name: 'shelf',
                  checked: toggleOf($shelf, name)
                }),
                ' ',
                name
              )
            )
          )),
          DialogCloseButton({
            as: Button
          })(
            'Done'
          )
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['closedBy', 'open']
    }
  }
}

/** Next and Back go with their own press: focus starts anew, on the first control of the step that has come */
export const Steps: Story = {
  render: ({ onClose }) => {
    const $dialog = signal<HTMLDialogElement | null>(null)
    const $open = signal(true)
    const $step = signal<'name' | 'room'>('name')
    const $name = signal('')
    const showStep = (next: 'name' | 'room') => {
      $step(next)
      startFocus($dialog()!)
    }

    return (
      fragment(
        style()(HEADER),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Add a plant'
        ),
        Dialog({
          ref: $dialog,
          open: $open,
          onClose() {
            onClose()
            $open(false)
            $step('name')
            $name('')
          },
          'aria-labelledby': 'steps-title'
        })(
          DialogHeader({
            class: 'header'
          })(
            h2({
              id: 'steps-title'
            })(
              'Add a plant'
            ),
            DialogCloseButton({
              as: Button,
              'aria-label': 'Close'
            })(
              '×'
            )
          ),
          if_(is($step, 'name'))(
            () => (
              form({
                onSubmit(event) {
                  event.preventDefault()
                  showStep('room')
                }
              })(
                p()(
                  label({
                    for: 'steps-name'
                  })(
                    'Name'
                  ),
                  ' ',
                  TextInput({
                    id: 'steps-name',
                    value: $name
                  })
                ),
                Button({
                  type: 'submit'
                })(
                  'Next'
                )
              )
            ),
            () => (
              form({
                onSubmit(event) {
                  event.preventDefault()
                  $open(false)
                }
              })(
                fieldset()(
                  legend()('Room'),
                  ...['Kitchen', 'Balcony'].map(room => (
                    label()(
                      Radio({
                        name: 'steps-room',
                        value: room,
                        defaultChecked: room === 'Balcony'
                      }),
                      room
                    )
                  ))
                ),
                Button({
                  onClick() {
                    showStep('name')
                  }
                })(
                  'Back'
                ),
                ' ',
                Button({
                  type: 'submit'
                })(
                  'Add'
                )
              )
            )
          )
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['closedBy', 'open']
    }
  }
}

/** Both close at once, and focus goes back to the page, past the button that went with the first */
export const Nested: Story = {
  render: () => {
    const $open = signal(true)
    const $asked = signal(false)

    return (
      fragment(
        style()(FADE),
        Button({
          'aria-haspopup': 'dialog',
          onClick() {
            $open(true)
          }
        })(
          'Edit'
        ),
        Dialog({
          class: 'fade',
          open: $open,
          onClose() {
            $open(false)
          },
          'aria-labelledby': 'edit-title'
        })(
          h2({
            id: 'edit-title'
          })(
            'Edit basil'
          ),
          Button({
            'aria-haspopup': 'dialog',
            onClick() {
              $asked(true)
            }
          })(
            'Delete'
          )
        ),
        Dialog({
          class: 'fade',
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
              $open(false)
            }
          })(
            'Delete'
          )
        )
      )
    )
  },
  parameters: {
    controls: {
      exclude: ['closedBy', 'open']
    }
  }
}
