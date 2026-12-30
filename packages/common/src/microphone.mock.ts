const LOUDNESS = 0.05
let context: AudioContext | undefined

/**
 * Make what a microphone gives: a stream with a quiet note in it. It is silent until the page has been pressed.
 * @returns The stream.
 */
export function createMicrophone() {
  context ??= new AudioContext()

  const note = context.createOscillator()
  const volume = context.createGain()
  const microphone = context.createMediaStreamDestination()

  volume.gain.value = LOUDNESS
  note.connect(volume).connect(microphone)
  note.start()
  void context.resume()

  return microphone.stream
}
