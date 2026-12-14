import * as T from 'three'
import { V, group, ball, stroke, smooth, tau } from './common'
import { Coat, mask, white, pale, down } from './coat'

function eyeMaterial() {
  return new T.ShaderMaterial({
    vertexShader: `varying vec2 st; void main(){st=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 st;
 void main(){
   vec2 p=st-vec2(.07,.055);
   float r=length(p),a=atan(p.y,p.x);
   float t=clamp(.49-.56*p.y,0.,1.);
   vec3 c=mix(vec3(.025,.105,.29),vec3(.27,.88,1.),t);
   c+=vec3(.06,.08,.08)*(sin(a*41.+r*4.)+sin(a*77.-r*6.))*t;
   c=mix(c,vec3(.065,.075,.13),smoothstep(.78,.97,length(st)));
   c=mix(vec3(.028,.042,.105),c,smoothstep(.59,.665,length(p*vec2(1.1,.91))));
   c+=vec3(.12,.19,.26)*smoothstep(.05,.65,p.y);
   c+=vec3(.63,.83,1.)*pow(max(0.,1.-length(p-vec2(-.28,.36))),6.);
   c=mix(c,vec3(1.),1.-smoothstep(.135,.17,length(p-vec2(-.28,.36))));
   c+=vec3(.95)*(1.-smoothstep(.055,.084,length(p-vec2(.31,-.28))));
   gl_FragColor=vec4(c,1.);
 }`,
  })
}
function face(coat: Coat, head: T.Group) {
  coat.patch(
    head,
    [0, 0, 0],
    [0.536, 0.466, 0.464],
    36000,
    mask,
    (n) => {
      const l = smooth(0.93, 0.57, n.z)
      return new V(n.x * (0.023 + 0.114 * l), n.y * 0.041 - 0.047 * l, n.z * 0.016 - 0.07 * l)
    },
    (n) => new V(n.x * 0.536 * (1 - 0.1 * n.y), n.y * 0.466, n.z * 0.464),
  )
  const ears: T.Group[] = [],
    eyes: T.Group[] = []
  for (const s of [-1, 1]) {
    const ear = group(head, 0.324 * s, 0.284, -0.036)
    ears.push(ear)
    ear.rotation.z = -0.32 * s
    ear.rotation.y = 0.19 * s
    const earForm = (n: T.Vector3) =>
      new V(0.209 * n.x * (1 - 0.73 * n.y), 0.247 * n.y + 0.105, 0.118 * n.z * (1 - 0.56 * n.y))
    coat.patch(
      ear,
      [0, 0, 0],
      [0.21, 0.24, 0.118],
      5800,
      (n) => {
        const inside = n.z > 0.53 && n.y < 0.88 && n.y > -0.34
        return inside ? ['#efaba2', '#d59a97', 0.87 + 0.14 * n.y] : ['#564344', '#382c32', 1]
      },
      (n) => new V(n.x * 0.025, n.y * 0.026 + 0.019, n.z * 0.018),
      earForm,
    )
    for (let j = 0; j < 8; j++) {
      const x = (j - 3.5) * 0.036
      stroke(
        ear,
        [
          [x, 0.014, 0.1],
          [x * 0.68, 0.058, 0.123],
          [x * 0.53 - 0.023 * s, 0.094 + 0.026 * Math.sin(j), 0.134],
        ],
        0.004,
        '#ffead8',
        0.75,
      )
    }
    const eye = group(head, 0.214 * s, 0.008, 0.395)
    eyes.push(eye)
    eye.rotation.y = 0.326 * s
    eye.rotation.z = 0.092 * s
    ball(eye, '#37252a', 0, 0.006, 0, 0.122, 0.12, 0.056)
    ball(eye, eyeMaterial(), 0, 0, 0.012, 0.117, 0.114, 0.057)
    coat.patch(head, [0.092 * s, -0.141, 0.424], [0.135, 0.105, 0.089], 2400, pale, (n) =>
      n.clone().multiplyScalar(0.027),
    )
    for (let j = 0; j < 4; j++)
      stroke(
        head,
        [
          [0.112 * s, -0.14 - 0.012 * j, 0.506],
          [0.272 * s, -0.122 - 0.027 * j, 0.51],
          [0.508 * s, -0.096 - 0.058 * j, 0.486],
          [(0.65 - 0.03 * j) * s, -0.09 - 0.093 * j, 0.405],
        ],
        0.0025,
        '#fff9ef',
        0.86,
      )
    stroke(
      head,
      [
        [0, -0.152, 0.525],
        [0.022 * s, -0.179, 0.52],
        [0.053 * s, -0.186, 0.516],
        [0.088 * s, -0.17, 0.514],
      ],
      0.0055,
      '#85494a',
    )
  }
  coat.patch(head, [0, -0.218, 0.388], [0.136, 0.079, 0.098], 1700, pale, down)
  const nose = ball(
    head,
    new T.MeshStandardMaterial({ color: '#fa878b', roughness: 0.56 }),
    0,
    -0.105,
    0.514,
    0.067,
    0.045,
    0.04,
  )
  const buf = nose.geometry.attributes.position
  for (let i = 0; i < buf.count; i++) buf.setX(i, buf.getX(i) * (0.85 + 0.47 * buf.getY(i)))
  stroke(
    head,
    [
      [0, -0.116, 0.523],
      [0, -0.154, 0.525],
    ],
    0.005,
    '#975454',
  )
  return (t: number, old: number, look: number) => {
    const blink = Math.min(
      ...[2.3, 5.6, 6, 9].map((x) => smooth(0, 0.122, Math.abs((t % 10.2) - x))),
    )
    eyes.forEach((e) => (e.scale.y = (0.075 + 0.925 * blink) * (1 - 0.21 * old + 0.055 * look)))
    ears.forEach(
      (e, i) =>
        (e.rotation.z =
          (i ? 1 : -1) *
          (-0.32 +
            0.064 * Math.sin(t * 4 + i) +
            0.2 * Math.pow(Math.max(0, Math.sin(t * 2.5 + i * 7)), 16) -
            0.15 * old)),
    )
  }
}

