import { modifyRolldownConfig } from '../../scripts/size-limit.js'

export default [
  {
    name: 'Root',
    path: 'dist/index.js',
    import: '*',
    limit: '200 B',
    modifyRolldownConfig
  },
  {
    name: 'Button',
    path: 'dist/components/Button/index.js',
    import: '*',
    limit: '550 B',
    modifyRolldownConfig
  }
]
