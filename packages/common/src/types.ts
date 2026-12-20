/**
 * The types of a text field: a line of text or a number. Not a date or a time, which the native
 * `readonly` of a busy field does not hold: Firefox takes focus from it, and the picker of an
 * iPhone still writes the value.
 */
export type TextInputType = 'text' | 'email' | 'password' | 'tel' | 'url' | 'search' | 'number'
