import * as T from 'three'

export function screen(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const loader = new T.TextureLoader()
  const embedded: Record<string, string> = JSON.parse(
    document.getElementById('landscapes')?.textContent || '{}',
  )
  const maps = ['spring', 'summer', 'autumn', 'winter'].map((k) =>
    loader.load(embedded[k] ?? './' + k + '.jpg'),
  )
  const u = {
    spring: { value: maps[0] },
    summer: { value: maps[1] },
    fall: { value: maps[2] },
    winter: { value: maps[3] },
    season: { value: 0 },
    ratio: { value: 1 },
    pan: { value: 0 },
  }
  const vertexShader = 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}'
  const plane = new T.PlaneGeometry(2, 2)
  const bg = new T.Mesh(
    plane,
    new T.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      vertexShader,
      fragmentShader: `
 varying vec2 st;
 uniform sampler2D spring,summer,fall,winter;
 uniform float season,ratio,pan;
 void main(){
   float w=min(.907,ratio/2.48);
   vec2 uv=vec2(.5+(st.x-.5)*w+pan*(1.-w),.443+(st.y-.5)*min(.884,2.18/ratio));
   float lod=.54+(1.-smoothstep(.23,.61,st.y))*.62;
   vec3 c=mix(textureLod(spring,uv,lod).rgb,textureLod(summer,uv,lod).rgb,min(1.,season));
   c=mix(c,textureLod(fall,uv,lod).rgb,clamp(season-1.,0.,1.));
   c=mix(c,textureLod(winter,uv,lod).rgb,max(0.,season-2.));
   gl_FragColor=vec4(c,1.);
 }`,
    }),
  )
  bg.frustumCulled = false
  bg.renderOrder = -15
  scene.add(bg)
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const post = new T.Scene()
  const res = new T.Vector2()
  const out = new T.Mesh(
    plane,
    new T.ShaderMaterial({
      uniforms: {
        tex: { value: target.texture },
        dep: { value: target.depthTexture },
        res: { value: res },
      },
      depthTest: false,
      vertexShader,
      fragmentShader: `
 varying vec2 st;
 uniform sampler2D tex,dep;uniform vec2 res;
 void main(){
   float d=texture2D(dep,st).x;
   float z=4./(40.-d*39.9);
   vec3 c=texture2D(tex,st).rgb;
   float blur=max(smoothstep(.82,3.28,8.18-z)*.009,(1.-step(22.,z))*smoothstep(.88,4.7,z-8.24)*.004)*res.y;
   if(blur>.42){
     vec3 total=c;
     for(int i=1;i<=22;i++){
       float a=float(i)*2.39996;
       vec2 offset=vec2(cos(a),sin(a))*sqrt(float(i)/22.);
       total+=texture2D(tex,st+offset*blur/res).rgb;
     }
     c=total/23.;
   }
   vec2 p=st*2.-1.;
   c*=1.-.085*dot(p,p);
   gl_FragColor=vec4(c,1.);
 }`,
    }),
  )
  out.frustumCulled = false
  post.add(out)
  return {
    u,
    res,
    resize() {
      renderer.getDrawingBufferSize(res)
      target.setSize(res.x, res.y)
      u.ratio.value = camera.aspect
    },
    draw() {
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(post, camera)
    },
  }
}
