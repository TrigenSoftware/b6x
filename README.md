# b6x

[![ESM-only package][package]][package-url]
[![Build status][build]][build-url]
[![Coverage status][coverage]][coverage-url]

[package]: https://img.shields.io/badge/package-ESM--only-ffe536.svg
[package-url]: https://nodejs.org/api/esm.html

[build]: https://img.shields.io/github/actions/workflow/status/TrigenSoftware/b6x/tests.yml?branch=main
[build-url]: https://github.com/TrigenSoftware/b6x/actions

[coverage]: https://img.shields.io/codecov/c/github/TrigenSoftware/b6x.svg
[coverage-url]: https://app.codecov.io/gh/TrigenSoftware/b6x

b6x, short for "basics", is a set of styleless base UI components for React and Nanoviews. A component brings its markup, behavior, accessibility and only the styles it needs to work. The look is up to the application.

> [!NOTE]
> Work in progress: the components are coming one by one, and their API may change.

## Packages

| Package | Description | Version |
|---------|-------------|---------|
| [`@b6x/common`](packages/common#readme) | Framework-agnostic code and styles shared by the components. | [![NPM version][common-npm]][common-npm-url] |
| [`@b6x/react`](packages/react#readme) | Components for React. | [![NPM version][react-npm]][react-npm-url] |
| [`@b6x/nanoviews`](packages/nanoviews#readme) | Components for [Nanoviews](https://github.com/TrigenSoftware/nanoviews). | [![NPM version][nanoviews-npm]][nanoviews-npm-url] |

<!-- common -->

[common-npm]: https://img.shields.io/npm/v/%40b6x%2Fcommon.svg
[common-npm-url]: https://www.npmjs.com/package/@b6x/common

<!-- react -->

[react-npm]: https://img.shields.io/npm/v/%40b6x%2Freact.svg
[react-npm-url]: https://www.npmjs.com/package/@b6x/react

<!-- nanoviews -->

[nanoviews-npm]: https://img.shields.io/npm/v/%40b6x%2Fnanoviews.svg
[nanoviews-npm-url]: https://www.npmjs.com/package/@b6x/nanoviews

## Components

| Component | Description |
|-----------|-------------|
| `Button` | A button, or with `as` a link styled as one, with `start` and `end` slots and a `busy` state that keeps focus and refuses a press. |
| `TextInput` | A line of text or a number. While `busy` it is read-only and keeps focus. |
| `TextArea` | Lines of text. While `busy` it is read-only and keeps focus. |
| `Select` | One option of a list that a press opens: the native `<select>`. While `busy` it keeps focus and refuses a press and the keys that would change it or open its list. |
| `Combobox` | A field that suggests from a list as a person types: a `ComboboxInput`, and a `ComboboxPopover` with a `ComboboxList` of `ComboboxOption`s. The arrows go through them while focus stays in the field, and Enter takes the highlighted one, or sends what is typed. |
| `DateInput` | A day, a time or both, typed in or chosen in a calendar: the native field. While `busy` it keeps focus and refuses a press and the keys that would change it or open its calendar. |
| `DatePicker` | A day in the application's own words, such as "Today", for one that is nearly always the day it starts on. The native field lies over them unseen: a press, Enter or Space opens the calendar of the system, and the arrows move the day. |
| `FileInput` | Files that a person chooses or drops: the native field. One that is too large, or is dropped and is not in `accept`, is refused at once, and the one before it stays. While `busy` it keeps focus and refuses a press and a drop. |
| `FilePicker` | The same in the application's own words and look, such as a zone that a photo is dropped on. The native field lies over them unseen, so that all of it is pressed and takes a drop. |
| `InputGroup` | A control with something laid over its edges, in `start` and `end`: a press on an icon lands in the control, and a button takes its own and leaves focus in the control. |
| `PasswordGroup` | A password that its toggle shows and hides, with `PasswordInput` and `PasswordToggle` in it. A press of the toggle is announced and leaves focus in the input, and the password hides again as its form is submitted. |
| `Checkbox` | A checkbox, which may be mixed, with `Indeterminate` in `checked`: React imports it from the entry of the component, Nanoviews from `nanoviews`. While `busy` it keeps focus and refuses a press. |
| `Radio` | A radio of the group its `name` makes. While `busy` it keeps focus and refuses a press. |
| `VisuallyHidden` | Words for assistive technologies alone, or with `as` a label or a heading that is heard and not seen. With `inline` they go on from the visible words before them: "Next" and ", 2 plants". |
| `Status` | A message announced as it comes, without moving focus, such as "Saving…". It is in the page before its message, so that a message it comes with is heard too. |
| `SkipLink` | The first stop of Tab: a link past the header of every page to the contents of this one. It is out of sight until it takes focus. |
| `Form` | A form, and the parts that join a control to its label, its hint and its message: `FormField`, `FormFieldset`, `FormLabel`, `FormControl`, `FormButton`, `FormHint` and `FormMessage`. While the form is `busy` it refuses another submit, and so are its controls and buttons. |
| `Dialog` | A modal dialog, the native `<dialog>` with its `open` in the hands of its owner. The page behind it is out of reach and does not scroll, focus goes back to what opened it, and it waits for its way out. With a `DialogHandle` in it a finger pulls it away. |
| `Popover` | What opens over the page at a control and leaves the page in reach, such as a filter or the actions of a row: the native popover with its `open` in the hands of its owner. It stands at its `anchor`, tells when it is asked to close, gives focus back, and waits for its way out. |
| `Menu` | The actions of a button: a `MenuTrigger`, and a `MenuList` of `MenuItem`s that it opens at the button. The arrows, Home and End go through them, and a choice closes it, with focus back on the button. |
| `Tooltip` | A few words over the page at a control, such as the name of a button with an icon alone: as a mouse rests on it, and at once as the keyboard moves focus to it. Escape hides them alone. |
| `Toaster` | Where the messages that come over the page by themselves stand, such as "Saved". A `Toast` in it is read as it comes, leaves by itself after its time or at a press of a `ToastButton`, and a finger flicks it aside. |
| `Tabs` | Parts of a page that take turns in one place: a `TabList` of `Tab`s, and a `TabPanel` for each. The arrows go from tab to tab and select the one they come to, and Tab goes on into its panel. |
| `Swap` | Contents and a `SwapPlaceholder`, which stands in for them while they load, in one place as large as the larger of the two, so that nothing under them jumps as they come. |
| `InfiniteScroll` | The end of a list that comes a page at a time: asks for the next one as it comes near, once for each. |
| `PullToRefresh` | Where the page shows that a finger pulls it down from its very top, to refresh it in place of the browser's own pull, which loads the document anew. It gives the progress of the pull, and the application draws it. |
| `Carousel` | Pages in a row, one in view, that a finger, a wheel, the arrows or Tab turn: a scroll of the browser with its `index` in the hands of its owner. One swipe is one page. |
| `ZoomArea` | A picture that a person looks at closer. Two fingers, a double press, + and - zoom it, and a finger, a mouse or the arrows move it. |

The controls keep the native look of the browser until the application draws its own, `appearance: none` included. An arrow of its own for a `Select` goes over it in the `end` of an `InputGroup`, and a press on it opens the list.

`busy` alone is not heard everywhere: on macOS, iOS and Android a change in the state of the control in focus reaches no screen reader. So a form says what it waits for in a `Status`. One that is heard and not seen is a `VisuallyHidden` with the `Status` in `as`:

```tsx
<VisuallyHidden as={Status}>{saving && 'Saving…'}</VisuallyHidden>
```

For React there are also [hooks](https://github.com/TrigenSoftware/b6x/tree/main/packages/react#hooks) that hold the state of a control. In Nanoviews a signal in `value` or `checked` does it. A behavior for an element of the application's own, such as a [long press](#a-long-press), is a hook in React and a [custom event](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews#custom-events), a prop of any element, in Nanoviews.

### SkipLink

It stands first in the page, and leads to a place that takes focus:

```tsx
<SkipLink
  className='skip'
  href='#main'
>
  Skip to content
</SkipLink>
<Header/>
<main
  id='main'
  tabIndex={-1}
>
  {contents}
</main>
```

- In focus it comes over what is there and moves nothing. The application says where it stands and how it looks: `.skip { inset: 8px auto auto 8px }`.
- A press moves focus and brings the place to the top of the window, but not its address: Back leads to the page before. A place with no `tabIndex` is left to the browser, and has its address.

### Form

A `FormField` joins one control to its words, and a `FormFieldset` does it for a few controls that answer one question. `FormControl` renders the control given in `as`, and `FormButton` the button:

```tsx
<Form
  busy={saving}
  onSubmit={onSubmit}
>
  <FormField invalid={Boolean(error)}>
    <FormLabel>Email</FormLabel>
    <FormControl
      as={TextInput}
      type='email'
    />
    <FormHint>Only to sign in</FormHint>
    <FormMessage>{error}</FormMessage>
  </FormField>
  <FormFieldset>
    <legend>Letters</legend>
    <label><FormControl as={Checkbox}/> News</label>
    <FormMessage/>
  </FormFieldset>
  <Button onClick={onCancel}>Cancel</Button>
  <FormButton
    as={Button}
    type='submit'
  >
    Save
  </FormButton>
  <VisuallyHidden as={Status}>{saving && 'Saving…'}</VisuallyHidden>
</Form>
```

- Only `FormControl` and `FormButton` are busy with the form. A button that stays live, such as Cancel, is a plain `Button`.
- The parts find each other by the `id` of their field or fieldset, which makes one when it is given none. That of a `FormField` is the id of its control, so it has one `FormControl`. Another control beside it, such as the code of a country, is a plain one with a name of its own.
- Render `FormMessage` without a message too: it is announced as it comes when its place is in the page before it. Empty, it takes no room.
- A part stands anywhere in its field, in an `InputGroup` too. A button there that changes the field, such as Clear, is a `FormButton`.
- More words for a control, such as the rules of a password, go in its own `aria-describedby`, and are read after the hint and the message.
- The base checks no value: `invalid` of a `FormField` or a `FormFieldset` comes from the application or its form library, and makes each control in it `aria-invalid`, by which a stylesheet marks the field: `.field:has([aria-invalid=true])`. A control's own `aria-invalid` wins, such as `false` on a choice that the message is not about.
- Say `invalid={false}` too, while nothing is wrong: left to itself, Chrome tells a screen reader that an empty `required` select, checkbox or radio is invalid before anyone has touched it.
- A `FormField` in a `FormFieldset` adds to it: its control is described by the field, and then by the fieldset, and is invalid as the fieldset is, unless the field has an `invalid` of its own.

### PasswordGroup

The group takes what is about it as a whole, as from a `FormControl`, and its input takes the rest:

```tsx
<FormField invalid={Boolean(error)}>
  <FormLabel>Password</FormLabel>
  <FormControl
    as={PasswordGroup}
    shownLabel='Your password is visible'
    hiddenLabel='Your password is hidden'
    toggle={(
      <PasswordToggle
        showText='Show'
        hideText='Hide'
        showLabel='Show password'
        hideLabel='Hide password'
      />
    )}
    onBlur={onCheck}
  >
    <PasswordInput
      name='password'
      autoComplete='current-password'
      value={password}
      onChange={onChange}
    />
  </FormControl>
  <FormMessage>{error}</FormMessage>
</FormField>
```

- The room for the toggle is a padding of the input, as in an `InputGroup`.
- `onBlur` of the group is called as focus leaves it, and not as it goes from the input to the toggle.
- Where a page has two passwords, their toggles have names of their own: "Show current password", "Show new password".

### DatePicker

Its children are the day in words, and the application writes them from the same day that it gives to the field:

```tsx
<DatePicker
  className={styles.day}
  value={day}
  max={today}
  onChange={event => setDay(event.target.value || today)}
  aria-label='Watered on'
>
  <time dateTime={day}>{day === today ? 'Today' : format(day)}</time>
</DatePicker>
```

- The class goes to the whole, and everything else to the field. All of the whole is pressed, its padding too.
- The arrows move the day by one, and up and down by a week, never past `min` and `max`.
- Where the calendar has a way to empty the field, such as Reset on an iPhone, the value comes as `''`: here it is the day it starts on again.
- The calendar of a phone lets a day outside `min` and `max` be chosen, so the application checks the day.
- A screen reader says the name of the field and its day. To say it in the same words, name it by them with `aria-labelledby`.

### FilePicker

Its children are the words of the application, and all but the words is as in a `FileInput`:

```tsx
<FilePicker
  className={styles.photo}
  accept='image/*'
  maxSize={5_000_000}
  onChange={event => setPhoto(event.target.files?.[0])}
  onRefuse={() => setRefused(true)}
>
  {photo ? photo.name : 'Choose a photo, or drop it here'}
</FilePicker>
```

- `onRefuse` is told of the files over `maxSize`, and of those dropped that are not in `accept`, which only the window of the system looks at. What was chosen before stays, and `onChange` hears of nothing. The application says why.
- With `multiple` the files that fit are taken. A choice takes the place of the one before it, and to add to it the application keeps the files itself: `setPhotos([...photos, ...event.target.files!])`.
- A file chosen again is a change too, so to let go of one the application drops its own: `setPhoto(undefined)`. Where the form sends the field as it is, it empties the field too: `ref.current.value = ''`.
- While files are over it the field is `[data-dragover]`: `.photo:has([data-dragover])`.
- The class goes to the whole, and everything else to the field. The words follow the label in its name. Nothing in it is pressed but the field, so a button, such as Remove, stands beside it.
- A button or an item of a menu opens a `FileInput` that is `hidden`, by `ref.current.click()`.

### Dialog

Its owner opens and closes it with `open`. `onCancel` says that it is asked to close, by Escape for one, and may prevent it. `onClose` says that it has closed, whoever closed it:

```tsx
<Dialog
  className={styles.dialog}
  open={open}
  onClose={() => setOpen(false)}
  aria-labelledby='add-title'
>
  <h2 id='add-title'>Add a plant</h2>
</Dialog>
```

`closedby`, or `closedBy` in Nanoviews, is what closes it besides its owner: with `closerequest`, the default, Escape and the back gesture, with `any` a press on the backdrop too, and with `none` nothing, as while a save is in flight.

Its motion is the application's. A dialog leaves while it is still open, with `data-hiding`, and closes once the transitions and the animations which that starts have run:

```css
.dialog,
.dialog::backdrop {
  transition: opacity 200ms;
}

.dialog[data-hiding],
.dialog[data-hiding]::backdrop {
  opacity: 0;
}

@starting-style {
  .dialog[open],
  .dialog[open]::backdrop {
    opacity: 0;
  }
}
```

- What it shows stays until `onClose`: cleared together with `open`, it would go from a dialog still in sight.
- The dialog starts focus by itself: on the first control, which in a group of radios is the checked one, and under a finger on the dialog, so that a field does not raise the on-screen keyboard. `autoFocus` starts it on another control, or on the dialog with a mouse and keys too. A field in a dialog takes none: under a finger the keyboard would come with it.
- As it closes, focus goes back to what opened it. Under a finger a field does not get it back, as the keyboard would come again: the dialog around takes it, if there is one.
- A close button goes last in the dialog, or focus would start on it.
- A part that is still loading is `aria-busy`: focus waits on the dialog for what it starts with, and does not go to a control below it.
- A question that waits for an answer is the same dialog with `role='alertdialog'`, and its text in `aria-describedby`.
- The page keeps the room of the scrollbar that goes. What is fixed to its right edge keeps it with `margin-right: var(--dialogSizeScrollbar, 0)`.
- Safari on an iPhone moves the page for a field that the on-screen keyboard would cover, and the dialog puts it back as it leaves. What scrolls the page goes to `onClose`: a smooth scroll already under way would stop.

A sheet of a phone is the same dialog with a `DialogHandle` in it. A finger pulls it down, by the handle or by anything else in it, and a far pull or a flick asks it to close, as Escape does:

```tsx
<Dialog
  className={styles.sheet}
  open={open}
  onClose={() => setOpen(false)}
  aria-labelledby='care-title'
>
  <DialogHandle className={styles.handle}/>
  <h2 id='care-title'>Basil</h2>
  <Button onClick={() => setOpen(false)}>Close</Button>
</Dialog>
```

```css
.sheet {
  transition: translate 300ms;
}

.sheet[data-hiding] {
  translate: 0 100%;
}

@media (width >= 600px) {
  .handle {
    display: none;
  }
}
```

- The pull is the `translate` of the dialog. With a motion of `translate` it goes on from where the finger left it, away or back.
- Pulled away it leaves with `data-hiding=pulled`, and goes on down by itself, whatever way out the application draws. So a dialog that fades at a press keeps from that here: `[data-hiding=pulled] { opacity: 1 }`.
- While the handle is hidden, as here on a wide screen, the dialog is not pulled.
- What takes the finger itself keeps it: a list that still scrolls up, a slider, text that is being selected, a map with `touch-action: none`. The handle always pulls.
- Not everyone can drag, so the dialog has a button that closes it too.

### Popover

`anchor` is what it stands by, usually the button that opens it. Its owner alone opens and closes it: `onCancel` says that it is asked to close, by Escape, the back gesture, a press outside or focus that goes outside:

```tsx
<Button
  ref={buttonRef}
  onClick={() => setOpen(!open)}
  aria-expanded={open}
>
  Filter
</Button>
<Popover
  className={styles.popover}
  open={open}
  anchor={buttonRef}
  onCancel={() => setOpen(false)}
  role='group'
  aria-label='Filter'
/>
```

In Nanoviews `anchor` is a signal, and the same signal is the `ref` of the button.

It stands under its anchor, from the start of it. Where the window has no room, it goes over the anchor, or from the end of it, or to the middle when it is too wide for either. Another place is the application's, by `position-area`, and so are the gap and the width:

```css
.popover {
  inset-block: 8px;
  inline-size: max-content;
  max-inline-size: 320px;
}
```

- `position-area` puts it anywhere, in a class or in `style`, and it turns over from there: `block-start` is over its anchor, in the middle of it, and `inline-end span-block-end` is beside it. It may change in a `@media`.
- The gap is on both sides, as the popover may go over its anchor. It is an `inset` and not a `margin`: a browser that has no anchor positioning, such as Safari 18, leaves the popover in the middle of the window, and a margin would take it to the edge.
- With `max-content` it goes where its words have room. Without it the browser makes it narrower first, and wraps them.

Its motion is the application's too. The way out is under `[data-hiding]`, as that of a dialog, and the way in is an animation:

```css
.popover {
  animation: fade-in 200ms;
}

.popover[data-hiding] {
  opacity: 0;
  transition: opacity 200ms;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
```

A way in by `@starting-style` plays twice in Safari 27, which starts it again at the end of any transition of an element that turns over at the edge of the window.

- What it shows stays until `onClose`, which comes after its way out: cleared together with `open`, it would go from a popover still in sight.
- Focus stays where it is as it opens, unless a control in it has `autoFocus`.
- As it closes, focus that is in it goes back to what had it, or else to the anchor. Under a finger a field does not get it, as the on-screen keyboard would come with it. Where the person goes on typing, as after an emoji, the application gives focus to the field itself.
- Put it right after its button in the page, so that Tab goes from the button into it.
- With no `onCancel` nothing asks to close it, and Escape is left to a dialog around it.
- The page stays in reach, so a press outside also presses what is there, such as a link. Under a finger `event.preventDefault()` in `onCancel` stops that: the tap closes the popover and does nothing else.
- Its role and its name are the application's: what is in it decides them.

### Menu

A `Menu` joins a button to its list, and opens and closes by itself. `MenuTrigger` renders the button given in `as`, and `MenuList` is a `Popover`, whose place, gap and motion are the application's in the same way:

```tsx
<Menu>
  <MenuTrigger as={Button}>Basil</MenuTrigger>
  <MenuList className={styles.menu}>
    <MenuItem onClick={onWater}>Water</MenuItem>
    <MenuItem
      as='a'
      href='/plants/basil'
    >
      Open
    </MenuItem>
    <hr/>
    <MenuItem onClick={() => setAsked(true)}>Delete</MenuItem>
  </MenuList>
</Menu>
```

- A tap outside closes it and does nothing else, as in the menus of a phone: a link or a button under the finger is not pressed. With a mouse the same click presses it too.
- A choice is an item with `role='menuitemradio'` and `aria-checked`, and the application draws it under `[aria-checked=true]`. A menu of choices alone opens on the chosen one.
- An item whose `onClick` prevents the default leaves the menu open, as one with `role='menuitemcheckbox'` may, where a few are chosen.
- Items with a name of their own stand in an element with `role='group'` and an `aria-label`, and a line between items is an `<hr>`.
- A long menu takes a `max-block-size`, and scrolls.
- While its items are on their way, the list is `aria-busy` with "Loading…" in it, and a `Status` says so. Focus waits on the list, and the arrow down goes to the items as they come.
- An item that takes the button away too, such as Delete in a row of a list, gives focus to what stays.

### Combobox

The text and the options are the application's: it finds those that match, in what it has or on a server, and says with the press of one what a choice does. The list opens as a person types, at a press on the field and by the arrows, and closes with a choice:

```tsx
<Combobox>
  <ComboboxInput
    value={text}
    onChange={event => setText(event.target.value)}
    aria-label='Plant'
  />
  {plants.length > 0 && (
    <ComboboxPopover className={styles.plants}>
      <ComboboxList aria-label='Plants'>
        {plants.map(plant => (
          <ComboboxOption
            key={plant}
            onClick={() => setText(plant)}
          >
            {plant}
          </ComboboxOption>
        ))}
      </ComboboxList>
    </ComboboxPopover>
  )}
</Combobox>
```

The highlighted option is `aria-selected`, and the application draws it. The popover is as wide as the field or wider, fits in the window, and scrolls:

```css
.plants {
  max-block-size: min(300px, 100%);
}

.plants [aria-selected=true] {
  background: #eee;
}
```

- In a form the field is `<FormControl as={ComboboxInput}/>`.
- With `autoHighlight` the first option is highlighted by itself, and Enter takes it: for a field whose value comes from the list alone. Without it any text will do, and Enter sends it until a person goes to an option.
- The popover is rendered while there is something to show, and that may be words too: a `Status` beside the list, such as "Searching…", or in place of it, such as "Nothing found".
- While its options are those of the former text, the list is `aria-busy`. None is highlighted by itself then, and with `autoHighlight` Enter waits for the new ones.
- Options with a name of their own stand in an element with `role='group'` and an `aria-label`.
- An option whose `onClick` prevents the default leaves the list open, as where a few are chosen.
- A button of the application's opens the list as a person would: it gives focus to the field and calls `click()` of it.

### Tooltip

`anchor` is the control that it is about, as that of a `Popover` is, and its children are the words:

```tsx
<Button
  ref={moreRef}
  aria-label='More actions'
>
  <MoreIcon/>
</Button>
<Tooltip
  className={styles.tooltip}
  anchor={moreRef}
>
  More actions
</Tooltip>
```

It stands under the control, in the middle of it, and where the window has no room, over it or beside it. Another place, the gap and the motion are the application's, as those of a `Popover`:

```css
.tooltip {
  inset: 8px;
}
```

- It is seen and not heard: the control has a name of its own, and what the tooltip adds to that goes to the control's `aria-description`.
- A finger sees none. What a person cannot do without stands in the page.
- `delay` is how long a mouse rests on the control first, 300 milliseconds by default. From one control to the next there is no wait.
- Put it right after its control, in the same dialog if it is in one.
- A browser that has no anchor positioning, such as Safari 18, shows none.

### Toaster

Render it once, near the end of the page, with a name and without any toast too: what comes into it later is read by a screen reader. The list of the messages is the application's, and each leaves it in `onClose`:

```tsx
<Toaster
  className={styles.toaster}
  aria-label='Messages'
  duration={5000}
>
  {messages.map(({ id, text, undo }) => (
    <Toast
      key={id}
      className={styles.toast}
      duration={undo ? Infinity : undefined}
      onClose={() => remove(id)}
    >
      {text}
      {undo && (
        <ToastButton
          as={Button}
          onClick={undo}
        >
          Undo
        </ToastButton>
      )}
      <ToastButton
        as={Button}
        aria-label='Close'
      >
        <CloseIcon/>
      </ToastButton>
    </Toast>
  ))}
</Toaster>
```

- `duration` is how long the toasts stay, in milliseconds, and a `Toast` may have one of its own. A mouse or focus in any of the toasts holds them all, and so does a page that nobody sees; after that the time starts anew.
- With `Infinity`, or with no `duration` at all, a toast stays until a person sends it away. That is for one with something to press or with bad news: not everyone reads or gets to a button in time.
- A `ToastButton` sends its toast away as it is pressed, unless its `onClick` prevents that. Focus stays where it was, in a field too. From the keyboard it goes on to the next toast, and from the last one back to where it came from.
- A toast with `role='alert'` breaks into what a screen reader is reading. The others wait for the end of it.
- A dialog puts the page out of reach, the toasts of the page with it. One that has something to say while it is open has a `Toaster` in it.

Where they stand, in what order and how many of them are seen on a phone is the application's, and so is the motion. A toast stays in its place with `data-hiding` for as long as the transitions on that run. After a finger it is `left` or `right`, and the toast goes on that way by itself:

```css
.toaster {
  inset-block: auto 16px;
}

.toast {
  transition: opacity 200ms, translate 200ms;
}

.toast[data-hiding] {
  opacity: 0;
}

@starting-style {
  .toast {
    opacity: 0;
    translate: 0 16px;
  }
}
```

### Tabs

The tab that is selected is in the hands of the application, which may keep it in the address:

```tsx
<Tabs
  value={tab}
  onSelect={setTab}
>
  <TabList
    className={styles.tabs}
    aria-label='Basil'
  >
    <Tab value='notes'>Notes</Tab>
    <Tab
      value='photos'
      end={count}
    >
      Photos
    </Tab>
  </TabList>
  <TabPanel value='notes'>
    <TextArea aria-label='Notes'/>
  </TabPanel>
  <TabPanel value='photos'>
    {tab === 'photos' && <Photos/>}
  </TabPanel>
</Tabs>
```

- The panels that are not selected stay in the page, hidden, with what was done in them. What is to come only with its tab, such as `Photos` above, is rendered under a condition.
- The application draws the selected tab under `[aria-selected=true]`, and lets a row that is too long scroll: `.tabs { display: flex; overflow-x: auto }`. A tab cut at the edge of the row comes into sight whole as it is pressed. `scroll-margin-inline` of the tabs shows some of the next one too, and `scroll-behavior` of the row makes it smooth.
- With `aria-orientation='vertical'` the tabs are a column, and the arrows up and down go through them.
- The Tab key goes from the tab to the panel itself, as there may be nothing in it to focus. With `tabIndex={-1}` it goes on to what there is.
- Links from page to page are no tabs, however they look, but a `<nav>`, and a choice that shows the same in another way, such as a list or a grid, is a group of `Radio`s.

### Swap

The contents come over what stands in for them, and what is under both stays where it is:

```tsx
<Swap className={styles.plants}>
  <SwapPlaceholder className={styles.shape}>
    <PlantsSkeleton/>
  </SwapPlaceholder>
  {plants && <Plants plants={plants}/>}
</Swap>
```

- The placeholder is seen while there is nothing after it, and then keeps its room, unseen and out of reach, so give it the usual size of what comes. Only the contents stand under a condition: a placeholder that takes turns with them would be gone with its room, and the types refuse it.
- The contents are one element. A smaller one, such as the words that nothing could come, fills the room, or stands where the application puts it: `.plants { align-items: center }`.
- An endless motion in the placeholder goes on unseen. One of `opacity` or `transform` costs nothing there, and any other is to be stopped with the selector below.

The stylesheet alone tells which of the two is seen, and the application fades one into the other with it:

```css
.plants > * {
  transition: opacity 0.2s, visibility 0.2s;

  @starting-style {
    opacity: 0;
  }
}

/* While React streams the contents from the server, a `<template>` stands in their place */
.plants > .shape:has(+ :not(template)) {
  opacity: 0;
}
```

### InfiniteScroll

It stands at the end of the list, while there are pages left, with what a person sees who gets there first:

```tsx
{error && (
  <Button onClick={loadNext}>Try again</Button>
)}
{hasNext && !error && (
  <InfiniteScroll
    loading={loading}
    onLoadMore={loadNext}
  >
    <Status>
      {loading && 'Loading more…'}
    </Status>
  </InfiniteScroll>
)}
```

- It asks for no page while one is `loading`, and once that has come, for the next one if the end is still near.
- After a failure it gives way to a button: left in the page it would ask again and again.
- `ahead` is how far under the foot of the window the end is as it asks, in heights of the window: 0.5 by default. In a box that scrolls, such as a dialog, it is the foot of that. Safari 18 asks there as the end is seen.

### PullToRefresh

It goes where the pull shows, at the top of the page or over it. `onRefresh` is called as the finger lets go far enough down, and `refreshing` holds the pull there until the answer:

```tsx
<PullToRefresh
  className={styles.pull}
  refreshing={refreshing}
  onRefresh={refetch}
>
  {refreshing ? <Spinner/> : <ArrowIcon/>}
</PullToRefresh>
```

The application draws the pull. `--pullToRefreshProgress` is 0 at rest and 1 where letting go refreshes, and further down it goes on, ever slower. While the finger is down there is `data-pulling` too, with `far` from 1 on:

```css
.pull {
  overflow: clip;
  block-size: calc(56px * var(--pullToRefreshProgress));
  transition: --pullToRefreshProgress 200ms;
}

.pull[data-pulling=far] > svg {
  rotate: 180deg;
}
```

- The transition is for the way back, and takes all that is drawn by the progress at once. Under the finger there is none.
- While `refreshing` the progress stays at 1, there is `data-refreshing`, and the page is not pulled again. Without `refreshing` it goes back as the finger lets go, and the next pull refreshes again.
- Assistive technologies pass over it: how the refresh goes is said in a `Status`. Not everyone can drag, so the page has a button that refreshes it too.
- What takes the finger itself keeps it, as in a dialog with a `DialogHandle`, and so does a dialog or a popover over the page.
- A gap moves the page, and the browser paints all of it again at each step. A sign that floats over a heavy page and moves by its `translate` costs less.
- While it is in the page, the browser's own pull is off, and on an iPhone the page does not bounce at its ends.
- While it is hidden, as on a wide screen, the page is not pulled. The browser's own pull is still off then, and the application gives it back: `html { overscroll-behavior: auto }`.

### Carousel

Its owner says in `index` which page it stands at, and `onTurn` says that a person has turned it to another one:

```tsx
<Carousel
  className={styles.photos}
  index={index}
  onTurn={setIndex}
  aria-label='Photos'
>
  {photos.map(({ src, alt }) => (
    <img
      key={src}
      src={src}
      alt={alt}
    />
  ))}
</Carousel>
```

```css
.photos {
  gap: 8px;
  padding-inline: 32px;
  scrollbar-width: none;
  scroll-behavior: smooth;
}
```

- Each child is a page, as wide as the carousel less its padding. In the padding its neighbours are seen, as here.
- `scroll-behavior` is how it goes to another `index`. Under a finger it goes as the finger does.
- A scroll of a person cannot be refused, so a turn that the owner does not take is taken back: a carousel whose `index` has not followed within a second returns to it.
- Not everyone can drag, so there are buttons that turn it too, and a `Status` says where it stands.
- The arrows turn it while focus is in it, and in a dialog wherever focus is, but not from a field.

### ZoomArea

Its first child is the picture. It stands whole in the middle of the area until a person looks closer:

```tsx
<ZoomArea className={styles.photo}>
  <img
    src={src}
    alt={alt}
  />
</ZoomArea>
```

```css
.photo {
  block-size: 60dvh;
}

.photo > img {
  transition: scale 200ms, translate 200ms;
}
```

- `maxZoom` is the largest a person may make it, `minZoom` the smallest, and `doublePressZoom` what a double press does, in times of its whole size: 4, 1 and 2.5 by default. A plan or a scan asks for more, such as `maxZoom={10}`. With a `minZoom` of less than 1 it may stand smaller, in the middle.
- Give it a height that does not come from its picture: an area that grows with the picture cannot zoom it.
- Zoomed in it has `data-zoomed`, and the finger is its own: a dialog with a `DialogHandle` is not pulled by it, and a carousel around turns only once the picture is at its edge.
- It is whole again at another double press, and once the area is out of sight, as when a carousel turns, or of another size, as when a phone does.
- In a dialog its keys are heard wherever focus is, but not from a field. Elsewhere it takes them with `tabIndex={0}`, and then it needs a name: `role='group'` and `aria-label`.
- What stands there beside the picture, such as a sign that it loads, goes after it.

### A photo viewer

It is no component of its own: a `Dialog` with a `Carousel` in it, and a `ZoomArea` on each page. With its bar in a `DialogHandle` a finger pulls it away, by a photo too:

```tsx
<Dialog
  className={styles.viewer}
  open={open}
  onClose={onClose}
  aria-labelledby='photos-title'
>
  <DialogHandle className={styles.bar}>
    <h2 id='photos-title'>Basil</h2>
    <Status>{`${index + 1} of ${photos.length}`}</Status>
    <Button onClick={onClose}>Close</Button>
  </DialogHandle>
  <Carousel
    className={styles.photos}
    index={index}
    onTurn={setIndex}
    aria-label='Photos'
  >
    {photos.map(({ src, alt }) => (
      <ZoomArea
        key={src}
        onClick={onPhotoClick}
      >
        <img
          src={src}
          alt={alt}
          loading='lazy'
        />
      </ZoomArea>
    ))}
  </Carousel>
</Dialog>
```

```css
.viewer {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  max-inline-size: none;
  block-size: 100%;
  max-block-size: none;
  transition: opacity 200ms, translate 200ms;
}

.viewer[data-hiding] {
  opacity: 0;
}

.viewer[data-hiding=pulled] {
  opacity: 1;
}

.photos {
  flex: 1;
  min-block-size: 0;
}
```

A press on the dark around a photo lands on the `ZoomArea` itself, and the application decides what it does:

```tsx
function onPhotoClick(event) {
  // Not the second press of a double one
  if (event.target === event.currentTarget && event.detail < 2) {
    onClose()
  }
}
```

The `PhotoViewer` story of the `Carousel` is the whole of it, for [React](packages/react/src/components/Carousel/Carousel.stories.tsx) and for [Nanoviews](packages/nanoviews/src/components/Carousel/Carousel.stories.ts).

### A long press

Where a finger is held, a phone opens a preview or a menu of its own, or selects a word. `useLongPress` from `@b6x/react/hooks`, and in Nanoviews the prop [`onLongPress`](https://github.com/TrigenSoftware/b6x/tree/main/packages/nanoviews#custom-events), gives that finger to the application, such as to select a card:

```tsx
function PlantCard({ plant, selecting, onSelect }) {
  const cardRef = useRef(null)

  useLongPress(cardRef, selecting ? undefined : onSelect)

  return (
    <li ref={cardRef}>
      <a href={plant.href}>{plant.name}</a>
    </li>
  )
}
```

- A tap is still a press on the link, and a finger that moves still scrolls the page. The one that was held presses nothing as it is let go of.
- How long it takes is up to the phone: half a second, or as its user has set on Android.
- With no handler the phone does what it would. In Nanoviews an element with the prop always takes the finger, and its handler asks whether there is something to do now.
- A field in the card keeps the finger held on it, and so does a menu that is open over the card.
- A finger selects no words of the card, and a mouse still does.
- Neither a mouse nor a keyboard has a long press, and nobody is told that there is one: give another way to do the same, such as a checkbox or an item of a menu.

## Styles

The packages ship their [CSS Modules](https://github.com/css-modules/css-modules) as they are written, and each component imports its own. The bundler of the application processes them together with the application's styles, so only the styles of the components in use get into the bundle. The selectors weigh less than a class, so any class of the application overrides them.

An inner element has its name in the `data-part` attribute to style it by, such as the `start` of a `Button`:

```css
.button > [data-part=start] {
  margin-inline-start: -4px;
}
```

The base lays a part where it belongs, and the application gives it room, since it knows the sizes. So a field in an `InputGroup` has a padding for what lies over it:

```css
.search > [data-part=start] {
  margin-inline-start: 12px;
}

.search:has(> [data-part=start]) > input {
  padding-inline-start: 40px;
}
```

The bundler must support CSS Modules, as Vite does out of the box. Node.js cannot import CSS, so for server rendering with Vite keep the packages out of the externals:

```js
export default defineConfig({
  ssr: {
    noExternal: [/^@b6x\//]
  }
})
```
