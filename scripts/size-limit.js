/**
 * Measure JS alone: rolldown, which size-limit bundles with, does not take CSS.
 * @param config - The config size-limit made for a check.
 * @returns The config with the styles left out.
 */
export function modifyRolldownConfig(config) {
  return {
    ...config,
    moduleTypes: {
      '.css': 'empty'
    }
  }
}
