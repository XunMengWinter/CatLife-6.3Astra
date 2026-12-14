import * as T from 'three'
export const V = T.Vector3,
  tau = Math.PI * 2
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export function smooth(a: number, b: number, x: number) {
  const u = clamp((x - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
export function ball(
  parent: T.Object3D,
  mat: T.Material | string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = new T.Mesh(
    new T.SphereGeometry(1, 32, 22),
    typeof mat === 'string' ? new T.MeshBasicMaterial({ color: mat }) : mat,
  )
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  parent.add(m)
  return m
}
export function stroke(parent: T.Object3D, pts: number[][], r: number, color: string, opacity = 1) {
  const mat = new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity })
  const curve = new T.CatmullRomCurve3(pts.map((p) => new V(...p)))
  const m = new T.Mesh(new T.TubeGeometry(curve, 16, r, 5, false), mat)
  parent.add(m)
  return m
}
export function rgb(s: string) {
  return new T.Color(s).convertLinearToSRGB()
}
export function attribute(g: T.BufferGeometry, key: string, arr: number[], n = 3) {
  g.setAttribute(key, new T.Float32BufferAttribute(arr, n))
}
