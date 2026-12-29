import { Mesh, type Material, type Object3D } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import roomUrl from '../models/room.glb?url'
import ghostUrl from '../models/ghost.glb?url'

export function releaseModels(root: Object3D) {
  const materials = new Set<Material>()
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    materials.add(object.material)
  })
  materials.forEach((material) => material.dispose())
}

export async function loadModels() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [room, ghost] = await Promise.all([loader.loadAsync(roomUrl), loader.loadAsync(ghostUrl)])
  return { room: room.scene, ghost: ghost.scene }
}

export function shade(root: Object3D, material: Material) {
  const original = new Set<Material>()
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    original.add(object.material)
    object.material = material
  })
  original.forEach((m) => m.dispose())
}
