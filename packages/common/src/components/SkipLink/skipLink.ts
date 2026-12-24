/**
 * Lead to a place of the page as a link with its address does: focus goes to it, and it comes to the top
 * of the window. The address stays as it is, so Back leads to the page before, and no router takes it for a
 * page. A place that takes no focus is left to the browser, which goes there by the address.
 * @param event - The press of the link. One prevented by now is let be.
 * @param href - `#` and the id of the place.
 */
export function skipTo(event: Pick<Event, 'defaultPrevented' | 'preventDefault'>, href: string) {
  const place = !event.defaultPrevented && document.getElementById(href.slice(1))

  if (place) {
    place.focus()

    if (document.activeElement === place) {
      event.preventDefault()
      place.scrollIntoView()
    }
  }
}
