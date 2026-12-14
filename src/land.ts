import * as T from 'three'
import { random, attribute } from './common'

const common = `
uniform float dist,time,summer,fall,snow,catX,jump;
varying vec3 world;
float patchLight(vec3 p){
 float x=p.x+dist,t=time*.56;
 float z=p.z;
 float m=.45*sin(x*2.3+z*2.+sin(z*4.+t))+.27*sin(x*4.1-z*1.3+t)+.19*cos(x*7.+z*6.)+.09*sin(x*14.+z*11.+t);
 return smoothstep(-.51,.45,m);
}
vec3 groundColor(vec3 p){
 float k=patchLight(p);
 vec3 a=mix(vec3(.35,.59,.22),vec3(.78,.86,.35),k);
 a=mix(a,mix(vec3(.058,.30,.203),vec3(.57,.76,.205),k),summer);
 a=mix(a,mix(vec3(.71,.378,.141),vec3(1.,.777,.26),k),fall);
 a=mix(a,mix(vec3(.686,.737,.917),vec3(.826,.852,.993),k),snow);
 return a;
}
float shade(vec3 p){
 vec2 uv=p.xz-vec2(catX-.07,.04);
 return (1.-(.57-.21*snow)*exp(-dot(uv*vec2(1.12,2.78),uv*vec2(1.12,2.78)))*(1.-jump*.65));
}
`
export function landscape(scene: T.Scene) {
  const u = {
    time: { value: 0 },
    dist: { value: 0 },
    summer: { value: 0 },
    fall: { value: 0 },
    snow: { value: 0 },
    catX: { value: 0 },
    jump: { value: 0 },
  }
  const land = new T.Mesh(
    new T.PlaneGeometry(60, 24),
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader:
        common +
        `void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader:
        common +
        `void main(){
    float path=1.-smoothstep(.08,.9,abs(world.z));
    vec3 c=groundColor(world);
    c=mix(c,vec3(1.,.85,.53),.25*path*(1.-snow));
    gl_FragColor=vec4(c*shade(world),smoothstep(-5.25,-2.35,world.z));
   }`,
    }),
  )
  land.rotation.x = -Math.PI / 2
  land.position.z = -4
  land.renderOrder = -5
  scene.add(land)
  const rng = random(767)
  // Static batches wrap in camera space. Each clump keeps its world-space wind phase.
  for (const type of [0, 1, 2]) {
    const pos: number[] = [],
      base: number[] = [],
      col: number[] = [],
      ix: number[] = [],
      extra: number[] = []
    const g = new T.BufferGeometry()
    const count = [41600, 3100, 3900][type]
    for (let i = 0; i < count; i++) {
      const x = rng() * 20 - 10,
        z = rng() * 9.25 - 4.85
      const path = Math.min(1, Math.max(0, (Math.abs(z) - 0.46) * 1.24))
      const thick = 0.66 + 0.27 * Math.sin(2.8 * x - 4 * z) + 0.19 * Math.sin(4.56 * x + 3 * z)
      const rot = rng() * 6.28,
        h = (0.064 + 0.178 * rng()) * (0.26 + path * (0.39 + thick)),
        w = 0.011 + rng() * 0.025
      const flowerH = (0.115 + 0.3 * rng()) * (0.52 + 0.57 * thick) * path
      const size = (0.035 + rng() ** 2 * 0.084) * (z > 1.47 ? 1.46 : z > 0 ? 0.75 : 1)
      const tilt = (rng() - 0.5) * 0.25
      const add = (
        dx: number,
        dy: number,
        dz: number,
        r: number,
        b: number,
        c: number,
        p: number,
      ) => {
        pos.push(dx, dy, dz)
        base.push(x, z, rot)
        col.push(r, b, c)
        extra.push(p, tilt)
      }
      const start = pos.length / 3
      if (type === 0) {
        const v = rng(),
          lean = (rng() - 0.5) * 0.25 * path
        add(-w, 0, 0, v, 0, 0, 0)
        add(w, 0, 0, v, 0, 0, 0)
        add(lean, h, Math.cos(rot) * 0.089, v, 0, 0, 1)
        ix.push(start, start + 1, start + 2)
      } else if (path > 0.41) {
        if (type === 1 && rng() > 0.21 + thick * 0.61) continue
        const wheat = type === 2
        const H = wheat ? (flowerH * 0.92 + 0.245) * (z > 0 ? 0.48 : 1) : flowerH
        const sw = wheat ? 0.006 : 0.008
        const stem = wheat ? [0.79, 0.47, 0.145] : [0.205, 0.5, 0.121]
        function vertex(dx: number, dy: number, dz: number, color: number[], f: number) {
          add(dx + tilt * dy, dy, dz, ...(color as [number, number, number]), f)
        }
        for (let j = 0; j < 4; j++) vertex(j % 2 ? sw : -sw, j < 2 ? 0 : H, 0, stem, j < 2 ? 0 : 1)
        ix.push(start, start + 1, start + 2, start + 1, start + 2, start + 3)
        if (wheat) {
          for (let j = 0; j < 10; j++) {
            const s = j % 2 ? 1 : -1,
              l = pos.length / 3
            const col = [1, 0.66 + rng() * 0.16, 0.238],
              y = H - 0.12 + j * 0.024
            vertex(0, y, 0, stem, 1)
            vertex(0.042 * s, y + 0.05, 0, col, 1)
            vertex(0.031 * s, y + 0.089, 0, [1, 0.89, 0.5], 1)
            vertex(0.062 * s, y + 0.176, 0, [1, 0.88, 0.45], 1)
            ix.push(l, l + 1, l + 2, l + 1, l + 2, l + 3)
          }
          continue
        }
        for (const dir of [-1, 1]) {
          const j = pos.length / 3,
            y = H * (0.3 + rng() * 0.37)
          vertex(0, y, 0, stem, 0.5)
          vertex(dir * 0.068, y + 0.015, 0, [0.32, 0.65, 0.105], 0.55)
          vertex(dir * 0.13, y + 0.114, 0, [0.76, 0.92, 0.215], 0.7)
          vertex(dir * 0.044, y + 0.083, 0, [0.486, 0.76, 0.1], 0.55)
          ix.push(j, j + 1, j + 2, j, j + 2, j + 3)
        }
        const pink = [1, 0.273, 0.529],
          petals = [
            [1, 1, 0.965],
            [1, 0.771, 0.155],
            pink,
            [1, 0.59, 0.769],
            [0.724, 0.566, 1],
            [1, 0.946, 0.99],
          ]
        const c = petals[Math.floor(rng() * petals.length)]
        const n = c === pink ? 7 : 9,
          face = 0.18 + 0.8 * rng(),
          sin = Math.sin(rot) * 0.67,
          cos = Math.sqrt(1 - sin * sin)
        function petal(a: number, r: number, y: number, color: number[]) {
          const dx = Math.cos(a) * r,
            d = Math.sin(a) * r
          vertex(
            (dx * cos - d * sin * face) * size,
            H + size * (dx * sin + d * face * cos + y),
            size * (-d * (1 - face) + y * 0.74),
            color,
            1,
          )
        }
        for (let j = 0; j < n; j++) {
          const a = (j / n) * Math.PI * 2 + rot,
            k = pos.length / 3,
            b = 2.63 / n
          petal(
            a,
            0.08,
            0,
            c.map((m) => m * 0.62),
          )
          petal(a - b, 0.76, 0.16, c)
          petal(
            a - b * 0.55,
            1,
            0.27,
            c.map((m) => m * 1.14),
          )
          petal(
            a + b * 0.55,
            1,
            0.27,
            c.map((m) => m * 1.14),
          )
          petal(a + b, 0.76, 0.16, c)
          ix.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 3, k + 4)
          petal(a, 0.39, 0.135, [1, 0.53, 0.003])
          petal(a + 6.29 / n, 0.39, 0.135, [1, 0.69, 0.044])
          petal(0, 0, 0.34, [1, 1, 0.31])
          ix.push(k + 5, k + 6, k + 7)
        }
      }
    }
    attribute(g, 'position', pos)
    attribute(g, 'root', base)
    attribute(g, 'tint', col)
    attribute(g, 'factor', extra, 2)
    g.setIndex(ix)
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: u,
        defines: { KIND: type },
        side: T.DoubleSide,
        vertexShader:
          common +
          `
     attribute vec3 root,tint; attribute vec2 factor;
     varying vec3 color;
     void main(){
       float x=mod(root.x-dist+10.,20.)-10., z=root.y;
       float h=1.;
       #if KIND==1
        h=1.-.82*summer-.99*fall-snow;
       #elif KIND==2
        h=fall*(z>0.?.67:.96);
       #else
        h=1.-snow*.954;
       #endif
       float gust=sin(time*2.3+root.z*.58+3.56*root.x+z*2.)*.044+.03*sin(time*3.2+z+root.x);
       h*=mix(.25,1.,smoothstep(-5.,-1.45,z));
       world=vec3(x,0.,z)+position*vec3(min(1.,h*1.4),h,1.);
       world.x+=factor.x*gust*h;
       vec3 base=vec3(x,0.,z);
       float lit=patchLight(base);
       #if KIND==0
       color=groundColor(base)*(.66+.36*tint.x+.39*factor.x);
       color+=vec3(.12,.105,.035)*factor.x;
       color=mix(color,vec3(.8,.84,1.),snow*.64);
       #else
       color=tint*(.72+.33*lit+.1*factor.x);
       #endif
       color*=shade(base);
       color=mix(color,vec3(.99,.96,.78),smoothstep(.4,5.,-z)*.49*(1.-snow));
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
       if(h<.043)gl_Position=vec4(3.,3.,3.,1.);
     }`,
        fragmentShader: common + `varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}`,
      }),
    )
    m.frustumCulled = false
    scene.add(m)

    if (type === 2) m.name = 'wheat'
    if (type === 1) m.name = 'flowers'
  }
  return u
}
