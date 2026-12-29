import { validate, check } from './check.mjs'
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer'
import { writeFile } from 'node:fs/promises'
import { Model } from './geometry.mjs'

const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })

export async function build(file, definitions) {
  const doc = new Document()
  const buffer = doc.createBuffer()
  const scene = doc.createScene(file + 'Scene')
  const material = doc.createMaterial('Gothic enamel').setMetallicFactor(0).setDoubleSided(true)
  let triangles = 0
  for (const [name, origin, create, yaw = 0] of definitions) {
    const model = new Model()
    create(model)
    const g = model.geometry()
    const prim = doc.createPrimitive().setMaterial(material)
    for (const [attribute, key] of [
      ['POSITION', 'position'],
      ['NORMAL', 'normal'],
      ['COLOR_0', 'color'],
    ]) {
      const values = g.attributes[key].array
      const accessor = doc.createAccessor().setType('VEC3').setArray(values).setBuffer(buffer)
      prim.setAttribute(attribute, accessor)
    }
    const indices = g.index.array
    triangles += indices.length / 3
    prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(indices).setBuffer(buffer))
    const mesh = doc.createMesh(name + 'Mesh').addPrimitive(prim)
    scene.addChild(
      doc
        .createNode(name)
        .setMesh(mesh)
        .setTranslation(origin)
        .setRotation([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]),
    )
  }
  const raw = await io.writeBinary(doc)
  await validate(raw)
  await MeshoptEncoder.ready
  doc
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  const compressed = await io.writeBinary(doc)
  const bytes = compressed.length < raw.length ? compressed : raw
  console.log(file, triangles, 'triangles, bytes:', raw.length, '->', bytes.length)
  await check(file, bytes)
  await writeFile(new URL('../../src/models/' + file + '.glb', import.meta.url), bytes)
}
