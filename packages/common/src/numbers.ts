/**
 * Hold a number between two others.
 * @param value - The number.
 * @param min - The least it may be.
 * @param max - The most it may be.
 * @returns The number, or the one of the two that it is past.
 */
/* @__NO_SIDE_EFFECTS__ */
export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}
