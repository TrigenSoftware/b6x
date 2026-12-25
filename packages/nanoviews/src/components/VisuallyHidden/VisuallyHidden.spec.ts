import {
  describe,
  expect,
  it
} from 'vitest'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import {
  a,
  div,
  fragment,
  h2,
  input,
  label
} from 'nanoviews'
import { Button } from '../Button/index.ts'
import { VisuallyHidden } from './VisuallyHidden.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('VisuallyHidden', () => {
      it('should give its words to the name and take no room', () => {
        render(fragment(
          Button()('Delete'),
          Button()(
            'Delete',
            VisuallyHidden()('basil')
          )
        ))

        const plain = screen.getByRole('button', {
          name: 'Delete'
        })
        const hiding = screen.getByRole('button', {
          name: 'Delete basil'
        })

        expect(hiding.offsetWidth).toBe(plain.offsetWidth)
        expect(hiding.offsetHeight).toBe(plain.offsetHeight)
        expect(getComputedStyle(screen.getByText('basil'))).toMatchObject({
          position: 'absolute',
          clipPath: 'inset(50%)'
        })
      })

      it('should go on from the visible words when inline', () => {
        render(fragment(
          a({
            href: '#next'
          })(
            'Next'
          ),
          a({
            href: '#next'
          })(
            'Next',
            VisuallyHidden({
              inline: true
            })(
              ', 2 plants'
            )
          )
        ))

        const plain = screen.getByRole('link', {
          name: 'Next'
        })
        const hiding = screen.getByRole('link', {
          name: 'Next, 2 plants'
        })

        expect(hiding.offsetWidth).toBe(plain.offsetWidth)
        expect(hiding.offsetHeight).toBe(plain.offsetHeight)
        expect(getComputedStyle(screen.getByText(', 2 plants')).position).toBe('static')
      })

      it('should render the element given in as', () => {
        render(fragment(
          VisuallyHidden({
            as: label,
            for: 'search'
          })(
            'Search'
          ),
          input({
            id: 'search'
          })
        ))

        expect(screen.getByRole('textbox', {
          name: 'Search'
        })).toBeVisible()
      })

      it('should hold whatever the application writes for what is in its blocks', () => {
        const style = document.createElement('style')

        style.textContent = '.card h2, .card span { position: relative; text-wrap: balance; font-size: 20px }'
        document.head.append(style)
        render(div({
          class: 'card'
        })(
          VisuallyHidden({
            as: h2
          })(
            'Basil'
          ),
          a({
            href: '#next'
          })(
            'Next',
            VisuallyHidden({
              inline: true
            })(
              ', 2 plants'
            )
          )
        ))

        expect(getComputedStyle(screen.getByText('Basil'))).toMatchObject({
          position: 'absolute',
          whiteSpace: 'nowrap'
        })
        expect(getComputedStyle(screen.getByText(', 2 plants'))).toMatchObject({
          fontSize: '0px',
          whiteSpace: 'nowrap'
        })

        style.remove()
      })
    })
  })
})
