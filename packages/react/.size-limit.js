import { modifyRolldownConfig } from '../../scripts/size-limit.js'

export default [
  {
    name: 'All publics',
    path: 'dist/index.js',
    import: '*',
    limit: '150 B',
    modifyRolldownConfig
  }
]
