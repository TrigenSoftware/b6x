import { join } from 'node:path'
import {
  cp,
  glob
} from 'node:fs/promises'

/*
 * Run in a package after `tsc`: the compiled modules import their styles as they are written,
 * so CSS Modules go to `dist` untouched, for the bundler of an application to process.
 */
const files = glob('**/*.css', {
  cwd: 'src'
})

for await (const file of files) {
  await cp(join('src', file), join('dist', file))
}
