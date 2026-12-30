import { modifyRolldownConfig } from '../../scripts/size-limit.js'

export default [
  {
    name: 'Root',
    path: 'dist/index.js',
    import: '*',
    limit: '1.1 kB',
    modifyRolldownConfig
  },
  {
    name: 'Hooks',
    path: 'dist/hooks/index.js',
    import: '*',
    limit: '1.2 kB',
    modifyRolldownConfig
  },
  {
    name: 'onLongPress',
    path: 'dist/custom-events/onLongPress.js',
    import: '*',
    limit: '700 B',
    modifyRolldownConfig
  },
  {
    name: 'Button',
    path: 'dist/components/Button/index.js',
    import: '*',
    limit: '450 B',
    modifyRolldownConfig
  },
  {
    name: 'TextInput',
    path: 'dist/components/TextInput/index.js',
    import: '*',
    limit: '400 B',
    modifyRolldownConfig
  },
  {
    name: 'TextArea',
    path: 'dist/components/TextArea/index.js',
    import: '*',
    limit: '400 B',
    modifyRolldownConfig
  },
  {
    name: 'Select',
    path: 'dist/components/Select/index.js',
    import: '*',
    limit: '500 B',
    modifyRolldownConfig
  },
  {
    name: 'DateInput',
    path: 'dist/components/DateInput/index.js',
    import: '*',
    limit: '550 B',
    modifyRolldownConfig
  },
  {
    name: 'DatePicker',
    path: 'dist/components/DatePicker/index.js',
    import: '*',
    limit: '950 B',
    modifyRolldownConfig
  },
  {
    name: 'FileInput',
    path: 'dist/components/FileInput/index.js',
    import: '*',
    limit: '950 B',
    modifyRolldownConfig
  },
  {
    name: 'FilePicker',
    path: 'dist/components/FilePicker/index.js',
    import: '*',
    limit: '1 kB',
    modifyRolldownConfig
  },
  {
    name: 'FileDropZone',
    path: 'dist/components/FileDropZone/index.js',
    import: '*',
    limit: '600 B',
    modifyRolldownConfig
  },
  {
    name: 'Checkbox',
    path: 'dist/components/Checkbox/index.js',
    import: '*',
    limit: '350 B',
    modifyRolldownConfig
  },
  {
    name: 'Radio',
    path: 'dist/components/Radio/index.js',
    import: '*',
    limit: '350 B',
    modifyRolldownConfig
  },
  {
    name: 'RangeInput',
    path: 'dist/components/RangeInput/index.js',
    import: '*',
    limit: '500 B',
    modifyRolldownConfig
  },
  {
    name: 'InputGroup',
    path: 'dist/components/InputGroup/index.js',
    import: '*',
    limit: '350 B',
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
    limit: '300 B',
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
    name: 'Dialog with its parts',
    path: 'dist/components/Dialog/index.js',
    import: '*',
    limit: '2.45 kB',
    modifyRolldownConfig
  },
  {
    name: 'Popover',
    path: 'dist/components/Popover/index.js',
    import: '*',
    limit: '1.3 kB',
    modifyRolldownConfig
  },
  {
    name: 'Menu',
    path: 'dist/components/Menu/index.js',
    import: '*',
    limit: '2.3 kB',
    modifyRolldownConfig
  },
  {
    name: 'Combobox',
    path: 'dist/components/Combobox/index.js',
    import: '*',
    limit: '3.1 kB',
    modifyRolldownConfig
  },
  {
    name: 'Tooltip',
    path: 'dist/components/Tooltip/index.js',
    import: '*',
    limit: '900 B',
    modifyRolldownConfig
  },
  {
    name: 'Toaster',
    path: 'dist/components/Toaster/index.js',
    import: '*',
    limit: '1.65 kB',
    modifyRolldownConfig
  },
  {
    name: 'Toolbar',
    path: 'dist/components/Toolbar/index.js',
    import: '*',
    limit: '1.05 kB',
    modifyRolldownConfig
  },
  {
    name: 'Tabs',
    path: 'dist/components/Tabs/index.js',
    import: '*',
    limit: '1.2 kB',
    modifyRolldownConfig
  },
  {
    name: 'Swap',
    path: 'dist/components/Swap/index.js',
    import: '*',
    limit: '250 B',
    modifyRolldownConfig
  },
  {
    name: 'InfiniteScroll',
    path: 'dist/components/InfiniteScroll/index.js',
    import: '*',
    limit: '950 B',
    modifyRolldownConfig
  },
  {
    name: 'SkipLink',
    path: 'dist/components/SkipLink/index.js',
    import: '*',
    limit: '350 B',
    modifyRolldownConfig
  },
  {
    name: 'PullToRefresh',
    path: 'dist/components/PullToRefresh/index.js',
    import: '*',
    limit: '1.05 kB',
    modifyRolldownConfig
  },
  {
    name: 'Carousel',
    path: 'dist/components/Carousel/index.js',
    import: '{ Carousel }',
    limit: '1.15 kB',
    modifyRolldownConfig
  },
  {
    name: 'Carousel with its loop',
    path: 'dist/components/Carousel/index.js',
    import: '*',
    limit: '1.7 kB',
    modifyRolldownConfig
  },
  {
    name: 'ZoomArea',
    path: 'dist/components/ZoomArea/index.js',
    import: '*',
    limit: '2.1 kB',
    modifyRolldownConfig
  },
  {
    name: 'AudioPlayer',
    path: 'dist/components/AudioPlayer/index.js',
    import: '*',
    limit: '1.8 kB',
    modifyRolldownConfig
  },
  {
    name: 'Form',
    path: 'dist/components/Form/index.js',
    import: '*',
    limit: '1.3 kB',
    modifyRolldownConfig
  },
  {
    name: 'FormMessage',
    path: 'dist/components/Form/index.js',
    import: '{ FormMessage }',
    limit: '200 B',
    modifyRolldownConfig
  }
]
