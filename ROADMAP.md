# Roadmap

The components that b6x has, and those that may come, the most needed first. One is checked once it is in both packages, with its stories and specs. What each does is in the [README](README.md#components), and what belongs in the base at all is in [AGENTS.md](AGENTS.md#what-is-base).

## Components

- [x] `Button`
- [x] `TextInput`
- [x] `TextArea`
- [x] `Select`
- [x] `InputGroup`
- [x] `PasswordGroup`
- [x] `Checkbox`
- [x] `Radio`
- [x] `VisuallyHidden`
- [x] `Status`
- [x] `Form` and its parts
- [x] `Dialog` and `DialogHandle`
- [x] `Popover`
- [x] `PullToRefresh`
- [x] `Carousel`
- [x] `ZoomArea`
- [ ] `Menu`: the actions of a button, in a `Popover`. The arrows, Home and End go through them, and a choice closes it and gives focus back to the button.
- [ ] `Tooltip`: a few words at a control, after a moment under a mouse and at once with a keyboard. Escape hides it and leaves the dialog around it open.
- [ ] `Toaster`: messages over the page, such as "Saved". It is in the page before the first of them, so that a screen reader says it, and a finger flicks one away.
- [ ] `InfiniteScroll`: the end of a list, which asks for the next page as it comes near, once for each page, and after a failure only at a press.
- [ ] `SkipLink`: the first stop of Tab, seen only in focus, which leads past the header to the contents of the page.
- [ ] `Swap`: contents and what stands in for them while they load, in one place, so that nothing jumps as they come.
- [ ] `Combobox`: a field that suggests as a person types. The arrows go through the list, and focus stays in the field.
- [ ] `DateInput`: a day or a time, the native field. `TextInput` leaves it out, as read-only does not hold it while it is `busy`.
- [ ] `FileInput`: files that a person chooses or drops. One too large is refused at once, and the one before it stays.
- [ ] `Tabs`: parts of a page that take turns in one place. The arrows go from tab to tab, and Tab goes on into the contents.

## Hooks of React

- [x] `useId`
- [x] `useTextState`
- [x] `useNumberState`
- [x] `useCheckboxState`
- [x] `useRadioState`
- [ ] `useLongPress`: a finger held on something, such as a card to select it, where a phone would open a preview or a menu of its own.
