import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { validateBytes } from 'gltf-validator'

const roomParts = [
  'floor',
  'walls',
  'windows',
  'shelf',
  'book',
  'hearth',
  'fire',
  'candles',
  'flames',
  'painting',
  'desk',
  'stool',
  'letter',
  'crystal',
  'pumpkin',
  'rug',
  'gift',
  'giftLid',
]

export async function validate(bytes) {
  const { issues } = await validateBytes(bytes, { maxIssues: 12 })
  if (issues.numErrors || issues.numWarnings) throw new Error(JSON.stringify(issues, null, 2))
}

export async function check(file, bytes) {
  await validate(bytes)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const start = performance.now()
  const { scene } = await loader.parseAsync(new Uint8Array(bytes).buffer, '')
  console.log(file, 'load + decode:', (performance.now() - start).toFixed(2), 'ms')
  const parts = file === 'room' ? roomParts : file === 'island' ? ['island', 'cottage', 'door'] : ['ghost']
  assert.deepEqual(scene.children.map((node) => node.name).sort(), parts.slice().sort())
  let triangles = 0
  for (const node of scene.children) {
    const geometry = node.geometry
    const size = new Box3().setFromObject(node).getSize(new Vector3())
    const { position, color, normal } = geometry.attributes
    assert.equal(position.count, color.count)
    assert.equal(position.count, normal.count)
    assert.ok(position.array.every(Number.isFinite))
    assert.ok(normal.array.every(Number.isFinite))
    assert.ok(color.array.every((value) => value >= 0 && value <= 1))
    assert.ok(Math.min(...size.toArray()) > 0)
    assert.ok(geometry.index.array.every((index) => index < position.count))
    triangles += geometry.index.count / 3
    console.log(
      node.name,
      'size',
      size
        .toArray()
        .map((n) => n.toFixed(2))
        .join(' × '),
      'pivot',
      node.position.toArray().join(', '),
    )
  }
  return triangles
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let total = 0,
    triangles = 0
  for (const file of ['ghost', 'room', 'island']) {
    const bytes = await readFile(new URL('../../src/models/' + file + '.glb', import.meta.url))
    total += bytes.length
    triangles += await check(file, bytes)
  }
  assert.ok(total <= 5_000_000, 'GLB budget exceeded')
  console.log(triangles, 'triangles,', total, 'bytes')
}
