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
    name: 'Hooks',
    path: 'dist/hooks/index.js',
    import: '*',
    limit: '350 B',
    modifyRolldownConfig
  },
  {
    name: 'Button',
    path: 'dist/components/Button/index.js',
    import: '*',
    limit: '600 B',
    modifyRolldownConfig
  },
  {
    name: 'TextInput',
    path: 'dist/components/TextInput/index.js',
    import: '*',
    limit: '500 B',
    modifyRolldownConfig
  },
  {
    name: 'TextArea',
    path: 'dist/components/TextArea/index.js',
    import: '*',
    limit: '500 B',
    modifyRolldownConfig
  },
  {
    name: 'Select',
    path: 'dist/components/Select/index.js',
    import: '*',
    limit: '650 B',
    modifyRolldownConfig
  },
  {
    name: 'Checkbox',
    path: 'dist/components/Checkbox/index.js',
    import: '*',
    limit: '600 B',
    modifyRolldownConfig
  },
  {
    name: 'Radio',
    path: 'dist/components/Radio/index.js',
    import: '*',
    limit: '450 B',
    modifyRolldownConfig
  },
  {
    name: 'InputGroup',
    path: 'dist/components/InputGroup/index.js',
    import: '*',
    limit: '450 B',
    modifyRolldownConfig
  },
  {
    name: 'PasswordGroup',
    path: 'dist/components/PasswordGroup/index.js',
    import: '*',
    limit: '1.4 kB',
    modifyRolldownConfig
  },
  {
    name: 'VisuallyHidden',
    path: 'dist/components/VisuallyHidden/index.js',
    import: '*',
    limit: '400 B',
    modifyRolldownConfig
  },
  {
    name: 'Status',
    path: 'dist/components/Status/index.js',
    import: '*',
    limit: '300 B',
    modifyRolldownConfig
  },
  {
    name: 'Dialog',
    path: 'dist/components/Dialog/index.js',
    import: '{ Dialog }',
    limit: '1.6 kB',
    modifyRolldownConfig
  },
  {
    name: 'Dialog with a handle',
    path: 'dist/components/Dialog/index.js',
    import: '*',
    limit: '2.3 kB',
    modifyRolldownConfig
  },
  {
    name: 'Popover',
    path: 'dist/components/Popover/index.js',
    import: '*',
    limit: '1.4 kB',
    modifyRolldownConfig
  },
  {
    name: 'PullToRefresh',
    path: 'dist/components/PullToRefresh/index.js',
    import: '*',
    limit: '1.15 kB',
    modifyRolldownConfig
  },
  {
    name: 'Carousel',
    path: 'dist/components/Carousel/index.js',
    import: '*',
    limit: '1.2 kB',
    modifyRolldownConfig
  },
  {
    name: 'ZoomArea',
    path: 'dist/components/ZoomArea/index.js',
    import: '*',
    limit: '2.25 kB',
    modifyRolldownConfig
  },
  {
    name: 'Form',
    path: 'dist/components/Form/index.js',
    import: '*',
    limit: '950 B',
    modifyRolldownConfig
  },
  {
    name: 'FormMessage',
    path: 'dist/components/Form/index.js',
    import: '{ FormMessage }',
    limit: '350 B',
    modifyRolldownConfig
  }
]
