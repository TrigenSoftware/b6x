/**
 * Measure JS alone: rolldown, which size-limit bundles with, does not take CSS.
 * @param config - The config size-limit made for a check.
 * @returns The config with the styles left out.
 */
function modifyRolldownConfig(config) {
  return {
    ...config,
    moduleTypes: {
      '.css': 'empty'
    }
  }
}

/**
 * Hold an entry of a package to a limit.
 * @param name - What the report calls it.
 * @param path - The entry, from `dist` and with no `.js`.
 * @param limit - The most it may weigh.
 * @param what - What is imported of it: all, or the names in braces.
 * @returns The check for the config of size-limit.
 */
export function limitEntry(name, path, limit, what = '*') {
  return {
    name,
    path: `dist/${path}.js`,
    import: what,
    limit,
    modifyRolldownConfig
  }
}

/**
 * Hold a component to a limit.
 * @param name - Its name, which its folder has too.
 * @param limit - The most it may weigh.
 * @param what - What is imported of its entry: all, or the names in braces.
 * @returns The check for the config of size-limit.
 */
export function limitComponent(name, limit, what) {
  return limitEntry(name, `components/${name}/index`, limit, what)
}
