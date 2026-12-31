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

/**
 * Make what records in place of a `MediaRecorder`: it hears nothing, and gives a recording that is made already.
 * @param recording - What it gives as it is stopped.
 * @returns The recorder.
 */
export function createFakeRecorder(recording: Blob) {
  const target = new EventTarget()

  return Object.assign(target, {
    start: () => undefined,
    stop() {
      target.dispatchEvent(new BlobEvent('dataavailable', {
        data: recording
      }))
    }
  })
}
