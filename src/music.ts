// Quiet, locally synthesised music-box phrases with a delayed overtone.
export function music(button: HTMLButtonElement) {
  let ctx: AudioContext | undefined,
    enabled = false,
    timer = 0,
    index = 0
  const chords = [
    [50, 57, 62, 66],
    [45, 52, 57, 64],
    [47, 54, 59, 62],
    [43, 50, 55, 59],
  ]
  const phrase = [
    78, 81, 85, 0, 83, 81, 78, 76, 74, 0, 76, 78, 81, 0, 0, 0, 78, 81, 85, 88, 86, 85, 81, 78, 76,
    73, 74, 0, 0, 0, 0, 0,
  ]
  function note(n: number, v: number, len: number, delay = 0) {
    const c = ctx!,
      at = c.currentTime + delay
    const osc = c.createOscillator(),
      g = c.createGain()
    osc.frequency.value = 440 * 2 ** ((n - 69) / 12)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(v, at + 0.025)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    osc.connect(g)
    g.connect(c.destination)
    osc.start(at)
    osc.stop(at + len + 0.01)
  }
  function play() {
    const ch = chords[Math.floor(index / 8) % 4],
      n = phrase[index % 32]
    note(ch[[0, 2, 1, 3, 2, 1, 3, 1][index % 8]], 0.049, 3.7)
    if (n) {
      note(n, 0.055, 2.2)
      note(n + 12, 0.009, 0.62)
      note(n, 0.012, 2, 0.67)
    }
    index++
  }
  button.onclick = async () => {
    ctx ??= new AudioContext()
    enabled = !enabled
    if (enabled) {
      await ctx.resume()
      play()
      timer = window.setInterval(play, 430)
    } else {
      clearInterval(timer)
      await ctx.suspend()
    }
    button.classList.toggle('on', enabled)
    button.title = enabled ? '关闭音乐' : '开启音乐'
    button.ariaLabel = button.title
  }
}
