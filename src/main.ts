import * as T from 'three'
import { cat, strideLength } from './cat'
import { screen } from './camera'
import { magic } from './magic'
import { landscape } from './land'
import { music } from './music'
import { smooth, clamp, V } from './common'

const $ = <E extends HTMLElement = HTMLButtonElement>(s: string) => document.querySelector<E>(s)!
const canvas = $<HTMLCanvasElement>('canvas')
const ctx = canvas.getContext('webgl2', { alpha: false, powerPreference: 'high-performance' })
if (!ctx) {
  $('#error').hidden = false
  throw Error('WebGL2 required')
}
const renderer = new T.WebGLRenderer({ canvas, context: ctx })
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(31, 1, 0.1, 40)
const film = screen(renderer, scene, camera),
  kitty = cat(scene),
  land = landscape(scene),
  fly = magic(scene)
scene.add(new T.HemisphereLight(0xffefdb, 0xada1b5, 2.7))
const sun = new T.DirectionalLight(0xffefda, 2.6)
sun.position.set(2, 5, 3)
scene.add(sun)
let needsRender = true
T.DefaultLoadingManager.onLoad = () => {
  needsRender = true
}
function resize() {
  needsRender = true
  const w = innerWidth,
    h = innerHeight
  camera.aspect = w / h
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.275, 0.345 / camera.aspect)))
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(3200000 / (w * h))))
  renderer.setSize(w, h, false)
  film.resize()
}
resize()
addEventListener('resize', resize)
canvas.addEventListener('webglcontextrestored', () => location.reload())
for (let i = 0; i < 5; i++)
  $('#flower').innerHTML +=
    '<path transform="rotate(' + i * 72 + ' 14 14)" d="M14 15C4 8 11 0 14 3C17 0 24 8 14 15"/>'
for (let i = 0; i < 6; i++)
  $('#snow').innerHTML +=
    '<path transform="rotate(' + i * 60 + ' 14 14)" d="M14 14V2m-3 3 3 3 3-3"/>'
const play = $('#play'),
  range = $<HTMLInputElement>('input'),
  buttons = [...document.querySelectorAll<HTMLButtonElement>('nav button')],
  expand = $('#expand')
const duration = 100
let t = 0,
  p = 0,
  dist = 0,
  cycle = 0.43,
  jumpAt = -1,
  last = performance.now(),
  playing = true,
  dragging = false,
  look = 0,
  watch = false,
  seek = -1
function pause(value: boolean) {
  playing = !value
  play.title = play.ariaLabel = value ? '播放' : '暂停'
  play.classList.toggle('stopped', value)
}
function restart() {
  p = t = dist = 0
  seek = -1
  cycle = 0.43
  jumpAt = -1
  pause(false)
}
play.onclick = () => {
  if (p >= 1 && seek < 0) restart()
  else pause(playing)
}
$('#restart').onclick = restart
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      seek = [0, 0.33, 0.66, 0.875][i]
    }),
)
range.oninput = () => {
  seek = -1
  p = +range.value / 100
}
range.onpointerdown = () => (dragging = true)
addEventListener('pointerup', () => (dragging = false))
addEventListener('pointercancel', () => (dragging = false))
function jump() {
  if (t - jumpAt > 0.91 && p < 0.97) {
    jumpAt = t
    if (!playing) pause(false)
  }
}
canvas.onpointerdown = jump
canvas.onpointermove = (e) => {
  watch =
    e.pointerType === 'mouse' &&
    Math.hypot(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.46) < 0.155
}
canvas.onpointerleave = () => (watch = false)
addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement || e.target === range) return
  if (e.code === 'Space') {
    e.preventDefault()
    jump()
  }
  if (e.code === 'KeyP') play.click()
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
    p = clamp(p + (e.code === 'ArrowLeft' ? -0.04 : 0.04))
    seek = -1
  }
})
if (!document.fullscreenEnabled) expand.hidden = true
expand.onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  expand.title = expand.ariaLabel = document.fullscreenElement ? '退出全屏' : '全屏'
}
music($('#sound'))
const wheat = scene.getObjectByName('wheat')!,
  flowers = scene.getObjectByName('flowers')!
