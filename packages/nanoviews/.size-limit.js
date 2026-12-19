import { modifyRolldownConfig } from '../../scripts/size-limit.js'

export default [
  {
    name: 'Root',
    path: 'dist/index.js',
    import: '*',
    limit: '250 B',
    modifyRolldownConfig
  },
  {
    name: 'Button',
    path: 'dist/components/Button/index.js',
    import: '*',
    limit: '450 B',
    modifyRolldownConfig
  }
]
