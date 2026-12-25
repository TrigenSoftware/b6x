import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi
} from 'vitest'
import {
  render,
  renderHook,
  screen
} from '@testing-library/react'
import { useFileUrl } from './index.ts'

const SAVED = 'https://example.com/basil.jpg'

interface PhotoProps {
  photo?: Blob | string | null
}

function Photo({ photo }: PhotoProps) {
  return (
    <img
      src={useFileUrl(photo)}
      alt='Basil'
    />
  )
}

function getSrc() {
  return screen.getByRole('img').getAttribute('src')
}

async function read(url: string | null) {
  return (await fetch(url!)).text()
}

describe('react', () => {
  describe('hooks', () => {
    describe('file', () => {
      describe('useFileUrl', () => {
        afterEach(() => {
          vi.restoreAllMocks()
        })

        it('should give an address that the file is read from', async () => {
          render(
            <Photo photo={new File(['basil'], 'basil.jpg')}/>
          )

          expect(await read(getSrc())).toBe('basil')
        })

        it('should give the address of a saved file from the first render on', () => {
          const urls: (string | undefined)[] = []

          renderHook(() => urls.push(useFileUrl(SAVED)))

          expect(urls).toEqual([SAVED])
        })

        it('should give nothing without a file', () => {
          const { result, rerender } = renderHook<string | undefined, PhotoProps>(({ photo }) => useFileUrl(photo), {
            initialProps: {}
          })

          expect(result.current).toBeUndefined()

          rerender({
            photo: new Blob(['basil'])
          })

          expect(result.current).toMatch(/^blob:/)

          rerender({
            photo: null
          })

          expect(result.current).toBeUndefined()
        })

        it('should go from one file to the next with no moment without an address', async () => {
          const { rerender } = render(
            <Photo photo={SAVED}/>
          )
          const photo = screen.getByRole('img')
          const urls: (string | null)[] = []
          const setAttribute = vi.spyOn(photo, 'setAttribute')
          const removeAttribute = vi.spyOn(photo, 'removeAttribute')

          for (const name of ['basil', 'mint']) {
            rerender(
              <Photo photo={new Blob([name])}/>
            )

            urls.push(getSrc())
          }

          expect(setAttribute.mock.calls).toEqual(urls.map(url => ['src', url]))
          expect(removeAttribute).not.toHaveBeenCalled()
          expect(await read(urls[1])).toBe('mint')
        })

        it('should keep the address from render to render', () => {
          const photo = new Blob(['basil'])
          const { rerender } = render(
            <Photo photo={photo}/>
          )
          const url = getSrc()

          rerender(
            <Photo photo={photo}/>
          )

          expect(getSrc()).toBe(url)
        })

        it('should let go of the file as another one comes and as the component goes', async () => {
          const { rerender, unmount } = render(
            <Photo photo={new Blob(['basil'])}/>
          )
          const basil = getSrc()

          rerender(
            <Photo photo={new Blob(['mint'])}/>
          )

          const mint = getSrc()

          await expect(read(basil)).rejects.toThrow('Failed to fetch')
          await expect(read(mint)).resolves.toBe('mint')

          unmount()

          await expect(read(mint)).rejects.toThrow('Failed to fetch')
        })

        it('should take a file, an address or nothing', () => {
          expectTypeOf(useFileUrl).parameter(0).toEqualTypeOf<Blob | string | null | undefined>()
          expectTypeOf(useFileUrl).returns.toEqualTypeOf<string | undefined>()
        })
      })
    })
  })
})
