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
| `InputGroup` | A control with something laid over its edges, in `start` and `end`: a press on an icon lands in the control, and a button takes its own and leaves focus in the control. |
| `PasswordGroup` | A password that its toggle shows and hides, with `PasswordInput` and `PasswordToggle` in it. A press of the toggle is announced and leaves focus in the input, and the password hides again as its form is submitted. |
| `Checkbox` | A checkbox, which may be mixed, with `Indeterminate` in `checked`: React imports it from the entry of the component, Nanoviews from `nanoviews`. While `busy` it keeps focus and refuses a press. |
| `Radio` | A radio of the group its `name` makes. While `busy` it keeps focus and refuses a press. |
| `VisuallyHidden` | Words for assistive technologies alone, or with `as` a label or a heading that is heard and not seen. With `inline` they go on from the visible words before them: "Next" and ", 2 plants". |
| `Status` | A message announced as it comes, without moving focus, such as "Saving…". It is in the page before its message, so that a message it comes with is heard too. |
| `Form` | A form, and the parts that join a control to its label, its hint and its message: `FormField`, `FormFieldset`, `FormLabel`, `FormControl`, `FormButton`, `FormHint` and `FormMessage`. While the form is `busy` it refuses another submit, and so are its controls and buttons. |
| `Dialog` | A modal dialog, the native `<dialog>` with its `open` in the hands of its owner. The page behind it is out of reach and does not scroll, focus goes back to what opened it, and it waits for its way out. With a `DialogHandle` in it a finger pulls it away. |
| `Popover` | What opens over the page at a control and leaves the page in reach, such as a filter or the actions of a row: the native popover with its `open` in the hands of its owner. It stands at its `anchor`, tells when it is asked to close, gives focus back, and waits for its way out. |
| `PullToRefresh` | Where the page shows that a finger pulls it down from its very top, to refresh it in place of the browser's own pull, which loads the document anew. It gives the progress of the pull, and the application draws it. |
| `Carousel` | Pages in a row, one in view, that a finger, a wheel, the arrows or Tab turn: a scroll of the browser with its `index` in the hands of its owner. One swipe is one page. |
| `ZoomArea` | A picture that a person looks at closer. Two fingers, a double press, + and - zoom it, and a finger, a mouse or the arrows move it. |

The controls keep the native look of the browser until the application draws its own, `appearance: none` included. An arrow of its own for a `Select` goes over it in the `end` of an `InputGroup`, and a press on it opens the list.

`busy` alone is not heard everywhere: on macOS, iOS and Android a change in the state of the control in focus reaches no screen reader. So a form says what it waits for in a `Status`. One that is heard and not seen is a `VisuallyHidden` with the `Status` in `as`:

```tsx
<VisuallyHidden as={Status}>{saving && 'Saving…'}</VisuallyHidden>
```

For React there are also [hooks](https://github.com/TrigenSoftware/b6x/tree/main/packages/react#hooks) that hold the state of a control. In Nanoviews a signal in `value` or `checked` does it.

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

## Styles

The packages ship their [CSS Modules](https://github.com/css-modules/css-modules) as they are written, and each component imports its own. The bundler of the application processes them together with the application's styles, so only the styles of the components in use get into the bundle. The selectors have no specificity, so any class of the application overrides them.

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
