let keys: WeakMap<Blob, number> | undefined
let count = 0

/**
 * A key that tells a file from any other: for its row in a list, or for what is kept of each, such as how its
 * upload goes. A file says nothing of itself to go by, as the same one may be chosen twice.
 * @param file - The file, or the address of one that is saved already.
 * @returns A key that stays for as long as the file is held. An address is given back as it is.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getFileKey(file: Blob | string) {
  if (typeof file === 'string') {
    return file
  }

  keys ??= new WeakMap()

  let key = keys.get(file)

  if (!key) {
    key = ++count
    keys.set(file, key)
  }

  return key
}
