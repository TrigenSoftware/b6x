# AGENTS.md

Working notes for agents (and humans) contributing to this monorepo.

## What matters here

b6x is a set of base UI components that applications build their own kits on. A base component is right when an application draws its own on top of it without undoing anything.

| Package | Holds |
|---------|-------|
| `@b6x/common` | What knows no framework: the CSS Modules of the components and the logic they share |
| `@b6x/react` | The components for React |
| `@b6x/nanoviews` | The same components for Nanoviews |
| `@b6x/test` | What the specs and the stories share, such as a finger, a microphone or a photo. Private, never published |

## Nanoviews is ours

Nanoviews is no constant: its authors and maintainers are those of b6x. It is young and not polished yet, so expect to meet its rough edges, and suspect it as readily as your own code. Where something in it is plainly awkward, wrong or missing, such as a type that has to be cast or a behavior that has to be worked round:

- say so at once, with the case and what it costs here;
- propose the fix in Nanoviews itself, and wait for its release where the component needs it;
- write no workaround in b6x, not even a small one, and do not pass over it in silence because one was easy.

## What is base

The test: would every application write it again, whatever its design? Then it is base. Would a designer change it? Then it is the application's.

**Base:**

- the native element and its safe defaults, such as `type="button"`;
- behavior: what a press, a key or a state does, and what it refuses;
- accessibility: roles, states, names, focus;
- the layout the component cannot do without, such as the centred contents of a button;
- a slot whose place the component keeps, such as `start` and `end` of a button: a bare wrapper, there only when it is filled, and a prop in both packages, not a `slot$` of Nanoviews;
- the cursor: it tells what a press will do, `pointer`, `default` when disabled, `progress` when busy.

**The application's:**

- colors, sizes, spacing, radii, type, shadows, motion, and every token of them;
- variants, roles and sizes: `primary`, `danger`, `sm`;
- a number that depends on what is shown, such as how large a photo gets: a prop with a default. One that comes from the hand or the device, such as the time between the two presses of a double one, stays in the base;
- what fills a slot, the gaps round it, the padding a control keeps for what lies over it, and any wrapper of the children: the base renders them as they come;
- the look of a state. The base renders `disabled`, `aria-disabled`, `aria-pressed` or `aria-expanded`, and the application draws them.

What the browser gives is kept until the component brings something better: the focus ring stays where it is, and so does the native look of a field or a checkbox. Only the ring round a dialog or a popover itself is taken off: focus starts there, and it is not a control. A popover that is a stop of Tab, for the keys to scroll it, keeps it. `appearance: none` goes with the mark that takes its place, and both are the application's.

When a component moves here from an application, what stays behind is as much a decision as what moves:

- List everything it does, from its code and its uses, and put the test to each item. Each that stays behind has a reason of its own.
- "The application can wrap it" is no such reason: a wrapper that every application would write the same is base.
- In doubt after that, leave it out: adding it later breaks nobody.

## Entries

An import names what it takes: no entry gathers the components.

