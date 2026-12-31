# Form

A form, the parts that join a control to its label, its hint and its message, `FormField`, `FormFieldset`, `FormLabel`, `FormControl`, `FormButton`, `FormHint` and `FormMessage`, why a field has not taken what it was given, `FormRefusal`, and what has come of the submit, `FormResult`. While the form is `busy` it refuses another submit, and so do its controls and buttons whatever would change what is being sent.

The ids and the `aria-*` attributes that join the parts are set by themselves. What is right and what is wrong in a field is for the application to say, by hand or with any library of forms.

## Usage

A `FormField` joins one control to its words. `FormControl` renders the control given in `as`, and `FormButton` the button:

```tsx
import { type SubmitEvent, useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { Form, FormButton, FormControl, FormField, FormHint, FormLabel, FormMessage } from '@b6x/react/components/Form'
import { Status } from '@b6x/react/components/Status'
import { TextInput } from '@b6x/react/components/TextInput'
import { VisuallyHidden } from '@b6x/react/components/VisuallyHidden'
import styles from './EmailForm.module.css'

interface EmailFormProps {
  saving: boolean
  onSave(email: string): void
  onCancel(): void
}

export function EmailForm({ saving, onSave, onCancel }: EmailFormProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault()

    if (email.includes('@')) {
      onSave(email)
    } else {
      setError('An email has an @ in it')
    }
  }

  return (
    <Form
      busy={saving}
      noValidate
      onSubmit={onSubmit}
    >
      <FormField
        className={styles.field}
        invalid={Boolean(error)}
      >
        <FormLabel>Email</FormLabel>
        <FormControl
          as={TextInput}
          type='email'
          autoComplete='email'
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setError('')
          }}
        />
        <FormHint>Only to sign in</FormHint>
        <FormMessage className={styles.message}>{error}</FormMessage>
      </FormField>
      <Button onClick={onCancel}>Cancel</Button>
      <FormButton
        as={Button}
        type='submit'
      >
        Save
      </FormButton>
      <VisuallyHidden as={Status}>{saving && 'Saving…'}</VisuallyHidden>
    </Form>
  )
}
```

A `FormFieldset` does the same for a few controls that answer one question. Its name is a `<legend>`, and its hint and its message are read with each of the controls:

```tsx
import { Checkbox } from '@b6x/react/components/Checkbox'
import { FormControl, FormFieldset, FormHint, FormMessage } from '@b6x/react/components/Form'
import { useCheckboxState } from '@b6x/react/hooks'

/** The letters that a person asks for, in a `Form` */
export function LettersField() {
  const [plantsProps, plants] = useCheckboxState(false)
  const [newsProps, news] = useCheckboxState(false)
  const invalid = !plants && !news

  return (
    <FormFieldset invalid={invalid}>
      <legend>Letters</legend>
      <FormHint>Once a week at most</FormHint>
      <label>
        <FormControl
          {...plantsProps}
          as={Checkbox}
          name='plants'
        />
        Plants to water
      </label>
      <label>
        <FormControl
          {...newsProps}
          as={Checkbox}
          name='news'
        />
        News
      </label>
      <FormMessage>{invalid && 'Choose one at least'}</FormMessage>
    </FormFieldset>
  )
}
```

A control may stand deep in its field, in an [`InputGroup`](../InputGroup/README.md) too. A button there that changes the field, such as Clear, is a `FormButton`.

What a field has not taken, such as a file that is too large, is no error of the field, which keeps what it held. A `FormRefusal` in its `FormMessage` says why, and is announced each time, in the same words too:

```tsx
import { useState } from 'react'
import { FileInput } from '@b6x/react/components/FileInput'
import { FormControl, FormField, FormLabel, FormMessage, FormRefusal } from '@b6x/react/components/Form'

const MAX_SIZE = 5_000_000

interface PhotoFieldProps {
  /** What is wrong with it, such as that there is none as the form is sent */
  error?: string
  onChoose(photo: File): void
}

/** The photo of a plant, in a `Form` */
export function PhotoField({ error, onChoose }: PhotoFieldProps) {
  const [refused, setRefused] = useState<File[]>()

  return (
    <FormField invalid={Boolean(error)}>
      <FormLabel>Photo</FormLabel>
      <FormControl
        as={FileInput}
        accept='image/*'
        maxSize={MAX_SIZE}
        onChange={(event) => {
          onChoose(event.target.files![0])
          setRefused(undefined)
        }}
        onRefuse={setRefused}
      />
      <FormMessage>
        {refused
          ? <FormRefusal of={refused}>Choose an image of up to 5 MB</FormRefusal>
          : error}
      </FormMessage>
    </FormField>
  )
}
```

