# ZoomArea

A picture that a person looks at closer, such as a photo or a plan. Two fingers, a double press, the keys + and -, or a wheel with Ctrl zoom it, and a finger, a mouse or the arrows move it.

## Usage

Its first child is the picture. It stands whole in the middle of the area until a person looks closer:

```ts
import { component$, img } from 'nanoviews'
import { ZoomArea } from '@b6x/nanoviews/components/ZoomArea'
import styles from './GardenPlan.module.css'

interface GardenPlanProps {
  src: string
}

export const GardenPlan = component$(({ src }: GardenPlanProps) => (
  ZoomArea({
    class: styles.plan,
    maxZoom: 10,
    // It takes focus for its keys, and so it needs a name. In a dialog it needs neither
    role: 'group',
    tabIndex: 0,
    'aria-label': 'Plan of the garden'
  })(
    img({
      src,
      alt: 'Herbs by the house, and tomatoes along the fence'
    })
  )
))
```

```css
.plan {
  block-size: 60dvb;
}

.plan > img {
  transition: scale 200ms, translate 200ms;
}
```

Photos that a person turns and looks at closer are a [photo viewer](../Carousel/README.md#a-photo-viewer).

## Props

All three are in times of the whole size of the picture:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `minZoom` | `Signalish<number>` | `1` | The smallest a person may make it. With less than 1 it may stand smaller than whole, in the middle. |
| `maxZoom` | `Signalish<number>` | `4` | The largest they may make it. A plan or a scan asks for more. |
| `doublePressZoom` | `Signalish<number>` | `2.5` | What a double press makes it. Another one makes it whole again. |

All other props go to the `<div>`, `class` and `ref` too.

## Keyboard

| Key | What it does |
|-----|--------------|
| +, = | Twice as large. |
| - | Half as large, with a stop at the whole size. |
| ← → ↑ ↓ | Move it once it is zoomed in. |

In a dialog the keys are heard wherever focus is. Elsewhere focus has to be in the area: a press on the picture brings it there, and with `tabIndex: 0` the Tab key does too. Then the area needs a name, `role='group'` and `aria-label`. In a field, a select or a player the keys are its own.

## Zoomed in

- The finger is its own: a dialog with a [`DialogHandle`](../Dialog/README.md#a-sheet) is not pulled by it, and a [`Carousel`](../Carousel/README.md) around turns only once the picture is at its edge. So it is with the arrows.
- It is whole again at another double press, and once the area is out of sight, as when a carousel turns, or of another size, as when a phone does.
- Another photo in the same area keeps the zoom and the proportions of the one before. Make the area anew with it, as in `swap_($src, src => ZoomArea()(img({ src })))`, and each photo starts whole. A sharper version of the same photo needs only a signal in `src`: it stays zoomed in.

## Styles

It brings the place of the picture: whole in the middle, as large as fits, in its own proportions. It scrolls once zoomed in, with no scrollbars, and the cursor is a hand that grabs it.

The motion is the application's, a transition of `scale` and `translate` of the picture, as above. Under two fingers there is none.

A press on the picture gives focus to its area, and at the next key Chrome and Safari draw the focus ring round it. In a viewer, where the area is no stop of Tab, `outline: none` takes it off.

| Selector | What it finds |
|----------|---------------|
| `[data-zoomed]` | An area whose picture is zoomed in. |

## Notes

- Give it a height that does not come from its picture. An area that grows with the picture cannot zoom it.
- What stands there beside the picture, such as a sign that it loads, goes after it.
- Where the page draws the same picture small too, as in a list of photos, give the large one an address of its own, such as that of a larger file. By the same address Safari 27 may take it to be no larger than it is in the list, and so it stands here, after a reload too.
- It may be a `<picture>`, for a photo in several formats. What stands whole and is zoomed is the `<img>` in it, so the transition goes to that: `.plan > picture > img`.
- `onClick` of the area comes of a press alone. The end of a drag is none: neither of a photo zoomed in, nor of a mouse that has gone from a whole one to the place round it.
- While the photo is whole, a mouse drags it as any picture of a page, to be saved or dropped elsewhere. `draggable: 'false'` of the image stops that.
- A trackpad tells of a pinch as of a wheel with Ctrl, so two fingers on it zoom the picture as well.