- A component: `@b6x/react/components/Button`, `@b6x/nanoviews/components/Button`. Its folder, `src/components/<Name>` with an `index.ts`, is the entry, with nothing to add to `package.json`.
- The hooks: `@b6x/react/hooks` and `@b6x/nanoviews/hooks`, one entry for all of them, `src/hooks/index.ts`. One that comes with a component, such as `useAudioPlayer`, is in the entry of that, in both packages.
- A custom event of Nanoviews: `@b6x/nanoviews/custom-events/onLongPress`, which defines it for the whole application as it is imported, and `@b6x/nanoviews/custom-events/pure/onLongPress`, whose `defineLongPress` a library calls in the component that uses the event. Each is a file, `src/custom-events/<name>.ts` and one in `pure`, with nothing to add to `package.json`. The first alone has a side effect, and exports the types of the second, or the prop would have no type.
- Everything else an application may need, neither a component nor a hook: the root, `@b6x/react`. It serves a control of the application's own, as `onBusy` does, a component at a moment that only its owner knows of, as `startFocus` does a dialog at its next step, what has come from a component, as `getFileKey` does the files that are chosen, or the whole application, as `guardSecondPress`, which its root component calls by the hook `useSecondPressGuard`. `src/index.ts` names the modules of `shared/` that are public, and what is public of `@b6x/common`, never a component or a hook. Once a clear group forms there, it gets an entry of its own.
- The shared code of `@b6x/common`: its root. What is about one component alone is in the folder of that component, with an `index.ts`, and has the entry of it: `@b6x/common/components/Dialog`. The CSS Modules: `@b6x/common/components/<Name>/<Name>.module.css`, and `@b6x/common/<topic>.module.css` for what several components share.
- What the specs and the stories need alike is a `*.mock.ts` of `@b6x/test`, imported as `@b6x/test/touch`. A package that is published holds no test code but its own specs and stories, and has no entry for any.
- What a root exports stands outside the folders of the components, in the module whose topic it fits: `isPickerKey` is about an event, so it is in `src/events.ts`. A module starts with a topic, not with one function.
- `exports` points at `src`, and `publishConfig.exports` at `dist`: a new entry goes to both. `sideEffects` cannot be split so: neither `clean-publish` nor pnpm takes it from `publishConfig`, and with `src` alone in it a bundler drops the event from every application. One pattern serves both, `./*/custom-events/*`.
- Every entry with code has a limit of its own in size-limit.

## Styles

- The CSS Module of a component lives in `packages/common/src/components/<Name>/<Name>.module.css`, and both frameworks import it from there.
- What two components share whole, as a `Menu` and a `Combobox` do their lists, is a class of a module beside the root of `@b6x/common`: `list` and `item` of `items.module.css`, imported as `itemsStyles`. A short rule that many have, such as the cursor, stays in each of them: a minifier and a compressor eat the copies, and a second class on every element costs more than it saves.
- `styles.root` always comes first in a list of classes, and the class of the application last.
- Every selector stands in `:where()`, at no specificity, so a class of the application wins whichever stylesheet loads last. Only what must hold whatever the application writes stands outside it: `VisuallyHidden` hides, the unseen field of a `Picker` lies over all of it, a closed dialog or popover is hidden, with no transition that would bring it back, and the page under an open dialog does not scroll.
- The native `hidden` hides every component: the `display` of a root stands under `:not([hidden])`, `:where(.root:not([hidden]))`, as any of ours wins over the browser's own `none`.
- A stylesheet names nothing that stands on its component: a button knows of no menu. What a component says otherwise than the one it stands on is in its own stylesheet, under `html`: `html :where(.item)` weighs as much as an element, so it wins over the button whichever stylesheet loads last, and loses to a class of the application.
- No tokens and no custom properties for the look: there is nothing to theme.
- What the application has to write in its stylesheet works with both CSS transformers of Vite, PostCSS and Lightning CSS. Lightning CSS cannot import a class from another file, so the application never selects a class of the base.
- A part, an inner element the application may draw, carries its name in `data-part`, after its prop if it has one, and the stylesheets of both the base and the application select it: `.root > [data-part=start]`. It has no class, and the component no `startClassName`.
- A `z-index` inside a component stays inside it: its root has `isolation: isolate`.
- A state is what HTML or ARIA already says: `:disabled`, `[open]`, `[aria-expanded=true]`. Only a state they have no word for gets a `data-*` attribute of its own, bare or with a value: `data-hiding`, `data-side=top`. No state is said twice.

## Components