// Two-segment legs. Rear limbs also have a separately angled metatarsal.
export const strideLength = (old: number) => (2 * (0.48 - 0.19 * old)) / (0.34 + 0.19 * old)
function leg(coat: Coat, parent: T.Group, front: boolean, s: number) {
  const shade = s > 0 ? 1 : 0.77
  const tone = (): [string, string, number] => [white, white, shade]
  const upper = coat.patch(
    parent,
    [0, 0, 0],
    front ? [0.156, 0.29, 0.137] : [0.21, 0.31, 0.17],
    3900,
    tone,
    down,
  )
  const lower = coat.patch(parent, [0, 0, 0], [0.104, 0.245, 0.1], 2300, tone, down)
  const ankle = front ? null : coat.patch(parent, [0, 0, 0], [0.092, 0.14, 0.096], 1300, tone, down)
  const paw = coat.patch(parent, [0, 0, 0], [0.144, 0.097, 0.113], 2100, tone, (n) =>
    n.clone().multiplyScalar(0.022),
  )
  function segment(mesh: T.Mesh, x: number, y: number, X: number, Y: number, r: number) {
    mesh.position.set((x + X) * 0.5, (y + Y) * 0.5, s * 0.172)
    mesh.rotation.z = Math.atan2(X - x, y - Y)
    mesh.scale.y =
      (Math.hypot(x - X, y - Y) + r * 1.42) /
      (mesh === upper ? (front ? 0.58 : 0.62) : mesh === lower ? 0.49 : 0.28)
  }
  return (
    cycle: number,
    anchor: number,
    rootX: number,
    rootY: number,
    jump: number,
    run: number,
    old: number,
  ) => {
    const phase =
      (cycle + (front ? 0.54 : 0) + (s > 0 ? 0.099 : -0.099) + old * (s > 0 ? 0.127 : -0.127)) % 1
    const stance = 0.34 + 0.19 * old
    const swing = Math.max(0, (phase - stance) / (1 - stance))
    const lift = Math.sin(Math.PI * swing)
    const stride =
      phase < stance
        ? 1 - (2 * phase) / stance
        : -Math.cos(tau * 0.5 * swing) + 0.25 * Math.sin(tau * swing)
    const reach = front ? 1 : -1
    const x =
      anchor +
      stride * (0.48 - 0.19 * old) * run * (1 - jump) +
      jump * reach * (0.53 + s * 0.075) +
      0.032
    const y = 0.102 + lift * (front ? 0.294 : 0.258) * run * (1 - jump) + jump * (0.35 - 0.065 * s)
    const X = x - (front ? 0.03 : 0.137 + 0.089 * lift * run),
      Y = y + (front ? 0.05 : 0.21 - 0.064 * lift * run)
    const dx = X - rootX,
      dy = Y - rootY,
      L = Math.hypot(dx, dy)
    const bend = Math.sqrt(Math.max(0.001, (front ? 0.39 : 0.337) ** 2 - L * L * 0.25)) * reach
    const kneeX = (X + rootX) * 0.5 + (bend * dy) / L,
      kneeY = (Y + rootY) * 0.5 - (bend * dx) / L
    segment(upper, rootX, rootY, kneeX, kneeY, front ? 0.172 : 0.222)
    segment(lower, kneeX, kneeY, X, Y, 0.107)
    if (ankle) segment(ankle, X, Y, x, y, 0.101)
    paw.position.set(x + 0.029, y, s * 0.172)
    paw.rotation.z = -0.75 * lift * run - 0.18 * jump
  }
}
export function cat(scene: T.Scene) {
  const coat = new Coat(),
    root = group(scene),
    trunk = group(root),
    head = group(root),
    tail = group(root)
  const animateFace = face(coat, head)
  coat.patch(
    trunk,
    [0, 0, 0],
    [0.76, 0.371, 0.32],
    26000,
    (n) => {
      const back = n.y > -0.1 + 0.19 * Math.sin(n.x * 7 + 2 * n.z) && n.x < 0.53
      return back ? ['#f2dfcc', '#998578', 0.95 + 0.07 * n.y] : [white, white, 0.985 + 0.06 * n.y]
    },
    (n) => new V(0.074 * n.x - 0.095, 0.09 * n.y - 0.063, 0.109 * n.z),
  )
  coat.patch(
    trunk,
    [0.415, 0.079, 0],
    [0.35, 0.425, 0.345],
    11000,
    pale,
    (n) => new V(n.x * 0.093 - 0.054, n.y * 0.086 - 0.128, n.z * 0.092),
  )
  coat.patch(
    tail,
    [-0.82, 0, 0],
    [0.841, 0.184, 0.177],
    21500,
    (n) => {
      const k = 0.96 + 0.086 * n.y - 0.084 * Math.sin(n.x * 9)
      return ['#87726e', '#695858', k]
    },
    (n) => new V(-0.134, n.y * 0.135, n.z * 0.13),
    (n) => new V(n.x * 0.841, n.y * 0.184 * (1 - 0.38 * n.x), n.z * 0.177 * (1 - 0.38 * n.x)),
    true,
  )
  const legs = [
    leg(coat, root, false, -1),
    leg(coat, root, false, 1),
    leg(coat, root, true, -1),
    leg(coat, root, true, 1),
  ]
  return {
    root,
    head,
    update(
      t: number,
      cycle: number,
      growth: number,
      old: number,
      jump: number,
      run: number,
      look: number,
      light: number,
      cool: number,
    ) {
      const u = coat.uniforms
      u.age.value = growth
      u.time.value = t
      u.silver.value = old
      u.light.value = light
      u.cool.value = cool
      const phase = cycle * tau,
        breath = 0.014 * Math.cos(t * 3.7),
        ext = Math.cos(phase - 0.44 * tau) * run
      const y =
        0.809 +
        breath +
        (0.061 * Math.cos(phase * 2 + 0.85) + 0.04 * ext) * run * (1 - 0.7 * old) -
        0.057 * old
      const pitch = 0.11 * Math.sin(phase + 0.3) * run * (1 - 0.7 * old) + 0.17 * jump
      const width = 1 + 0.128 * growth + 0.089 * ext + 0.11 * jump
      trunk.position.y = y
      trunk.rotation.z = pitch
      trunk.scale.set(width, 1 + 0.052 * growth - 0.053 * ext, 1 + 0.12 * growth)
      tail.position.set(-0.595 * width, y + 0.12 - 0.58 * pitch, -0.035)
      tail.rotation.z =
        -0.172 + 0.096 * Math.sin(phase - 0.3) * run + 0.23 * old - 0.08 * Math.sin(t * 2.4)
      tail.scale.set(0.88 + 0.124 * growth, 0.92 + growth * 0.23, 0.95 + growth * 0.22)
      head.scale.setScalar(0.94 - 0.153 * growth)
      head.position.set(
        0.666 * width,
        y + 0.441 + 0.56 * pitch + 0.029 * Math.sin(phase) * run - 0.086 * old + 0.07 * jump,
        0.065,
      )
      head.rotation.order = 'YXZ'
      head.rotation.set(
        -0.108 + 0.042 * Math.sin(t * 2.45) - 0.095 * jump + 0.04 * old,
        0.656 + 0.101 * Math.sin(t * 1.8) - 0.47 * look - 0.06 * old,
        0.056 * Math.sin(t * 3.36) + 0.142 * look,
      )
      animateFace(t, old, look)
      legs.forEach((fn, i) => {
        const x = (i < 2 ? -0.444 : 0.445) * width
        fn(cycle, (i < 2 ? -0.444 : 0.445) * (1 + 0.128 * growth), x, y + pitch * x, jump, run, old)
      })
    },
  }
}
