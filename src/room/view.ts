import {
  Box3,
  DoubleSide,
  MathUtils,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { messageIds, type MessageId } from '../ecard/card'
import { thresholdZ } from './porch'
import { installIsland } from './island'
import { entranceSeconds, flightSeconds, indoorOnlySeconds, roomProgress } from './entrance'
import { arrivalPosition, placeCamera } from './camera'
import { loadModels, releaseModels, shade } from './models'
import { type Point } from './layout'

const vertexShader = `
#include <colorspace_pars_fragment>
varying vec3 tint, pos, n;
void main(){
  tint = sRGBTransferOETF(vec4(color.rgb,1.)).rgb;
  pos = (modelMatrix * vec4(position, 1.)).xyz;
  n = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.);
}`

// Local gradients for the window, candles and fireplace avoid per-prop lights.
const roomShader = `
varying vec3 tint, pos, n;
uniform vec2 player;
uniform vec3 memories[${messageIds.length}];
uniform int memoryCount;

float remembered(){
  float glow = 0.;
  for (int i = 0; i < ${messageIds.length}; i++) {
    if(i >= memoryCount) break;
    vec3 offset = pos - memories[i];
    glow = max(glow, 1. - smoothstep(.015,.85,dot(offset,offset)));
  }
  return glow;
}
uniform float reveal, opening, threshold;

float pool(vec2 offset, vec2 radius){
  vec2 p = offset/radius;
  return exp(-dot(p,p));
}

vec3 floorColor(vec3 base, float d, float wave) {
  vec2 p = pos.xz;
  float grain = sin(p.y*176.+sin(p.x*2.8+p.y*35.)*2.) * sin(p.y*57.+p.x);
  float occlusion = .55*pool(p-vec2(0,.08),vec2(.99,.88))
    + .53*pool(p-vec2(-4.25,1.68),vec2(1.58,1.11))
    + .31*pool(p-vec2(-3.89,2.74),vec2(.58,.61))
    + .55*pool(p-vec2(1.94,3.32),vec2(.78,.66))
    + .51*pool(vec2(abs(p.x)-4.,p.y+3.41),vec2(1.66,1.09));
  float edge = smoothstep(4.,5.8,abs(p.x)) + smoothstep(3.5,4.7,-p.y);
  float plank = smoothstep(.0,.025,mod(p.y+4.6,.46));
  base *= .82*(1.-.54*edge)*(1.-occlusion)*(.87+.13*plank+.028*grain);
  vec2 ray = vec2(p.x-.18*(p.y+4.25),p.y);
  float column = smoothstep(.046,.103,abs(mod(ray.x+.42,.84)-.42));
  float moonbeam = column*(1.-smoothstep(1.55,1.7,abs(ray.x)))*smoothstep(1.12,3.9,-p.y);
  float fire = pool(p-vec2(3.74,-2.68),vec2(.68,1.41));
  base += wave*(vec3(.24,.36,.57)*moonbeam+vec3(.8,.4,.015)*fire);
  return base*(.46+.54*smoothstep(.09,.66,d));
}

void main(){
  vec3 normal = normalize(n);
  // Limit the room behind the exterior to the opening in the front wall.
  if(threshold>=0. && cameraPosition.z>${thresholdZ + 0.12}) {
    vec3 hit = mix(cameraPosition,pos,(cameraPosition.z-${thresholdZ})/(cameraPosition.z-pos.z));
    if(abs(hit.x)>1.29 || hit.y>3.48 || hit.y<-.06) discard;
  }
  vec3 view = normalize(cameraPosition-pos);
  float d = distance(pos.xz,player);
  float aura = (1.-smoothstep(.24,3.35,d))*(1.-smoothstep(1.,3.,pos.y));
  // The farthest corner is under 15 units from any reachable position.
  float radius = 17. * reveal;
  float wave = 1. - smoothstep(radius-2., radius, d);
  float memory = wave < 1. ? remembered() * (1.-wave) : 0.;
  float visible = max(max(aura,wave),.56*memory);
  float moon = distance(pos,vec3(0.,2.78,-4.12));
  float fire = distance(pos,vec3(4.,.87,-2.89));
  float wick = distance(pos,vec3(4.53,2.54,-3.47));
  float sky = exp(-moon*moon*.27);
  float flame = exp(-fire*fire*.58)+exp(-wick*wick*1.72);
  float rim = pow(1.-abs(dot(normal,view)),2.);
  float key = max(dot(normal,normalize(vec3(-.51,.64,.58))),0.);
  float bounce = max(dot(normal,normalize(vec3(.5,.48,-.68))),0.);
  float sun = max(dot(normal,normalize(vec3(4.,1.,-2.83)-pos)),0.);
  vec3 light = vec3(.43,.37,.56)+vec3(.59,.59,.54)*key+vec3(.33,.42,.61)*bounce;
  light += vec3(.04,.33,.68)*sky+vec3(1.05,.45,.04)*flame*(.69+sun);
  vec3 rgb = tint*light + (.095*rim+.125*bounce)*vec3(.67,.51,1.);
  rgb += vec3(.405,.146,.009)*flame + vec3(.015,.084,.21)*sky;
  if(pos.z < -4. && abs(pos.x)<2.) rgb += vec3(.2,.22,.13)*smoothstep(.79,.94,tint.g);
  else if(pos.z < -4. && tint.g>.84) rgb += vec3(.24,.35,.4);
  if(pos.z < -3.9 && pos.y>4.) rgb+=vec3(.106,.056,.073)*smoothstep(4.,6.4,pos.y);
  if(tint.r>.84 && tint.g>.51 && tint.b<.62) rgb+=vec3(.33,.15,.03)*(.33+key+rim);
  if(pos.y<.07) rgb = floorColor(rgb,d,wave);
  float sheen = pow(max(0.,dot(normal,normalize(view+vec3(-.53,.54,.08)))),22.);
  rgb += vec3(1.,.86,.67)*sheen*.32*smoothstep(.1,.47,pos.y);
  rgb *= 1.-.31*smoothstep(3.6,5.65,abs(pos.x))*(1.-smoothstep(0.,.7,pos.y));
  if(pos.y>.08 && pos.x>2.4 && pos.y<2.9 && pos.z< -2.6)
    rgb *= vec3(1.,.84,.73);
  vec3 dim = rgb * vec3(.185,.163,.294);
  dim += vec3(.018,.021,.105)*sky;
  // The opening lights only the window. Full room lighting stays tied to the gift.
  dim += opening * sky * vec3(.31,.48,.47) * rgb;
  rgb = mix(dim, rgb, visible);
  rgb += vec3(.43,.23,.05) * (memory + 2. * wave * (1.-wave));
  rgb += vec3(.465,.242,.033)*aura*(1.-.55*wave)*smoothstep(.08,.78,d);
  if(tint.r>.99 && tint.g>.84 && pos.z>3.) rgb+=vec3(.51,.39,.022);
  if(pos.y>.08 && pos.y<1.4 && pos.z>2.76 && pos.x>1.25) rgb+=vec3(.2,.05,.0);
  rgb=mix(rgb,vec3(1.,.71,.21),max(0.,threshold));
  gl_FragColor=vec4(rgb,1.);
}`

const ghostShader = `
varying vec3 tint, n, pos;
void main(){
  vec3 normal=normalize(n);
  float edge=pow(1.-abs(dot(normal,normalize(cameraPosition-pos))),2.);
  float folds=dot(normal,normalize(vec3(-.4,.32,.7)));
  vec3 fabric=tint*(.91+.13*folds)+vec3(.145,.084,.039)*(1.-smoothstep(.38,1.5,pos.y));
  float outdoor=smoothstep(3.6,5.1,pos.z);
  fabric*=mix(vec3(1.),vec3(.93,.87,.98)+.17*folds,outdoor);
  gl_FragColor=vec4(fabric+vec3(.23,.24,.33)*edge,1.);
}`

async function sceneObjects(exterior: boolean) {
  const { room, ghost, island } = await loadModels(exterior)
  const scene = new Scene()
  scene.add(room, ghost)
  let porch = island && installIsland(scene, island, ghost, vertexShader)
  const threshold = { value: -1 }
  const memories = messageIds.map(() => new Vector3())
  const memoryCount = { value: 0 }
  function remember(ids: readonly MessageId[]) {
    while (memoryCount.value < ids.length) {
      const index = memoryCount.value++
      const item = room.getObjectByName(ids[index])!
      new Box3().setFromObject(item).getCenter(memories[index])
    }
  }
  const player = new Vector2()
  const reveal = { value: 0 }
  const opening = { value: 0 }
  const settings = { vertexColors: true, side: DoubleSide, vertexShader }
  shade(
    room,
    new ShaderMaterial({
      ...settings,
      fragmentShader: roomShader,
      uniforms: {
        player: { value: player },
        reveal,
        opening,
        threshold,
        memories: { value: memories },
        memoryCount,
      },
    }),
  )
  shade(ghost, new ShaderMaterial({ ...settings, fragmentShader: ghostShader }))
  const duration = porch ? entranceSeconds : indoorOnlySeconds
  function fly(camera: PerspectiveCamera, progress: number) {
    const t = progress * duration
    if (porch && t < flightSeconds) {
      threshold.value = porch.draw(camera, t)
      room.visible = threshold.value >= 0
      player.set(ghost.position.x, ghost.position.z)
      opening.value = 1
      return -1
    }
    if (porch) {
      porch.dispose()
      porch = undefined
      room.visible = true
      threshold.value = -1
    }
    return roomProgress(progress, duration)
  }
  return { player, reveal, opening, room, ghost, scene, fly, duration, remember }
}

export async function makeView(canvas: HTMLCanvasElement, exterior = true) {
  const { player, reveal, opening, room, ghost, scene, fly, duration, remember } =
    await sceneObjects(exterior)
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const camera = new PerspectiveCamera(27, 1, 0.1, 120)
  const lid = room.getObjectByName('giftLid')!
  const flames = room.getObjectByName('flames')!
  const fire = room.getObjectByName('fire')!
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
    camera.updateProjectionMatrix()
  }
  function draw(end: Point, light: number, t: number, progress = 1) {
    progress = fly(camera, progress)
    if (progress < 0) return renderer.render(scene, camera)
    const p = arrivalPosition(end, progress)
    opening.value = 1 - MathUtils.smoothstep(progress, 0.18, 0.65)
    reveal.value = light
    const lift = MathUtils.smoothstep(light, 0, 0.35)
    player.set(p.x, p.z)
    lid.position.y = 0.846 + lift * 0.52
    lid.rotation.z = lift * -0.23
    flames.scale.y = 1 + 0.013 * Math.sin(t * 7)
    fire.scale.y = 1 + 0.04 * Math.sin(t * 9)
    ghost.position.set(p.x, 1 + 0.065 * Math.sin(t * 3), p.z)
    placeCamera(camera, p, progress, light)
    renderer.render(scene, camera)
  }
  function project(point: [number, number, number]) {
    projection.set(...point).project(camera)
    return { x: ((1 + projection.x) * size.x) / 2, y: ((1 - projection.y) * size.y) / 2 }
  }
  function pick(x: number, y: number) {
    ray.setFromCamera(new Vector2((x * 2) / size.x - 1, 1 - (y * 2) / size.y), camera)
    const hit = ray.intersectObjects(room.children, false)[0]?.object.name
    const name = hit === 'giftLid' ? 'gift' : hit === 'flames' ? 'candles' : hit
    return { name, point: ray.ray.intersectPlane(ground, new Vector3()) }
  }
  function dispose() {
    releaseModels(scene)
    renderer.dispose()
  }
  return { resize, draw, project, pick, dispose, duration, remember, info: renderer.info }
}
