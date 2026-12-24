/**
 * The types of a text field: a line of text or a number. Not a date or a time, which the native
 * `readonly` of a busy field does not hold: Firefox takes focus from it, and the picker of an
 * iPhone still writes the value. They have a field of their own, `DateInput`.
 */
export type TextInputType = 'text' | 'email' | 'password' | 'tel' | 'url' | 'search' | 'number'

/**
 * The types of a field of a day, a time or both. Not a month or a week, which are a line of text in
 * Firefox and in Safari on a Mac.
 */
export type DateInputType = 'date' | 'time' | 'datetime-local'
