# Changelog

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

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
