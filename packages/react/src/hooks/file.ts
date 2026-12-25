import {
  useLayoutEffect,
  useState
} from 'react'

/**
 * The address of a file, to show it before it is sent: a photo that is chosen, or a note just recorded.
 * It is there before the page is drawn, and is let go of with the file. The address of a file that is
 * saved already is given back as it is. As one takes the place of another, a photo does not blink.
 * @param file - The file, the address of the saved one, or nothing.
 * @returns The address for a `src` or a `href`, or `undefined` for nothing.
 */
export function useFileUrl(file: Blob | string | null | undefined) {
  const [url, setUrl] = useState(file instanceof Blob ? undefined : file)

  useLayoutEffect(() => {
    if (file instanceof Blob) {
      const fileUrl = URL.createObjectURL(file)

      // oxlint-disable-next-line react/set-state-in-effect -- the address is made here and let go of here, with the file
      setUrl(fileUrl)

      return () => URL.revokeObjectURL(fileUrl)
    }

    setUrl(file)
  }, [file])

  return url ?? undefined
}
