# Changelog

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.1.0](https://github.com/TrigenSoftware/b6x/compare/v3.0.0...v3.1.0) (2026-12-31)

### Features

* **common,react,nanoviews:** start focus on the checked radio under a finger too, so that a long list in a `Dialog` or a `Popover` opens at what is chosen ([3012d74](https://github.com/TrigenSoftware/b6x/commit/3012d74b4f09c4b1cacd3ecf9809e1db16f2070b))

### Bug Fixes

* **common,react,nanoviews:** draw each page of a `LoopCarousel` whole as it turns in Safari, and open a `Carousel` at its own page while its photos are on their way ([7287d70](https://github.com/TrigenSoftware/b6x/commit/7287d701e9d4e6829e608653b8337aa17cb41057))

## [3.0.0](https://github.com/TrigenSoftware/b6x/compare/v2.1.0...v3.0.0) (2026-12-31)

### ⚠ BREAKING CHANGES

* **common,react,nanoviews:** `onTurn` of `Carousel` and `LoopCarousel` is `onIndexChange`, and `onSelect` of
  `Tabs` is `onValueChange`.
* **react:** `useTextState`, `useNumberState` and `useCheckboxState` return `[props, value,
  setValue]`, and `useCheckboxGroupState` and `useRadioState` return `[getProps, value, setValue]`.
  What gives the props was the last of the three.
* **common,react,nanoviews:** a `preventDefault` in the `onClick` of a `Dialog` keeps it open at a press on the
  backdrop.
* **common,react,nanoviews:** in Nanoviews `MenuTriggerProps` and `ToastButtonProps` take no type argument.
* **common,react,nanoviews:** in Nanoviews a signal in `index` of a `Carousel` or in `value` of `Tabs` takes the
  new one before the callback hears of it. An owner that may refuse it gives the value by a function,
  as in `index: () => $index()`.
* **common,react,nanoviews:** the functions of `@b6x/common` that answer an event no longer ask whether it is
  prevented, which `unlessPrevented` does. `getNextItem` and `getPreviousItem` are gone, and the
  styles of a list are in `items.module.css`, in place of `Menu.module.css` and a part of
  `Combobox.module.css`.

### Features

* **common,react,nanoviews:** add `getFileKey`, which tells one chosen file from another ([aa4968f](https://github.com/TrigenSoftware/b6x/commit/aa4968f2c370455d43ccbcf264c64ef86fd7d29f))
* **common,react,nanoviews:** add `onOpen` to `Popover`, which tells that its contents are in it, and let `startFocus` start focus in a popover ([7c278f1](https://github.com/TrigenSoftware/b6x/commit/7c278f12adc67a28f1cfa13f8e12d4657a5a78b2))
* **common,react,nanoviews:** name the callback of a value after it, `onIndexChange` of a `Carousel` and `onValueChange` of `Tabs`, and let a signal in the value take the new one by itself in Nanoviews ([aaec224](https://github.com/TrigenSoftware/b6x/commit/aaec224da7c87eabe0e59fb63b8d74a7d31ce875))
* **react:** add `usePropState`, which holds a value and the callback of its change by the name of the value ([72aa3a5](https://github.com/TrigenSoftware/b6x/commit/72aa3a557c2221a10bf4e5f0b1c8bf5fa47442c0))
* **react:** return the props of a control first from the hooks of its state ([ce35ea7](https://github.com/TrigenSoftware/b6x/commit/ce35ea76644d3402aaef138b58aad8d66b433cd8))

### Bug Fixes

* **common,react,nanoviews:** ask an open `Dialog` to close as a breakpoint hides what it stands in, and leave focus in the control at a press on a button in its `FormMessage` or `FormHint` ([b218d66](https://github.com/TrigenSoftware/b6x/commit/b218d660d262f1dc53d4acf661cbeb777fa18b23))
* **nanoviews:** require nanoviews 2.1.7, with which a `Menu` opens at its button and a `Combobox` opens at all in a `show_` that has hidden them before ([824cca2](https://github.com/TrigenSoftware/b6x/commit/824cca249f874e65c4e270e44ef030cdfc985fa1))

## [2.1.0](https://github.com/TrigenSoftware/b6x/compare/v2.0.0...v2.1.0) (2026-12-30)

### Features

* **common,react,nanoviews:** add `LoopCarousel`, a `Carousel` whose last page is followed by the first one, and `AudioRecorderStore`, the type of what `useAudioRecorder` returns ([8f0050e](https://github.com/TrigenSoftware/b6x/commit/8f0050e0489ce3a46859884a17ecd55546d1a34a))

### Bug Fixes

* **common,react,nanoviews:** play and pause a WebM in an `AudioPlayer` in Safari 18, where it was told to have failed, turn a `Carousel` to the page that focus goes to, and show the right page of one in a dialog that grows from nothing ([4eeb2dc](https://github.com/TrigenSoftware/b6x/commit/4eeb2dc5e0b432beb2ecacf8636fcee6b5387161))

## [2.0.0](https://github.com/TrigenSoftware/b6x/compare/v1.4.6...v2.0.0) (2026-12-30)

### ⚠ BREAKING CHANGES

* **react,nanoviews:** `AudioPlayer` renders a `<div>` round its controls. Its class, `style` and `hidden`
  go there, and no longer to the `<audio>`. An application that laid the controls out by an element of
  its own round them gives the class of that to the `AudioPlayer`, in place of the element.
* **common,react,nanoviews:** the rows of a `Dialog`, a `Popover`, a `Tooltip` and a `Toaster` that is a grid
  stand at its start. A row that filled one with a height of its own takes `1fr` now.

### Features

* **common,react,nanoviews:** add `FileDropZone`, which takes a drop for a field anywhere on it, the hooks `useAudioRecorder` and `useFileDropGuard`, `requestClose` for a press that closes a `Dialog` and is on no button, and `useHydrated` for React ([39d64e8](https://github.com/TrigenSoftware/b6x/commit/39d64e8a8ee8c982e4210649c40a935f5ec737d4))
* **react,nanoviews:** give `AudioPlayer` a root of its own, a `<div>` round its controls, and let a part of a kit in it read what the recording does by `useAudioPlayerContext` ([6e3e6e0](https://github.com/TrigenSoftware/b6x/commit/6e3e6e08673568a5479302f35ed881b5981af1cb))

### Bug Fixes

* **common,react,nanoviews:** pass over hidden items by the arrows of a `Menu`, `Tabs`, a `Toolbar` and a `Combobox`, let a `<form method='dialog'>` close a `Dialog` by its way out, keep one that is a grid from stretching over the window in Safari before 27, and zoom the image of a `<picture>` in a `ZoomArea` ([787d71f](https://github.com/TrigenSoftware/b6x/commit/787d71fc25508ef7e56046377e227cfa09d8b30a))

## [1.4.6](https://github.com/TrigenSoftware/b6x/compare/v1.4.5...v1.4.6) (2026-12-29)

### Bug Fixes

* **common,react,nanoviews:** follow a finger to its end even as what it was put on goes from the page: a pulled page, sheet or toast and a pinched photo no longer stop halfway, and on an iPhone a long press that changes the mark under it no longer opens the link of the card ([1229e9a](https://github.com/TrigenSoftware/b6x/commit/1229e9a857e1254ae549e42a275fc6f260f83001))

## [1.4.5](https://github.com/TrigenSoftware/b6x/compare/v1.4.4...v1.4.5) (2026-12-29)

### Bug Fixes

* **common,react,nanoviews:** hand focus on from an `InfiniteScroll` and a `Toolbar` after a press in Safari too, and ask for the next page of a list as early in any box that scrolls: in Safari 18, and in a dialog with `overflow: clip` ([2c6a987](https://github.com/TrigenSoftware/b6x/commit/2c6a987dcdc39dd3ddf8ff7f271148ad1c861447))
* **common,react,nanoviews:** keep the list of a `Combobox` over its field as the page scrolls until there is as much room under it, so that it no longer jumps there for half the room ([d31cdce](https://github.com/TrigenSoftware/b6x/commit/d31cdcea277feee91a32fec93410677766f5438e))
* **common:** draw the focus ring as an arrow goes through `Tabs`, a `Menu` or a `Toolbar` after a press by a mouse, in Safari before 27 too ([9eba06d](https://github.com/TrigenSoftware/b6x/commit/9eba06d7f9ece4fd6f2f7dda9251549c55947646))

## [1.4.4](https://github.com/TrigenSoftware/b6x/compare/v1.4.3...v1.4.4) (2026-12-29)

### Bug Fixes

* **common,react,nanoviews:** highlight no option in a `Combobox` that a press on its field opens, even after an arrow that has had nothing to show, so that Enter takes none ([fb626f0](https://github.com/TrigenSoftware/b6x/commit/fb626f0b438e012f9d00344573cb00853d9ac255))
* **common,react,nanoviews:** keep the list of a `Combobox` above the on-screen keyboard, and at the gap of the application in Safari 18: `--comboboxSizeRoom` is how high the room for it is, to cap it by in place of `100%` ([d5636bc](https://github.com/TrigenSoftware/b6x/commit/d5636bc52532a6a39852c7df425f64f8c67d0a15))

## [1.4.3](https://github.com/TrigenSoftware/b6x/compare/v1.4.2...v1.4.3) (2026-12-28)

### Bug Fixes

* **common,react,nanoviews:** keep the colors of a header and of a tab bar behind the bars of Safari 26 and 27 on an iPhone: a `Toaster` on the page, an empty one too, put the background of the page there ([ced29b5](https://github.com/TrigenSoftware/b6x/commit/ced29b51c5dc06b155a58e36472d6b426ef09455))
* **common,react,nanoviews:** start the time of a toast anew as its words change, so that new words are not gone before they are read ([793ed67](https://github.com/TrigenSoftware/b6x/commit/793ed67e8876d52aae3a8c44b6bb46581604211f))

## [1.4.2](https://github.com/TrigenSoftware/b6x/compare/v1.4.1...v1.4.2) (2026-12-28)

### Bug Fixes

* **common,react,nanoviews:** keep a `Tooltip` for 300 ms, and not 100, after the mouse has left its control, so that a slow one gets over the gap to it ([0df6762](https://github.com/TrigenSoftware/b6x/commit/0df6762a2f663fdc6c92dec767bade66fb3ba7e6))
* **common,react,nanoviews:** let what opens over the page from `start` or `end` of an `InputGroup` take a mouse and a finger: a `Dialog` there did not scroll, and a `Tooltip` went as the mouse came to it ([2313a6d](https://github.com/TrigenSoftware/b6x/commit/2313a6deea08482cc12f0ada413e87968160a19a))

## [1.4.1](https://github.com/TrigenSoftware/b6x/compare/v1.4.0...v1.4.1) (2026-12-28)

### Bug Fixes

* **common,react,nanoviews:** keep focus in a `Popover` at a press on its words or its padding, so that closing gives it back, and on an iPhone keep a tap at its edge from the link beside it ([2ef2a05](https://github.com/TrigenSoftware/b6x/commit/2ef2a05d5fa963ed47edef749d20f85db1c1856d))
* **common,react,nanoviews:** open the list of a `Combobox` on the side with the room that the on-screen keyboard leaves, and over a low field in Safari too ([02b8be0](https://github.com/TrigenSoftware/b6x/commit/02b8be06dd2851c4a14964c69f31d04e10044fb8))

## [1.4.0](https://github.com/TrigenSoftware/b6x/compare/v1.3.0...v1.4.0) (2026-12-27)

### Features

* **common,react,nanoviews:** let an `InputGroup` be the label of its field, by `as`, and leave focus in the field when the words beside it are pressed ([40f5c4c](https://github.com/TrigenSoftware/b6x/commit/40f5c4c8cea7da6eee2f1a2882df811e89525aa9))
* **react,nanoviews:** let the owner of a `Menu` open and close it, by `open` and `onOpenChange` in React and by the signal `$open` in Nanoviews ([a594307](https://github.com/TrigenSoftware/b6x/commit/a594307d3e3a0d4a0c5661a6a214473b2bf750fd))

### Bug Fixes

* **common,react,nanoviews:** call `onCancel` of a `Popover`, and so close a `Menu` or a `Combobox`, when a breakpoint hides its anchor, and keep the items of a low list from shrinking ([d0cb636](https://github.com/TrigenSoftware/b6x/commit/d0cb636e7b7d6e079fd06b53c26054cc1d0c19d5))
* **common,react,nanoviews:** keep words alone in `start` or `end` of a `Button` or an `InputGroup` apart from those beside them in Firefox, where a name was read as "Comments3" ([69fc90a](https://github.com/TrigenSoftware/b6x/commit/69fc90a66b4df0f41d9bc8272caf5f2c01c228e2))

## [1.3.0](https://github.com/TrigenSoftware/b6x/compare/v1.2.0...v1.3.0) (2026-12-26)

### Features

* **common,react,nanoviews:** add `DialogHeader`, which focus starts below, `DialogCloseButton`, which asks a `Dialog` to close as Escape does, and `startFocus` for one whose contents have changed ([2a31eca](https://github.com/TrigenSoftware/b6x/commit/2a31ecab05657fd9ea0cf615852d998a2ea77869))

### Bug Fixes

* **common,react,nanoviews:** hide every component by the native `hidden`, and give `hidden` and `style` of a `DatePicker` or a `FilePicker` to the whole, as its class ([4f2b143](https://github.com/TrigenSoftware/b6x/commit/4f2b14324ca14418daab36907b5bdee0b340fd74))
* **common,react,nanoviews:** keep a `Dialog` open while its owner prevents `onCancel`, however many times in a row it is asked to close by Escape or Back ([f75890d](https://github.com/TrigenSoftware/b6x/commit/f75890d1d418b92124535d50c938df0378c505a7))
* **nanoviews:** require `nanoviews` 2.1.3, whose types do not let a polymorphic component be called without the `as` it needs ([34def2e](https://github.com/TrigenSoftware/b6x/commit/34def2edbe14429b32e5f019520947696738a2e4))
* **nanoviews:** require `nanoviews` 2.1.5, which leaves the caret at the end of the text that a `Combobox` takes ([c04d32a](https://github.com/TrigenSoftware/b6x/commit/c04d32a974adcf7b12efe3d82215be3c4c146997))

## [1.2.0](https://github.com/TrigenSoftware/b6x/compare/v1.1.1...v1.2.0) (2026-12-26)

### Features

* **common,react,nanoviews:** add `FormRefusal`, which says what a field has refused, and the hook `useSecondPressGuard` ([97181fd](https://github.com/TrigenSoftware/b6x/commit/97181fdfd11fa364f394b528aa6fe1fe651cc5bd))

### Bug Fixes

* **common,react,nanoviews:** draw the focus ring of a `DatePicker` in Safari, and on an iPhone put back the page under a `Dialog` and keep the result of a `Form` clear of the keyboard ([30a6766](https://github.com/TrigenSoftware/b6x/commit/30a6766237e3f16a87f63cee0c1fb6728d2892b0))

## [1.1.1](https://github.com/TrigenSoftware/b6x/compare/v1.1.0...v1.1.1) (2026-12-25)

### Bug Fixes

* **common,react,nanoviews:** let the presses of a script through `guardSecondPress` ([c576675](https://github.com/TrigenSoftware/b6x/commit/c576675703b26a238da69ae09d7d5aaf84117dd4))

## [1.1.0](https://github.com/TrigenSoftware/b6x/compare/v1.0.0...v1.1.0) (2026-12-25)

### Features

* **common,react,nanoviews:** add `FormResult`, which says what has come of a submit ([4727779](https://github.com/TrigenSoftware/b6x/commit/47277791c22c6bde30cbcbcb924c8125e0e6bb60)), closes [#8](https://github.com/TrigenSoftware/b6x/issues/8)
* **common,react,nanoviews:** add `RangeInput`, `Toolbar` and `AudioPlayer`, the hooks `useFileUrl` and `useCheckboxGroupState`, and `guardSecondPress` ([ec96ac9](https://github.com/TrigenSoftware/b6x/commit/ec96ac9cae0bc0c288b7548927624c03f34d2f4e))
* **common,react,nanoviews:** take the whole binding of a field in `PasswordInput` ([3fdbcc6](https://github.com/TrigenSoftware/b6x/commit/3fdbcc6657f3e72025e1f91901b0372b619fe795)), closes [#11](https://github.com/TrigenSoftware/b6x/issues/11)

### Bug Fixes

* **common,react,nanoviews:** keep `VisuallyHidden` and the field of a `DatePicker` and a `FilePicker` unseen whatever the application writes, and hand on focus that its own press disables ([91c8938](https://github.com/TrigenSoftware/b6x/commit/91c8938b11c6ba28ee2ddc207c57b84eb40a7112))
* **common,react,nanoviews:** keep the hidden status of a `PasswordGroup` from stretching the page or the dialog around a scroller ([8d9a5a9](https://github.com/TrigenSoftware/b6x/commit/8d9a5a9b6ee28bf3c13c41eed29afe73d14d3e21)), closes [#10](https://github.com/TrigenSoftware/b6x/issues/10)
* **nanoviews:** require `nanoviews` 2.1.2, which keeps a half-typed date ([ed72d41](https://github.com/TrigenSoftware/b6x/commit/ed72d419b834e5c78ed4c40b18a628a4089ffd11))

## 1.0.0 (2026-12-24)

### Features

* **common,react,nanoviews:** add `Button` ([3d9fb7b](https://github.com/TrigenSoftware/b6x/commit/3d9fb7b335dd625fb271214cdb0b3b30168c6e7b))
* **common,react,nanoviews:** add `Carousel` to turn pages in a row with a finger, a wheel or the arrows ([9e7af8c](https://github.com/TrigenSoftware/b6x/commit/9e7af8cf20364c2320601280ff4761480505a07f))
* **common,react,nanoviews:** add `DateInput`, `DatePicker`, `Menu`, `Tooltip`, `Toaster`, `InfiniteScroll`, `SkipLink`, `Swap`, `Combobox`, `FileInput`, `FilePicker` and `Tabs` ([b8f283c](https://github.com/TrigenSoftware/b6x/commit/b8f283ce11bdd7e1146deb16935d613430a2eef4))
* **common,react,nanoviews:** add `Dialog` ([36442cc](https://github.com/TrigenSoftware/b6x/commit/36442ccc5414b306313e92b5ec7c8ddd29eaa288))
* **common,react,nanoviews:** add `DialogHandle` to pull a `Dialog` away with a finger ([674a685](https://github.com/TrigenSoftware/b6x/commit/674a685c0344b2331742e5774707ba5af8745287))
* **common,react,nanoviews:** add `Form` ([0aa7512](https://github.com/TrigenSoftware/b6x/commit/0aa7512c2fff766e0a6ebdc3d250f56bdc80f3b3))
* **common,react,nanoviews:** add `InputGroup` ([5645163](https://github.com/TrigenSoftware/b6x/commit/56451639ef5263a435b6bd6314947e6b49b7f70f))
* **common,react,nanoviews:** add `invalid` to `FormField` and `FormFieldset`, and make their `id` optional ([8829bd0](https://github.com/TrigenSoftware/b6x/commit/8829bd01fa7ebace957ff9cd5cac6b8d87ec6277))
* **common,react,nanoviews:** add `PasswordGroup` ([94f0fae](https://github.com/TrigenSoftware/b6x/commit/94f0faed8f1f21c0e06499792d19024b5abba408))
* **common,react,nanoviews:** add `Popover` ([a068c62](https://github.com/TrigenSoftware/b6x/commit/a068c6220590277fccde79c4af602f5fba1a7516))
* **common,react,nanoviews:** add `PullToRefresh` to refresh a page with a pull from its top ([40bcd36](https://github.com/TrigenSoftware/b6x/commit/40bcd36f2b770e8a6a03d10e2ac224b2c133103d))
* **common,react,nanoviews:** add `Select` ([ddeca82](https://github.com/TrigenSoftware/b6x/commit/ddeca82b73ae28ec593f7f33dc2321bc1538c2bc))
* **common,react,nanoviews:** add `TextInput`, `TextArea`, `Checkbox` and `Radio` ([a76084b](https://github.com/TrigenSoftware/b6x/commit/a76084b8e2d715b1228a7cdffb8b219d16a7b588))
* **common,react,nanoviews:** add `VisuallyHidden` and `Status` ([b853e9f](https://github.com/TrigenSoftware/b6x/commit/b853e9f5370841c8c3512265ebc4c67573b64dc0))
* **common,react,nanoviews:** add `ZoomArea` to zoom a picture and move it with a finger, a mouse or the keys ([52e0a9d](https://github.com/TrigenSoftware/b6x/commit/52e0a9dbead7072a1dc8dbb44863ffe090818503))
* **common,react,nanoviews:** choose where focus starts in `Dialog` by touch, `aria-busy` and the checked radio ([e7dc6c5](https://github.com/TrigenSoftware/b6x/commit/e7dc6c5f6c9fe0d8bb8559aff2c6977507fa96a7))
* **common,react,nanoviews:** hear a finger held on an element with `useLongPress` and `onLongPress` ([2431b2f](https://github.com/TrigenSoftware/b6x/commit/2431b2f90c7fd39d2712327e33a568b7b971837d))
* **common,react,nanoviews:** let `onCancel` of a `Popover` stop a tap outside, and hold `PullToRefresh` while it is `refreshing` ([c48f67b](https://github.com/TrigenSoftware/b6x/commit/c48f67b3a8d84e1ea55ba3018b1eaf2333019b38))
* **react:** add `useTextState`, `useNumberState`, `useCheckboxState` and `useRadioState` ([722e1be](https://github.com/TrigenSoftware/b6x/commit/722e1bedc30c82586090219a767d93ba7e1bff05))

### Bug Fixes

* **common,react,nanoviews:** hand focus on at the end of an `InfiniteScroll`, open a `Combobox` by a button with the keyboard down, and keep a `Form` from a server `inert` until it hydrates ([eb20fba](https://github.com/TrigenSoftware/b6x/commit/eb20fbabec5a00158f0715e6dae846476823fea5))
* **common,react,nanoviews:** keep `Popover` open in a `Dialog` at a press in it ([acf6753](https://github.com/TrigenSoftware/b6x/commit/acf6753ba228033bd58baa22bb4dccba2adb3c20))
* **common,react,nanoviews:** keep a wide `Popover` in the window and give focus back when what had it has gone ([6ff2a10](https://github.com/TrigenSoftware/b6x/commit/6ff2a106484879e8b82518eb79690b05d3abec92))
* **common,react,nanoviews:** put back the page and raise no on-screen keyboard as `Dialog` or `Popover` closes ([4291594](https://github.com/TrigenSoftware/b6x/commit/4291594c815fedf8b9bd81ea58a88bc53799a146))
* **common,react,nanoviews:** send a `Dialog` on down as it leaves after a pull ([646487d](https://github.com/TrigenSoftware/b6x/commit/646487d116dc89b65eb5cd3469008bc1a67b3cbc))
* **common:** keep a closed `Dialog` from coming back with `allow-discrete` ([8791f61](https://github.com/TrigenSoftware/b6x/commit/8791f61fd651b485e29662d96c4bcf56340fa370))
* **nanoviews:** require `nanoviews` 1.2.1, which puts a refused control back to its signal ([deb3fcc](https://github.com/TrigenSoftware/b6x/commit/deb3fcc3cfcdef1a84f776affb1be194efc870cb))
* **nanoviews:** require `nanoviews` 1.2.2, which checks the props of a polymorphic component in `as` ([8f02c80](https://github.com/TrigenSoftware/b6x/commit/8f02c8015288186141e8d2f0f16afad8225380a5))
* **nanoviews:** require `nanoviews` 2.0.0, which takes a list in `ref` ([149a7b8](https://github.com/TrigenSoftware/b6x/commit/149a7b8f55f70242982e1088f1afebe3577ad796))
* **react:** hear a pull of a `Dialog` with a `DialogHandle` from its first frame ([b91d8db](https://github.com/TrigenSoftware/b6x/commit/b91d8db5ba83b21a7f778331dd8ce9c7a0cf6e93))
