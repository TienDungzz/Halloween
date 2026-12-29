import {
  DoubleSide,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  SphereGeometry,
  type Group,
  type PerspectiveCamera,
  type Scene,
  Vector3,
} from 'three'
import { shade, releaseModels } from './models'
import { flight, ghostFlight, porchCamera, islandScale, thresholdZ } from './porch'

const islandShader = `
varying vec3 tint,pos,n;
uniform float openDoor;
uniform vec3 shadow;
float pool(vec3 d) {return exp(-dot(d,d));}
void main() {
  vec3 p=(pos-vec3(0.,-${0.2 * islandScale},${thresholdZ}))/${islandScale};
  // Hide roof geometry only on rays through the open arch, including on tall screens.
  if(openDoor>0. && p.z<-.42 && p.y>2.46) {
    float t=(cameraPosition.z-${thresholdZ})/(cameraPosition.z-pos.z);
    if(mix(cameraPosition.y,pos.y,t)<3.48) discard;
  }
  vec3 N=normalize(n);
  vec3 V=normalize(cameraPosition-pos);
  vec3 L=normalize(vec3(-.48,.71,.57));
  float key=max(dot(N,L),0.);
  float rim=pow(1.-abs(dot(N,V)),2.);
  float side=max(dot(N,normalize(vec3(.75,.51,-.3))),0.);
  float spec=pow(max(dot(N,normalize(L+V)),0.),23.);
  vec3 rgb=tint*(vec3(.452,.327,.536)+vec3(.72,.68,.60)*key+vec3(.32,.27,.56)*side);
  rgb+=.17*spec+vec3(.25,.19,.44)*rim*(.3+side);
  float ground=1.-smoothstep(.08,.33,p.y);
  float contact=pool((p-vec3(0.,.12,-.46))/vec3(2.85,.6,1.68))
    +pool((p-vec3(-2.18,.11,1.84))/vec3(.89,.32,.71))
    +pool((p-vec3(2.,.11,1.84))/vec3(.87,.35,.74));
  rgb*=1.-ground*.65*contact;
  rgb*=1.-.48*pool((p-shadow)*vec3(2.2,4.,3.3));
  float head=pool((p-vec3(-2.18,.61,2.34))*1.89);
  float brew=pool((p-vec3(2.,1.16,1.84))*1.78);
  rgb+=vec3(.77,.25,.02)*head+vec3(.68,.041,.8)*brew;
  if(tint.g>.8 && tint.r>.95) rgb+=vec3(.66,.45,.03);
  if(tint.b>.91 && tint.r>.77) rgb+=vec3(.37,.18,.48);
  float frame=pool((p-vec3(0.,1.27,0.))*vec3(.83,.66,1.));
  rgb+=vec3(1.,.49,.035)*openDoor*(frame*.84+ground*pool((p-vec3(.18,.22,.77))*vec3(1.35,1.,.86)));
  float lamp=pool((vec3(abs(p.x),p.yz)-vec3(1.68,1.61,.11))*vec3(1.8,1.39,1.7));
  rgb+=vec3(.35,.17,.016)*lamp+vec3(.16,.04,.012)*frame;
  float shade=pool((p-vec3(0.,2.83,.07))*vec3(.31,2.6,1.63));
  rgb*=1.-.43*shade;
  float jamb=abs(length(vec2(p.x,max(0.,p.y-1.55)))-.93);
  rgb*=1.-.44*pool(vec3(jamb*5.8,p.z*8.,0.));
  rgb+=vec3(.92,.69,.12)*openDoor*pool(vec3((jamb-.145)*28.,(p.z+.07)*6.,0.));

  gl_FragColor=vec4(rgb,1.);
}`

function arms(root: Group) {
  const shape = new SphereGeometry(1, 16, 10)
  const fabric = new MeshBasicMaterial({ color: 0xfff0e6 })
  return [-1, 1].map((side) => {
    const arm = new Mesh(shape, fabric)
    arm.scale.set(0.24, 0.106, 0.11)
    root.add(arm)
    return (t: number, x: number, y: number, z: number) => {
      const reach =
        side === 1 ? MathUtils.smoothstep(t, 1.95, 2.51) * (1 - MathUtils.smoothstep(t, 2.64, 3.02)) : 0
      arm.visible = t < 4.12
      arm.position.set(x + side * 0.34, y - 0.04 + 0.122 * reach, z - 0.065 - 0.206 * reach)
      arm.rotation.set(0, side * (0.15 + reach), side * 0.255)
    }
  })
}

export function installIsland(scene: Scene, root: Group, ghost: Group, vertexShader: string) {
  const openDoor = { value: 0 }
  const shadow = { value: new Vector3() }
  const door = root.getObjectByName('door')!
  root.position.set(0, -0.2 * islandScale, thresholdZ)
  root.scale.setScalar(islandScale)
  shade(
    root,
    new ShaderMaterial({
      vertexColors: true,
      side: DoubleSide,
      vertexShader,
      fragmentShader: islandShader,
      uniforms: { openDoor, shadow },
    }),
  )
  const wave = arms(root)
  scene.add(root)
  return {
    draw(camera: PerspectiveCamera, t: number) {
      const { door: angle, enter } = flight(t)
      const p = ghostFlight(t)
      porchCamera(camera, t)
      door.rotation.y = angle * Math.PI * 0.515
      openDoor.value = angle
      ghost.position.set(p.x, p.y, p.z)
      ghost.rotation.y = p.yaw
      const x = p.x / islandScale,
        y = p.y / islandScale + 0.2,
        z = (p.z - thresholdZ) / islandScale
      shadow.value.set(x, 0.169, z)
      wave.forEach((move) => move(t, x, y, z))
      root.visible = camera.position.z > thresholdZ + 0.12
      return angle > 0 ? (1 - enter) * 0.86 : -1
    },
    dispose() {
      scene.remove(root)
      releaseModels(root)
      ghost.rotation.y = 0
    },
  }
}
