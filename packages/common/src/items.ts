/**
 * The item after another one, and after the last the first, as by an arrow.
 * @param items - The items.
 * @param item - The one to go from. From none of them it goes to the first.
 * @returns The item, unless there is none at all.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getNextItem<T>(items: T[], item: T | null): T | undefined {
  return items[(items.indexOf(item!) + 1) % items.length]
}

/**
 * The item before another one, and before the first the last, as by an arrow.
 * @param items - The items.
 * @param item - The one to go from. From none of them it goes to the last.
 * @returns The item, unless there is none at all.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getPreviousItem<T>(items: T[], item: T | null) {
  return items.at(Math.max(items.indexOf(item!), 0) - 1)
}

/**
 * The item that a key goes to: an arrow to the one before or after, Home to the first and End to the last.
 * @param items - The items.
 * @param item - The one to go from.
 * @param key - The key.
 * @param arrows - The arrows that go back and on.
 * @returns The item, unless the key goes to none.
 */
/* @__NO_SIDE_EFFECTS__ */
export function getItemByKey<T>(items: T[], item: T | null, key: string, [back, on]: string[]) {
  const moves: Record<string, T | undefined> = {
    [back]: getPreviousItem(items, item),
    [on]: getNextItem(items, item),
    Home: items[0],
    End: items.at(-1)
  }

  return moves[key]
}
