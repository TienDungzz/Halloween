import { readFile } from 'node:fs/promises'
import { Box3, Vector3, Raycaster } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { expect, test } from 'vitest'
import { footprints, targets, walkable } from '../src/room/layout'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const bytes = await readFile('src/models/room.glb')
const { scene } = await loader.parseAsync(new Uint8Array(bytes).buffer, '')
scene.updateMatrixWorld(true)

test('the three shipped GLBs stay within the combined budget', async () => {
  const ghost = await readFile('src/models/ghost.glb')
  const island = await readFile('src/models/island.glb')
  expect(ghost.length + bytes.length + island.length).toBeLessThanOrEqual(5_000_000)
  const model = await loader.parseAsync(new Uint8Array(ghost).buffer, '')
  expect(model.scene.getObjectByName('ghost').isMesh).toBe(true)
})

test.each(Object.keys(footprints))('%s stays inside its collision clearance', (id) => {
  const bounds = new Box3().setFromObject(scene.getObjectByName(id), true)
  const [x, z, w, d] = footprints[id]
  for (const p of [bounds.min, bounds.max]) {
    expect(Math.abs(p.x - x)).toBeLessThanOrEqual(w / 2 + 0.32)
    expect(Math.abs(p.z - z)).toBeLessThanOrEqual(d / 2 + 0.32)
  }
})

test.each(Object.keys(targets))('a ray from the initial camera reaches %s', (id) => {
  const { marker, approach } = targets[id]
  expect(walkable(approach.x, approach.z)).toBe(true)
  const mesh = scene.getObjectByName(id)
  const center = new Box3().setFromObject(mesh, true).getCenter(new Vector3())
  expect(Math.hypot(marker[0] - center.x, marker[2] - center.z)).toBeLessThan(0.5)
  const origin = new Vector3(0, 17.68, 20.21)
  const ray = new Raycaster(origin, center.sub(origin).normalize())
  const hit = ray.intersectObjects(scene.children, false)[0].object.name
  expect(hit === 'giftLid' ? 'gift' : hit).toBe(id)
})

test('the left hinge opens inward and clears the view into the room', async () => {
  const island = await readFile('src/models/island.glb')
  const { scene } = await loader.parseAsync(new Uint8Array(island).buffer, '')
  const door = scene.getObjectByName('door')
  expect(door.position.toArray()).toEqual([-0.76, 0.2, 0])
  const ray = new Raycaster(new Vector3(0, 1.25, 4), new Vector3(0, 0, -1))
  scene.updateMatrixWorld()
  expect(ray.intersectObjects(scene.children)[0].object.name).toBe('door')
  door.rotation.y = Math.PI * 0.515
  scene.updateMatrixWorld()
  expect(door.localToWorld(new Vector3(1.27, 0.89, 0.226)).z).toBeLessThan(-1)
  expect(ray.intersectObjects(scene.children)).toHaveLength(0)
})
