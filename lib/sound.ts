// One sound: the clink of a coin landing in the jar.
// Browsers only allow sound after a tap, so the tap that confirms a gift loads
// it, and the finale plays it when the coin lands. If anything fails, the app
// stays silent.

let ctx: AudioContext | null = null;
let clip: AudioBuffer | null = null;

export function primeSound() {
  try {
    ctx ??= new AudioContext();
    // iPhones can report "interrupted" after a trip to another tab, so wake it from any state.
    if (ctx.state !== "running") void ctx.resume();
    if (clip) return;
    const audio = ctx;
    fetch("/clink.mp3")
      .then((r) => r.arrayBuffer())
      .then((data) => audio.decodeAudioData(data))
      .then((buffer) => {
        clip = buffer;
      })
      .catch(() => {});
  } catch {
    // no audio on this device
  }
}

export function playClink() {
  try {
    if (!ctx || !clip || ctx.state !== "running") return;
    const source = ctx.createBufferSource();
    const volume = ctx.createGain();
    volume.gain.value = 0.6;
    source.buffer = clip;
    source.connect(volume).connect(ctx.destination);
    source.start();
  } catch {
    // stay silent
  }
}
