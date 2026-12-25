import {
  describe,
  expect,
  expectTypeOf,
  it
} from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  render,
  screen
} from '@nanoviews/testing-library'
import {
  a,
  fragment,
  main
} from 'nanoviews'
import {
  type SkipLinkProps,
  SkipLink
} from './SkipLink.ts'

describe('nanoviews', () => {
  describe('components', () => {
    describe('SkipLink', () => {
      function renderPage(props?: Partial<SkipLinkProps>) {
        render(fragment(
          SkipLink({
            href: '#main',
            ...props
          })(
            'Skip to content'
          ),
          a({
            href: '#garden'
          })(
            'Garden'
          ),
          main({
            id: 'main',
            tabIndex: -1
          })(
            'Plants'
          )
        ))
      }

      it('should be out of sight until it takes focus, and move nothing', async () => {
        renderPage()

        const link = screen.getByText('Skip to content')
        const next = screen.getByText('Garden')
        const { x, y } = next.getBoundingClientRect()

        expect(getComputedStyle(link).clipPath).toBe('inset(50%)')

        await userEvent.tab()

        expect(link).toHaveFocus()
        expect(getComputedStyle(link).clipPath).toBe('none')
        expect(next.getBoundingClientRect()).toMatchObject({
          x,
          y
        })
      })

      it('should give focus to the place and leave the address', async () => {
        renderPage()

        await userEvent.tab()
        await userEvent.keyboard('{Enter}')

        expect(screen.getByRole('main')).toHaveFocus()
        expect(location.hash).toBe('')
      })

      it('should leave a press to its consumer when that prevents it', async () => {
        renderPage({
          onClick: event => event.preventDefault()
        })

        await userEvent.tab()
        await userEvent.keyboard('{Enter}')

        expect(screen.getByText('Skip to content')).toHaveFocus()
      })

      it('should lead to a place of the page alone', () => {
        expectTypeOf<'#main'>().toExtend<SkipLinkProps['href']>()
        expectTypeOf<'/main'>().not.toExtend<SkipLinkProps['href']>()
        expectTypeOf<undefined>().not.toExtend<SkipLinkProps['href']>()
      })
    })
  })
})