- The React and the Nanoviews component are twins: the same name, props, behavior, stories and specs. A change reaches both, or none.
- Each of the twins has a README of its own, `src/components/<Name>/README.md`: what it is, an example that is a whole module of its framework and passes the types, its props in a table, its keys, and what a stylesheet finds it by. A change of a prop or a behavior reaches both. The main README only names a component, in a few words, and links to them.
- What is done and what may come is in [ROADMAP.md](ROADMAP.md). A component is checked there in the change that brings it.
- Where one framework has a word for a state and the other has none, the component brings the same word to the other, not a prop of its own: a mixed checkbox is `Indeterminate` in `checked`, which Nanoviews exports itself and the React `Checkbox` exports beside it.
- What both would write the same goes to `@b6x/common`. So does a function for applications that knows nothing of a framework, such as `getFileKey`, even where one of the two needs it more: the root of each exports it.
- A function there takes a callback for what comes later, more than once, or in the middle of its own steps, as a handler of the consumer's does. What it decides at once it returns, and the component has an `if`: `if (pressCombobox(event))`. One that has several answers takes the setter of the state: `pressComboboxKey` opens the list or closes it.
- The root of a control is the control itself, with no label or wrapper around it: the class, the props and `ref` go to it. What lies over it, such as an icon in a field, is a component of its own, `InputGroup`, which takes the place of the control in a line and in a layout. A `Picker` alone is a whole with its field unseen in it, `DatePicker` and `FilePicker`, as no field says its day or its files in other words: the class, `style` and `hidden` go to the whole, and all else to the field. An `AudioPlayer` is such a whole too, with its `<audio>` unseen in it.
- A component that renders an element of its own has one root, which takes the class, and never a fragment: nobody can tell that from outside. One that only joins its parts, such as `Menu`, renders nothing of its own, and its types take no class.
- `busy` means the same in every control: it keeps focus and its Tab stop, renders `aria-disabled` and refuses what would change it. A button, a checkbox and a radio refuse the press. A text field is read-only. A select and a date, which cannot be, refuse the press and the keys that would change them or open their list or calendar, and a file input the press and a drop. None of these lets a handler hear of a value the browser still writes.
- What takes something from the form round it says so by its name: `FormControl` and `FormButton` hand `busy` to what they render, and a plain control or button knows nothing of a form.
- A press on a button that is a part of a field, in an `InputGroup`, a `FormHint` or a `FormMessage`, leaves focus in the control. One that focus has left is checked, and its error may take the button away before the press has ended.
- What is wrong with a field is said once, on its root: `invalid` of a `FormField` or a `FormFieldset` makes each `FormControl` in it `aria-invalid`, one in a field of the fieldset too, unless that field or the control says otherwise itself. `false` is rendered as it is said, since the browser has a guess of its own where nothing is.
- The last word of a name tells what it is. A `Field` is a place in a form, with a label, a control, a hint and a message: `FormField`. A `Group` is a control together with what lies over it: `InputGroup`, `PasswordGroup`. An `Input` is the `<input>` itself: `TextInput`, `PasswordInput`. A `Button` stands in the component of its name, `FormButton` and `ToastButton`, and says what it does where the others there do not: `DialogCloseButton`. A `Trigger` stands outside it, to open it: `MenuTrigger`. A `Picker` says in words of the application what the `Input` of its name holds: `DatePicker`, `FilePicker`.
- A `Group` whose parts work together, such as `PasswordGroup`, is one control to a form: its root takes what is about it as a whole, all that a `FormControl` gives, and hands it to the parts. The part that is the input takes everything else: the value, `name`, `autocomplete`, a class and a `ref` of its own, and so the whole binding of a field that a library of forms gives. Its `onBlur` is that of the group: focus that goes from part to part has not left the control.
- What a field refuses, such as a file, is no error of the field, which keeps what it held: it is a `FormRefusal` in the `FormMessage`, and leaves `invalid` alone.
- Words in a live region that may come again as they were, a refusal or a result, are heard again after 200 ms with none, and in new nodes. What they stand in there has `role='none'`: out of hearing for that time, by `inert`, and back with its words, a plain `<div>` tells of them itself, beside the region, and they are said twice.
- A form that a server has rendered is `inert` until its page hydrates, or the browser would send it itself, with a password in the address. One with an `action` is not, as that says where to send it.
- A part of a form always stands in a `Form`, and in Nanoviews it reads the context with a plain `inject`. `getContext` is never used, and no component is written for the case of no context.
- No part tells its root that it is there. The ids flow from the root, and an `aria-describedby` names a part whether it is in the page or not, since the browser passes over an id of nothing.
- In React a component that is polymorphic and may stand in the `as` of another has a last overload that is not generic, as `Button` does: it is the one its props are read from.
- In React a handler of the consumer's that an effect calls is a `useEffectEvent`, not a ref written after each render. The least React is 19.3 for that: in 19.2 one in a `memo` calls the handler of the first render. What a press leads to, such as `onClose` of a `Toast`, goes through `useLatestCallback` of `shared/hooks.ts`, as an Effect Event is for effects alone.
- A state in the hands of the owner is as the owner says: a dialog that the browser closes while its `open` stays `true` opens again, and a carousel goes back from a page that its `index` does not become. That page has come by then, as a scroll cannot be refused, so its owner has a second to take it.
- A state of the component's own that its owner may share, such as whether a `Menu` is open, is a pair in React, `open` and `onOpenChange`, and one signal in Nanoviews, `$open`, which both write. A state that is the owner's alone, as in `Tabs`, is a value and a callback in React. In Nanoviews a signal in the value takes the new one by itself, by `setterOf` of `shared/state.ts`, as one in `value` of an input does, and the callback is for a value that is only read, such as one in the address of the page. The callback has the name of the value: `open` and `onOpenChange`, `value` and `onValueChange`, `index` and `onIndexChange`.
- What a component knows of itself and the application puts in words, such as how far a recording has played, comes from a hook that its owner calls, `useAudioPlayer`, with a `player` for the owner to give to the component: `<AudioPlayer player={player}>`. So all of it is written on one level, and no application makes a component only to call a hook in it. The component has no prop for each word in each state. A part of a kit that stands in the component takes the same from `useAudioPlayerContext`, so its owner does not hand it on in props. The context itself is not exported, as it holds what our own parts need too, such as the ids.
- What a component asks for takes time, and its owner says in a prop that it is on its way: `loading` beside `onLoadMore`, `refreshing` beside `onRefresh`. Until it has come, the component asks for no other. After a failure it would ask without end, so its owner says `paused`, and only a press asks again.
- What has focus and goes with its press, or is disabled by it, leaves focus to nobody. The component it stood in hands it on: a popover to its anchor, the end of a list to the last row, a toolbar to the tool that comes in the same place.
- What stands over the page at a control takes that in `anchor`, a ref in React and a signal in Nanoviews. It is a popover, `Popover` itself or not, and `manual`, never `auto`: the browser takes an `auto` one out of the top layer before its way out, and in Safari Escape closes the dialog around it too.
- What opens over the page is asked to close as its place is hidden, by a breakpoint above all: a popover with its anchor, and a dialog with what it stands in, as a modal that nobody sees would keep the page out of reach.
- `onCancel` is the word for being asked to close. A dialog then leaves by itself unless its owner prevents that, as the native one does. A popover only asks, as the page under it goes on and its owner has to know at once.
- A tap outside a menu closes it and does nothing else, as on a phone: what is under the finger is not pressed. With a mouse it is, and so it is outside a popover or a combobox, which leave the page in reach. The owner of a popover stops that by `preventDefault` in `onCancel`.
- A dialog or a popover raises no on-screen keyboard: under a finger it gives focus to no field, neither as it opens nor as it closes. `autoFocus` of a field is the application's word, and the base does not touch it. A field that a script presses, as a button that opens the list of a combobox does, takes focus with the keyboard down.
- A way out is drawn by the application under `[data-hiding]`. The base sets it while the element is still open, waits for the transitions and the animations it starts, and then closes. It takes no duration, and with no motion it closes at once. After a pull it is `data-hiding=pulled`, or `left` and `right` of a toast, and the base sends the element on that way itself: the finger has begun it. `onClose`, on the native event of the element itself and never of one inside it, comes after the way out.
- What adds a few bytes is a prop. What pulls in another component, a dependency or hundreds of bytes of code is a component of its own, so that only those who use it pay for it.
- Such a component is put together with the first one and is not a second one with more in it: what a finger pulls away is a `Dialog` with a `DialogHandle` in it, not a `Sheet`, and photos over the page are a `Dialog` with a `Carousel` of `ZoomArea` in it, not an `ImageViewer`. The exception is what has no element to be a part with, such as the loop of a `LoopCarousel`: that one takes the place of the `Carousel`, with the same props.
- Code that needs no element, such as what starts focus, is a function that the owner gives to a callback, and the component only tells the moment: `onOpen={startFocus}` of a `Popover`. Behind a prop every `Menu` and `Combobox`, which stand on one, would carry it for nothing.
- A slot, such as `start`, is for what adorns a control. A part with markup of its own is a component however few its bytes, such as `SwapPlaceholder`: its class and props go to it.
- A finger is heard in `touch.ts` of `@b6x/common`, and a component says what its pull does. What is under the finger comes first, a list that still scrolls up, a slider or a photo zoomed in: only a handle always pulls. The browser holds each scroll for a listener that may refuse it, so there is one only while the gesture can start. In React it is added in a layout effect: by one that comes once the component is drawn, Chrome may not hear the first finger.
- An arrow held with Ctrl, Alt or Meta is a shortcut, and a component does nothing of its own by it. Nor by one held with Shift in a text field, which selects. The exception is Alt where a native field opens its list or calendar by it.
- Two components in one element are put together with `as`, not made into a third: a status that is heard and not seen is `VisuallyHidden` with `as` `Status`.
- What can be built outside on the native props is not a prop, however few its bytes: a control has no `onValueChange` beside `onChange`. It is a hook or a function, so that only those who import it pay for it.
- A component passes on every prop it does not consume, its consumer's handlers included: one it must intercept is called when it lets the event through, and before the component does its own. A `preventDefault` there stops that, as it stops the browser. `unlessPrevented` of `@b6x/common` makes such a handler, and what it calls there does not ask again.
- An element has one `ref`, and the consumer's gets the element too: by `useSharedRef` in React, and by a list in Nanoviews, `ref: [own, ref]`.
- An attribute the component derives from its own prop, such as `aria-disabled` from `busy`, stands after the spread and is typed `never`.
- The types let in only what works. A case they must refuse is checked in both packages.