What has come of the submit, a refusal of the whole form or a success, stands in a `FormResult` under the buttons:

```tsx
import { type SubmitEvent, useState } from 'react'
import { Button } from '@b6x/react/components/Button'
import { Form, FormButton, FormControl, FormField, FormLabel, FormResult } from '@b6x/react/components/Form'
import { TextInput } from '@b6x/react/components/TextInput'
import { useTextState } from '@b6x/react/hooks'

interface PlantFormProps {
  onSave(name: string): Promise<void>
}

export function PlantForm({ onSave }: PlantFormProps) {
  const [nameProps, name] = useTextState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState('')
  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    setSaving(true)

    try {
      await onSave(name)
      setResult('Saved')
    } catch {
      setResult('It could not be saved. Try again')
    }

    setSaving(false)
  }

  return (
    <Form
      busy={saving}
      onSubmit={onSubmit}
    >
      <FormField>
        <FormLabel>Name</FormLabel>
        <FormControl
          {...nameProps}
          as={TextInput}
        />
      </FormField>
      <FormButton
        as={Button}
        type='submit'
      >
        Save
      </FormButton>
      <FormResult>{result}</FormResult>
    </Form>
  )
}
```

The words of the submit before go by themselves while the next one is on its way.

## Props

### Form

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `busy` | `boolean` | `false` | Its submit is on its way: it refuses another one, and every `FormControl` and `FormButton` in it is `busy` too. |

All other props go to the `<form>`.

### FormField

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | made by itself | The id of its control, not of the field. Those of its hint and its message derive from it. |
| `invalid` | `boolean` | | What is in it is wrong: its control gets `aria-invalid`. Without it the field is as the fieldset round it. |

All other props go to the `<div>` round its parts.

### FormFieldset

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | made by itself | What the ids of its hint and its message derive from. |
| `invalid` | `boolean` | | The answer is wrong: each of its controls gets `aria-invalid`. |

All other props go to the `<fieldset>`.

### FormControl

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `ElementType` | required | The control that it renders: any component that takes `busy`, such as `TextInput`, `Select`, `Checkbox`, `PasswordGroup` or one of your own. |
| `busy` | `boolean` | that of the form | Its own answer is on its way, such as a check of the name on a server. |
| `aria-describedby` | `string` | | The ids of more words about it, such as the rules of a password. They are read after the hint and the message. |
| `aria-invalid` | `boolean` | that of the field | Says otherwise than the field, such as `false` on a choice that the message is not about. |

All other props are those of the component in `as` and go to it, `className` and `ref` too.

### FormButton

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `as` | `ElementType` | required | The button that it renders: any component that takes `busy`, such as `Button`. |
| `busy` | `boolean` | that of the form | Its own answer is on its way. |

All other props are those of the component in `as` and go to it.

