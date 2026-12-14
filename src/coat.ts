import * as T from 'three'
import { V, tau, attribute, random, rgb, smooth } from './common'

// Each surface has a closed undercoat and a field of tapered, combed guard hairs.
type Vec = T.Vector3
type Tone = (n: Vec) => [string, string, number]
type Groom = (n: Vec) => Vec
type Shape = (n: Vec) => Vec
const rand = random(374)
export class Coat {
  uniforms = {
    age: { value: 0 },
    silver: { value: 0 },
    time: { value: 0 },
    light: { value: 1 },
    cool: { value: 0 },
  }
  material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: this.uniforms,
    vertexShader: `
   attribute vec3 young,adult;
   attribute vec2 detail;
   uniform float age,silver,time,light,cool;
   varying vec3 tint;
   void main(){
     vec3 p=position;
     vec3 N=normalize(normalMatrix*normal);
     if(detail.y>0.5){
       float s=clamp((.84-p.x)/1.68,0.,1.);
       p.y+=s*(.27*sin(time*2.6-s*4.5)+.45*s+.13*sin(time*3.8-s*5.)-.19*sin(3.14*s));
       p.z+=.27*s*sin(time*2.4-3.*s);
     }
     vec4 mv=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mv;
     vec3 base=mix(young,adult,age);
     base=mix(base,vec3(.96,.94,.91),silver*.5);
     float sun=dot(N,normalize(vec3(.53,.78,-.33)));
     float edge=pow(1.-abs(dot(N,normalize(-mv.xyz))),3.);
     float key=clamp(.53+.52*sun+.1*N.z,0.,1.);
     vec3 fill=mix(vec3(.678,.64,.70),vec3(1.11,1.07,1.01),key);
     fill=mix(fill,fill*vec3(.81,.88,1.05),cool*.76);
     float rim=(.25+edge*.9)*smoothstep(.03,1.,sun);
     tint=base*fill*light+vec3(1.,.8,.48)*rim*(.38+detail.x*.25)+.08*edge;
     tint+=vec3(.042,.039,.036)*detail.x;
   }`,
    fragmentShader: 'varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}',
  })
  patch(
    parent: T.Object3D,
    at: number[],
    size: number[],
    count: number,
    tone: Tone,
    groom: Groom,
    shape?: Shape,
    tail = false,
  ) {
    const geo = new T.BufferGeometry(),
      pos: number[] = [],
      norm: number[] = [],
      a: number[] = [],
      b: number[] = [],
      d: number[] = [],
      ix: number[] = []
    const sc = new V(...size)
    const point = (n: Vec) => (shape ? shape(n) : n.clone().multiply(sc))
    const cols = new Map<string, T.Color>()
    function color(s: string) {
      if (!cols.has(s)) cols.set(s, rgb(s))
      return cols.get(s)!
    }
    function strand(n: Vec, hair: boolean) {
      const p = point(n),
        normal = n.clone().divide(sc).normalize()
      const [start, end, brightness] = tone(n)
      const m = brightness * (hair ? 0.94 + 0.12 * rand() : 0.97)
      const c1 = color(start),
        c2 = color(end)
      function add(pt: Vec, k: number) {
        pos.push(pt.x, pt.y, pt.z)
        norm.push(normal.x, normal.y, normal.z)
        a.push(c1.r * m, c1.g * m, c1.b * m)
        b.push(c2.r * m, c2.g * m, c2.b * m)
        d.push(k, +tail)
      }
      if (!hair) {
        add(p, 0)
        return
      }
      const v = groom(n).multiplyScalar(0.4 + rand() * 0.8)
      const jitter = () => rand() - 0.5
      v.addScaledVector(new V(jitter(), jitter(), jitter()), v.length() * 0.48)
      const w = new V(jitter(), jitter(), jitter())
        .cross(v)
        .normalize()
        .multiplyScalar((0.002 + rand() * 0.005) * (tail ? 1.65 : 1))
      const i = pos.length / 3
      p.addScaledVector(normal, -0.003)
      add(p.clone().sub(w), -0.45)
      add(p.clone().add(w), -0.45)
      add(p.add(v), 1)
      ix.push(i, i + 1, i + 2)
    }
    const ny = count > 8000 ? 48 : 22,
      nx = ny * 2
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++) {
        const t = (y * Math.PI) / ny,
          u = (x * tau) / nx,
          i = y * (nx + 1) + x
        strand(new V(Math.cos(u) * Math.sin(t), Math.cos(t), Math.sin(u) * Math.sin(t)), false)
        if (x && y) ix.push(i - 1, i - nx - 2, i, i - nx - 2, i - nx - 1, i)
      }
    for (let i = 0; i < count; i++) {
      const y = 2 * rand() - 1,
        u = rand() * tau,
        r = Math.sqrt(1 - y * y)
      strand(new V(r * Math.sin(u), y, r * Math.cos(u)), true)
    }
    attribute(geo, 'position', pos)
    attribute(geo, 'normal', norm)
    attribute(geo, 'young', a)
    attribute(geo, 'adult', b)
    attribute(geo, 'detail', d, 2)
    geo.setIndex(ix)
    const mesh = new T.Mesh(geo, this.material)
    parent.add(mesh)
    mesh.position.set(...(at as [number, number, number]))
    return mesh
  }
}
export const white = '#fffaf3'
export function pale(n: Vec): [string, string, number] {
  return [white, white, 0.99 + 0.04 * n.y]
}
export const down = (n: Vec) => new V(n.x * 0.041, n.y * 0.045 - 0.023, n.z * 0.041)
export function mask(n: Vec): [string, string, number] {
  const x = Math.abs(n.x),
    y = n.y
  const border = 0.185 + 0.335 * Math.abs(y - 0.12) + 0.42 * Math.max(0, -y)
  const edge = x - border + 0.026 * Math.sin(23 * y + 6 * n.z) + 0.08 * (rand() - 0.5)
  const shade = smooth(-0.49, -0.1, y) * smooth(-0.07, 0.08, edge)
  const cap = smooth(0.68, 1, y) * smooth(0.16, -0.22, n.z)
  const k = Math.max(cap, shade)
  return k > 0.66
    ? ['#b8a49a', '#594340', 0.94 + 0.18 * y + 0.12 * (1 - k)]
    : k > 0.1
      ? ['#eadbd3', '#ab9283', 1]
      : [white, white, 1]
}
