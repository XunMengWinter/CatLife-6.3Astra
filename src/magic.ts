import * as T from 'three'
import { group, stroke, ball, attribute, random, tau } from './common'
function wingTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!
  // Two lobes of one wing, from the thorax out to the luminous leading edge.
  const outline = new Path2D(
    'M 224 481 C 232 260 313 57 469 17 C 522 21 492 198 410 298 Q 378 331 334 351 C 373 416 298 506 224 481 M 228 481 C 160 492 52 465 37 355 C 20 220 185 198 249 366 Z',
  )
  const g = c.createRadialGradient(216, 462, 12, 270, 300, 332)
  g.addColorStop(0, '#ff8022')
  g.addColorStop(0.48, '#ffb209')
  g.addColorStop(0.85, '#ffed56')
  g.addColorStop(1, '#ffffbc')
  c.fillStyle = g
  c.fill(outline)
  c.strokeStyle = '#ff9100'
  c.lineWidth = 16
  c.stroke(outline)
  c.save()
  c.clip(outline)
  c.strokeStyle = '#fffaaa'
  c.lineWidth = 7
  c.stroke(outline)
  c.lineWidth = 4
  for (const [x, y] of [
    [463, 39],
    [496, 120],
    [467, 215],
    [425, 286],
    [337, 352],
    [40, 335],
    [94, 255],
    [75, 426],
    [164, 465],
  ]) {
    c.beginPath()
    c.moveTo(224, 481)
    c.quadraticCurveTo((x + 200) / 2, (y + 393) / 2, x, y)
    c.stroke()
    c.beginPath()
    c.arc(x * 0.91 + 21, y * 0.91 + 28, 10, 0, tau)
    c.fillStyle = '#fffeda'
    c.fill()
  }
  c.restore()
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function magic(scene: T.Scene) {
  const butterfly = group(scene),
    wings: T.Group[] = []
  const wingMat = new T.MeshBasicMaterial({
    map: wingTexture(),
    side: T.DoubleSide,
    transparent: true,
    alphaTest: 0.05,
  })
  for (const s of [-1, 1]) {
    const g = group(butterfly)
    wings.push(g)
    const mesh = new T.Mesh(new T.PlaneGeometry(0.47, 0.446), wingMat)
    mesh.position.set(0.021, 0.201, 0)
    g.add(mesh)
    stroke(
      butterfly,
      [
        [0.085, 0.01, 0],
        [0.138, 0.066, 0.032 * s],
        [0.175, 0.073, 0.061 * s],
      ],
      0.004,
      '#ffb31f',
    )
  }
  ball(butterfly, '#b65b0a', 0, 0, 0, 0.125, 0.021, 0.022)
  ball(butterfly, '#ffdf46', 0.11, 0, 0, 0.03, 0.031, 0.029)
  const rng = random(232),
    n = 620,
    points = new T.BufferGeometry(),
    params: number[] = [],
    xyz: number[] = []
  for (let i = 0; i < n; i++) {
    params.push(rng(), rng(), rng(), rng())
    xyz.push(0, 0, 0)
  }
  attribute(points, 'param', params, 4)
  attribute(points, 'position', xyz)
  const u = {
    time: { value: 0 },
    move: { value: 0 },
    size: { value: 0 },
    snow: { value: 0 },
    fall: { value: 0 },
    summer: { value: 0 },
  }
  const dots = new T.Points(
    points,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.NormalBlending,
      vertexShader: `
    attribute vec4 param;uniform float size,time,move,snow,fall,summer;
    varying vec4 tint;varying float kind,angle;
    void main(){
      vec3 p=position;
      float diam=0.,life=1.;
      angle=param.z*18.+time*(.55+param.x);
      kind=0.;
      if(gl_VertexID==0){
        kind=4.;diam=1.39;tint=vec4(1.,.75,.045,.58);
      }else if(gl_VertexID<99){
        life=1.-float(gl_VertexID)/99.;
        diam=(.018+.086*pow(param.y,3.))*(.38+life);
        kind=param.z>.75?2.:1.;tint=vec4(1.,.88,.18,life);
      }else{
        p.x=mod(param.x*16.-move*(.46+.48*param.z)-.32*time+sin(angle)*.29,16.)-8.;
        p.y=mod(param.y*6.-time*(.24+.27*param.w),6.)-.4;
        p.z=param.z*8.4-5.5;
        diam=.018+.09*param.w*param.w;
        tint=vec4(1.,.97,.61,.43+.41*sin(angle*3.));
        if(param.w>.87)kind=2.;
        if(gl_VertexID<250){
           kind=3.;
           tint=mix(vec4(1.,.69,.81,.91),vec4(.61,.89,.22,.56),summer);
           tint=mix(tint,vec4(1.,.44,.054,.95),fall);
           diam=(.049+.104*param.w)*(1.+.65*fall);
        }
        if(snow>.02){
          tint=mix(tint,vec4(.97,.99,1.,.91),snow);
          if(snow>.5)kind=0.;
          diam=mix(diam,.029+.078*param.w,snow);
        }
      }
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=max(1.,size*diam/-mv.z);
    }`,
      fragmentShader: `
    varying vec4 tint;varying float kind,angle;
    void main(){
     vec2 p=gl_PointCoord*2.-1.;float r=length(p);
     vec4 c=tint;
     if(kind==4.){c.a*=pow(max(0.,1.-r),2.);}
     else if(kind==3.){
      p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
      p.x*=1.25+1.45*abs(sin(angle*2.));
      c.a*=1.-smoothstep(.68,.94,length(p)+p.y*.12);
      c.rgb+=.19*p.x;
     }else{
      float a=exp(-r*r*4.);
      if(kind==2.)a+=max(0.,1.-abs(p.x*p.y)*33.-r);
      if(kind==1.||kind==2.){
        c.rgb=mix(vec3(1.,.59,.009),vec3(1.,1.,.65),smoothstep(.24,.82,a));
        a*=1.8;
      }
      c.a*=a;
     }
     gl_FragColor=c;
    }`,
    }),
  )
  dots.frustumCulled = false
  dots.renderOrder = 6
  scene.add(dots)
  return (
    t: number,
    dist: number,
    x: number,
    y: number,
    h: number,
    summer: number,
    fall: number,
    snow: number,
    rest: number,
  ) => {
    butterfly.position.set(x, y, 0.37)
    butterfly.rotation.set(-0.48 + 0.27 * Math.cos(t * 4), -0.45, 0.245 + 0.14 * Math.sin(t * 4))
    wings.forEach(
      (w, i) => (w.rotation.x = (i ? 1 : -1) * (0.84 + (0.53 - 0.17 * rest) * Math.sin(t * 21))),
    )
    u.time.value = t
    u.move.value = dist
    u.size.value = h
    u.summer.value = summer
    u.fall.value = fall
    u.snow.value = snow
    const attr = points.attributes.position
    for (let i = 0; i < 99; i++) {
      const k = i / 99,
        spread = k * 0.57
      attr.setXYZ(
        i,
        x - k * 1.65 * (1 - rest) + spread * (params[4 * i] - 0.5),
        y +
          spread * (params[4 * i + 1] - 0.55) -
          k * (0.46 + 0.21 * Math.cos(6 * t - 6 * k)) * (1 - rest),
        0.35 + 0.36 * k * params[4 * i + 3],
      )
    }
    attr.needsUpdate = true
  }
}