### FormRefusal

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `of` | `object` | required | What has been refused: the files that `onRefuse` of a [`FileInput`](../FileInput/README.md) gives, or the `error` of [`useAudioRecorder`](../../hooks/README.md#useaudiorecorder). A new object is a new refusal. |

All other props go to the `<div>` round its words, but for `role` and `inert`, which are its own.

### FormLabel, FormHint, FormMessage and FormResult

They have no props of their own. A `FormLabel` takes those of a `<label>`, but for `htmlFor`, and a `FormHint` and a `FormMessage` those of a `<div>`, but for `id`: the field gives them. A `FormResult` takes all those of a `<div>`.

## How the parts are joined

- The label names the control of its `FormField`, and a press on it goes there.
- The control is described by the hint, then by the message, and then by its own `aria-describedby`. A `FormField` in a `FormFieldset` adds to it: its control is described by the field first, and then by the fieldset.
- The parts find each other by the `id` of their field, in any order and however deep they stand.
- A field has one `FormControl`. Another control beside it, such as the code of a country, is a plain one with a name of its own.

## Messages

- Render the `FormMessage` without a message too: it is announced as it comes when its place is in the page before it. Empty, it takes no room.
- Say `invalid={false}` while nothing is wrong. Left to itself, Chrome tells a screen reader that an empty `required` select, checkbox or radio is invalid before anyone has touched it.
- Beside an icon the words stand in an element of their own, to flow as one text. Both come and go with the message: without one it stays `:empty`, and a screen reader reads new words once.
- A press on a button in it or in a `FormHint`, such as Try again, leaves focus in the control, as in an [`InputGroup`](../InputGroup/README.md): a phone keeps its keyboard, and the control is not checked as if the person had left it. The error of that could take the button away before the press has ended.
- The keyboard goes to such a button by Tab, so check the control as focus leaves the whole field: in `onBlur` of the `FormField`, when `event.relatedTarget` is not in it. A button that goes with its press gives focus to the control first.

## Refusal

- It stands in the `FormMessage` of its field or of its fieldset, in place of an error. Where the two stand together, put the words of each in a `<p>`, or a screen reader reads both as either comes.
- A control of your own may say it itself, in a line inside its frame: in a `<div aria-live='polite'>` that is in the page before it. A `FormMessage` there would have the id of the one of the field round the control.
- It is brought into view each time, and the on-screen keyboard goes down where it covers it, as for a result.
- A screen reader passes over words that it has just read. So a refusal is `inert` for a fifth of a second as it comes, seen and not heard, and then what is in it is drawn anew: words, or a card of them, and nothing that takes focus. An animation of its coming is for the refusal itself.
- A card in it has no `role='alert'` of its own, or it would be announced twice.

## Result

- It is announced as it comes, and brought into view: the buttons may stand low in the window, or at the end of a dialog that scrolls. Focus stays on the button, which is the retry. `scroll-margin` keeps the result off what sticks to the edge, and `scroll-behavior` of what scrolls says how smooth it goes.
- Where the on-screen keyboard still covers it, as it does the end of a tall dialog on an iPhone, the keyboard goes down. Focus stays in the field, and a press on it brings the keyboard back.
- While the form is `busy` it shows nothing: what it says is of the submit before. When the next one comes to the same, the same words are announced again, and for that they come no sooner than a fifth of a second after the submit. With no `busy` between the two they are not, so what a check in the page refuses is for the `FormMessage` of its field.
- Render it without words too, as a `FormMessage`. It waits until a screen reader has read what it is reading, and with `aria-live='assertive'` breaks into it.
- It stands in its `Form`. Where the buttons are in the foot of a dialog and the result is at the end of its body, the `Form` goes round both.
- What is saved with no press is told by a [`Status`](../Status/README.md), as nothing should scroll then.

## Busy

- Only `FormControl` and `FormButton` are busy with the form. A button that stays live, such as Cancel, is a plain [`Button`](../Button/README.md).
- `busy` alone is not heard everywhere, so say what the form waits for in a [`Status`](../Status/README.md), as in the example. Hidden, it asks for `position: relative` on a form that stands in a scroller, such as the body of a dialog: see [`VisuallyHidden`](../VisuallyHidden/README.md#notes).
- While the form is busy a `FormLabel` refuses a press: on an iPhone it would open the list of a busy select.

## Rendered on a server

- The form is `inert` until its page hydrates: it takes no press, no focus and no key. Nothing hears its submit before that, and the browser would send it itself, with its fields in the address, a password among them.
- One with an `action` is live from the start, as that says where to send it.
- A field with `autoFocus` gets focus as the page hydrates, unless a person has put it elsewhere by then.

## Styles

It brings only two things: a fieldset that may be narrower than the longest line in it, and an empty message that opens no gap in the layout. All else is the application's.

| Selector | What it finds |
|----------|---------------|
| `:has([aria-invalid=true])` | A field, or a fieldset, with something wrong in it. |
| `:empty` | A message without words. |
| `[inert]` | A refusal in the fifth of a second as it comes, the same one again too, such as to blink. |

```css
.field {
  display: grid;
  gap: 4px;
}

.field:has([aria-invalid=true]) > .message {
  color: #c62828;
}
```