const nose = new V()
let lastFrame = -1
function tick(now: number) {
  requestAnimationFrame(tick)
  const dt = Math.min(0.065, (now - last) * 0.001)
  last = now
  if (!playing && seek < 0 && p === lastFrame && !needsRender) return
  needsRender = false
  const move = playing && !dragging ? dt : 0
  if (seek >= 0) {
    p += (seek - p) * (1 - Math.exp(-dt * 5))
    if (Math.abs(seek - p) < 0.001) {
      p = seek
      seek = -1
    }
  } else p = clamp(p + move / duration)
  t += move
  const season = smooth(0.161, 0.238, p) + smooth(0.447, 0.532, p) + smooth(0.721, 0.81, p)
  const summer = clamp(1 - Math.abs(season - 1)),
    fall = clamp(1 - Math.abs(season - 2)),
    snow = clamp(season - 2)
  const rest = smooth(0.954, 0.989, p),
    old = smooth(0.646, 0.975, p),
    growth = smooth(0, 0.46, p)
  const run = 1 - rest
  const auto =
    seek >= 0
      ? 0
      : [9, 17, 27, 41, 57, 71, 83].reduce(
          (v, q) => Math.max(v, Math.sin(Math.PI * clamp((p * duration - q) / 0.91))),
          0,
        )
  const leap = Math.max(Math.sin(Math.PI * clamp((t - jumpAt) / 0.91)), auto)
  const j = leap * (1 - 0.38 * old)
  const scale = 0.91 + 0.178 * growth
  const rate = (1.49 - 0.37 * old + 0.13 * Math.cos(t * 1.62)) * run
  cycle += move * rate * (1 - 0.73 * leap)
  dist += move * rate * strideLength(old) * scale
  const aspect = camera.aspect,
    compact = smooth(1.37, 0.62, aspect)
  const x =
    T.MathUtils.lerp(-0.403, 0.19, compact) +
    0.11 * Math.sin(t * 1.3) * run +
    0.115 * j +
    0.14 * rest
  const y = 0.015 + j * 0.69
  const light = 1 - 0.073 * summer - 0.041 * fall - 0.064 * snow + 0.018 * Math.sin(4 * dist)
  look +=
    (Math.max(+watch, Math.pow(Math.max(0, Math.cos(t * 0.87 - 2)), 8) * 0.73) - look) *
    (1 - Math.exp(-move * 5))
  kitty.root.position.set(x, y, 0)
  kitty.root.scale.setScalar(scale)
  kitty.update(t, cycle, growth, old, j, run, look, light, snow)
  land.time.value = t
  land.dist.value = dist - x
  land.summer.value = summer
  land.fall.value = fall
  land.snow.value = snow
  land.catX.value = x
  land.jump.value = j
  wheat.visible = fall > 0.032
  flowers.visible = fall + snow < 0.94
  film.u.season.value = season
  film.u.pan.value = ((p - 0.5) * 0.54 - 0.439 * fall + 0.152 * snow) * (1 - 0.69 * compact)
  camera.position.set(
    0.047 * Math.sin(t * 0.47),
    1.66 + compact * 0.94 + 0.14 * j,
    8 + 0.26 * growth + 0.22 * Math.sin(t * 0.33),
  )
  camera.lookAt(0, 1.046 + 0.1 * growth + 0.02 * Math.sin(t * 0.75) + 0.27 * j + 0.45 * compact, 0)
  const bx = x + 2.18 + 0.236 * Math.sin(t * 1.87) - 0.49 * compact
  const by = 1.73 + 0.197 * Math.sin(t * 3.34) + 0.169 * Math.cos(t * 1.66) + 0.48 * j
  nose.set(0, -0.092, 0.57)
  kitty.head.localToWorld(nose)
  fly(
    t,
    dist,
    T.MathUtils.lerp(bx, nose.x + 0.217, rest),
    T.MathUtils.lerp(by, nose.y + 0.036, rest),
    film.res.y * camera.projectionMatrix.elements[5] * 0.5,
    summer,
    fall,
    snow,
    rest,
  )
  film.draw()
  lastFrame = p
  range.value = String(p * 100)
  range.style.setProperty('--played', p * 100 + '%')
  buttons.forEach((b, i) => {
    const active = i === Math.round(season)
    b.classList.toggle('active', active)
    b.setAttribute('aria-pressed', String(active))
  })
  if (p >= 1 && playing) pause(true)
}

requestAnimationFrame(tick)