## Hooks

- The base is made of components, and a hook takes the place of none, though many of them could be a hook that gives the props of each element. It holds what goes into them, a state, an id or the `player` of an `AudioPlayer`, or it is a behavior of any element, such as `useLongPress`, or of the whole application, such as `useSecondPressGuard`.
- What has no element of its own, such as a recording of the microphone, is a hook alone, `useAudioRecorder`, with no component that would only hand it on to a button: that is the application's, with `toggle` in its `onClick`. The options go to the hook, never through a handler of the button.
- Nanoviews has only those that nothing there takes the place of: one that comes with a component, one that has no element of its own, and one of the whole application. What a hook of a state does for React, a signal does there: one in `value` or `checked` holds the state of a control, and `toggleOf` binds each control of a group to one signal. What a hook of a behavior of an element does, such as `useLongPress`, a custom event does, a prop of every element: `onLongPress`.
- All of them have one README, `src/hooks/README.md`, and the custom events have theirs, `src/custom-events/README.md`: a section for each, under its name, with an example as in the README of a component, and what it takes and gives.
- Inside a component Nanoviews has them too: a function that injects or opens an effect, and so is called only in the body of a component, is named `use*`, as its twin in React is. `effect$` itself is such a hook: it never stands in a callback of a `ref`.
- A hook of a behavior takes the element in a ref, and then what it calls. It is off with nothing to call, as no hook stands under a condition.
- What a hook of a behavior and its custom event do is one function of `@b6x/common`, such as `watchLongPress`: it takes any element, of HTML or SVG, and returns what stops it.
- A hook of a state is named by the kind of the value, not by the component: `useTextState` serves an input, a text area and a select. The names pair with the fields of nano_kit forms, `useTextField` and `useTextState`.
- It returns the props of the control first, as those fields do, and then what `useState` does: `[props, value, setValue]`. Every control takes the props, and few owners need the setter. A group of controls has one state, and a function in place of the props: `getProps(value)`.
- The props of a control are the native ones, and only those the state needs.
- A value and a callback of a component, such as `index` and `onIndexChange`, have one hook for all of them, `usePropState('index', 0)`. It takes the name of the value and makes that of the callback from it, so it serves the components of an application too, and a new pair of ours is named by the same rule.
- A component that wires its parts by an id lets its consumer leave the `id` out: `useId(id)`, from `hooks` in React and from Nanoviews itself, gives the one it has, or makes one.
