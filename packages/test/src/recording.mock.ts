const RATE = 8000
const SILENCE = 128
const LOUDNESS = 24
const LOWEST = 220

/**
 * Make a recording to play: a note a second, each higher than the one before.
 * @param seconds - How long it is.
 * @returns Its address.
 */
export function createRecording(seconds: number) {
  const size = seconds * RATE
  // A WAV file of one channel, a byte a sample
  const header = new Uint32Array([
    0x46464952,
    36 + size,
    0x45564157,
    0x20746D66,
    16,
    0x10001,
    RATE,
    RATE,
    0x80001,
    0x61746164,
    size
  ])
  const samples = Uint8Array.from({
    length: size
  }, (_, index) => {
    const time = index / RATE

    return SILENCE + LOUDNESS * Math.sin(time * 2 * Math.PI * LOWEST * (1 + Math.floor(time) / 12))
  })

  return URL.createObjectURL(new Blob([header, samples], {
    type: 'audio/wav'
  }))
}
