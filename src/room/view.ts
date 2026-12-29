import {
  DoubleSide,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { architecture } from './architecture'
import { type Point } from './layout'
import { furnish, ghostShape } from './props'
import { Shapes } from './shapes'

const vertexShader = `
varying vec3 tint, pos, n;
void main(){
  tint = color;
  pos = (modelMatrix * vec4(position, 1.)).xyz;
  n = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.);
}`

const roomShader = `
varying vec3 tint, pos, n;
uniform vec2 player;
uniform float reveal;
void main(){
  float facing = .66 + .37 * max(0.,dot(n,normalize(vec3(-.35,.84,.55))));
  float d = distance(pos.xz, player);
  float aura = 1.-smoothstep(.4, 3.2, d);
  float fire = length(pos-vec3(4.,1.,-3.));
  float moon = length(pos-vec3(0.,2.4,-4.));
  float flame = exp(-fire*fire*.42);
  float sky = exp(-moon*moon*.23);
  vec3 ambient = mix(vec3(.21,.19,.36),vec3(.88,.82,.94),reveal);
  vec3 light = ambient + vec3(.11,.27,.45)*sky + vec3(.45,.18,.06)*flame;
  light += vec3(.94,.71,.43)*aura*(1.-reveal*.62);
  vec3 rgb = tint * light * facing;
  rgb += vec3(.17,.095,.015)*(aura+flame) + vec3(.025,.042,.15)*sky;
  if (tint.r>.99 && tint.g>.84 && pos.z>3.) rgb+=vec3(.45,.36,.02);
  if (pos.z< -4.26 && pos.y>1. && tint.g>.93) rgb+=vec3(.16,.29,.31);
  if (tint.r>.98 && pos.z< -2.8 && pos.x>2.4 && pos.y<2.7) rgb*=.35+.65*max(aura,reveal);
  rgb+=vec3(.08,.16,.29)*sky*reveal;
  if(pos.z< -4.) rgb*=.7+.3*max(aura,reveal);
  if(pos.y<.06 && pos.z< -1.) {
    float stripe = smoothstep(.1,.17,abs(mod(pos.x+.63,1.26)-.63));
    rgb += vec3(.08,.2,.33)*stripe*reveal*exp(-pos.x*pos.x*.38)*smoothstep(1.,3.6,-pos.z);
  }
  if (pos.y<.06) rgb*=.55+.45*smoothstep(.1,.69,d);
  gl_FragColor = vec4(rgb,1.);
}`

const ghostShader = `
varying vec3 tint, n;
void main(){
  float rim = pow(1.-abs(dot(normalize(n),vec3(0.,.6,.8))),2.);
  gl_FragColor = vec4(tint * (.96+.09*n.y) + vec3(.06,.16,.28)*rim,1.);
}`

function sceneObjects() {
  const shapes = new Shapes()
  architecture(shapes)
  furnish(shapes)
  const player = new Vector2()
  const reveal = { value: 0 }
  const settings = { vertexColors: true, side: DoubleSide, vertexShader }
  const room = shapes.mesh(
    new ShaderMaterial({
      ...settings,
      fragmentShader: roomShader,
      uniforms: { player: { value: player }, reveal },
    }),
  )
  const ghost = ghostShape().mesh(new ShaderMaterial({ ...settings, fragmentShader: ghostShader }))
  return { player, reveal, room, ghost }
}

export function makeView(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(27, 1, 0.1, 120)
  const { player, reveal, room, ghost } = sceneObjects()
  scene.add(room, ghost)
  const ground = new Plane(new Vector3(0, 1, 0), 0)
  const ray = new Raycaster()
  const projection = new Vector3()
  const size = new Vector2()
  function resize() {
    const { width, height } = canvas.getBoundingClientRect()
    size.set(width, height)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = (360 / Math.PI) * Math.atan(Math.max(12.35, 13.7 / camera.aspect) / 50)
    camera.updateProjectionMatrix()
  }
  function draw(p: Point, lit: boolean, dt: number, t: number) {
    reveal.value = Math.min(1, reveal.value + (lit ? dt * 1.2 : 0))
    player.set(p.x, p.z)
    ghost.position.set(p.x, 1 + 0.065 * Math.sin(t * 3), p.z)
    const x = 0.045 * p.x,
      z = 0.06 * p.z
    camera.position.set(x, 17.68, z + 20)
    camera.lookAt(x, 2.68, z)
    renderer.render(scene, camera)
  }
  function project(point: [number, number, number]) {
    projection.set(...point).project(camera)
    return { x: ((1 + projection.x) * size.x) / 2, y: ((1 - projection.y) * size.y) / 2 }
  }
  function floorPoint(x: number, y: number) {
    ray.setFromCamera(new Vector2((x * 2) / size.x - 1, 1 - (y * 2) / size.y), camera)
    return ray.ray.intersectPlane(ground, new Vector3())
  }
  function dispose() {
    for (const mesh of [room, ghost]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    renderer.dispose()
  }
  return { resize, draw, project, floorPoint, dispose }
}
