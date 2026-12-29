import type { MessageId } from '../ecard/card'

export type Point = { x: number; z: number }
export type TargetId = MessageId | 'gift'

export const spawn = { x: 0, z: 3.5 }

// [x, z, width, depth] on the floor. World-space clearances for the angled GLB furniture.
export const footprints = {
  shelf: [-4, -3.65, 2.84, 1.65],
  hearth: [4, -3.65, 2.94, 1.65],
  desk: [-4.36, 1.45, 2.28, 1.68],
  // Close the blind pocket between the stool, desk and left wall.
  stool: [-4.44, 2.65, 1.92, 0.84],
  pumpkin: [1.94, 3.32, 1.18, 1.1],
  gift: [0, 0, 1.58, 1.58],
} as const

export interface Target {
  name: string
  approach: Point
  marker: [number, number, number]
}

// Marker is above the object. Approach is a clear spot beside it.
export const targets: Record<TargetId, Target> = {
  pumpkin: { name: 'Bí ngô', approach: { x: 1, z: 3.32 }, marker: [1.94, 1.64, 3.32] },
  letter: { name: 'Phong thư', approach: { x: -2.72, z: 1.85 }, marker: [-3.85, 1.68, 1.7] },
  crystal: { name: 'Quả cầu', approach: { x: -4.8, z: 0.15 }, marker: [-4.98, 2.42, 1.12] },
  book: { name: 'Cuốn sách', approach: { x: -4, z: -2.3 }, marker: [-4, 2.2, -3.05] },
  painting: { name: 'Bức tranh', approach: { x: 3.2, z: -2.3 }, marker: [3.49, 4.16, -4.18] },
  candles: { name: 'Nến', approach: { x: 4.6, z: -2.3 }, marker: [4.65, 3.12, -3.42] },
  gift: { name: 'Hộp quà', approach: { x: 0, z: 1.32 }, marker: [0, 1.95, 0] },
}

const obstacles = Object.values(footprints)
const radius = 0.32
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

export function insideRoom(x: number, z: number) {
  return Math.abs(x) <= 5.35 && Math.abs(z) <= 4.15 && Math.abs(x) + z <= 8.45
}

export function walkable(x: number, z: number) {
  if (!insideRoom(x, z)) return false
  for (const [cx, cz, w, d] of obstacles) {
    if (Math.abs(x - cx) < w / 2 + radius && Math.abs(z - cz) < d / 2 + radius) return false
  }
  return true
}

export function clearLine(a: Point, b: Point) {
  // Intersect the segment with each expanded rectangular footprint.
  for (const [x, z, w, d] of obstacles) {
    const dx = b.x - a.x
    const dz = b.z - a.z
    const halfX = w / 2 + radius
    const halfZ = d / 2 + radius
    if (!dx && Math.abs(a.x - x) >= halfX) continue
    if (!dz && Math.abs(a.z - z) >= halfZ) continue
    const left = (x - halfX - a.x) / (dx || 1e-12)
    const right = (x + halfX - a.x) / (dx || 1e-12)
    const top = (z - halfZ - a.z) / (dz || 1e-12)
    const bottom = (z + halfZ - a.z) / (dz || 1e-12)
    const enter = Math.max(0, Math.min(left, right), Math.min(top, bottom))
    const exit = Math.min(1, Math.max(left, right), Math.max(top, bottom))
    if (enter < exit) return false
  }
  return true
}

const corners = obstacles
  .flatMap(([x, z, w, d]) =>
    [-1, 1].flatMap((i) =>
      [-1, 1].map((j) => ({
        x: x + i * (w / 2 + radius + 0.03),
        z: z + j * (d / 2 + radius + 0.03),
      })),
    ),
  )
  .filter((p) => walkable(p.x, p.z))

// Shortest path through visible corners, computed only on pointer input.
export function route(from: Point, to: Point): Point[] {
  if (!walkable(to.x, to.z)) return []
  if (clearLine(from, to)) return [to]
  const nodes = [from, ...corners, to]
  const cost = nodes.map(() => Infinity)
  const visited = new Set<number>()
  const previous: number[] = []
  cost[0] = 0
  while (true) {
    let current = -1
    for (let i = 0; i < nodes.length; i++) {
      if (!visited.has(i) && cost[i] < (cost[current] ?? Infinity)) current = i
    }
    if (current < 0) return []
    if (current === nodes.length - 1) {
      const path = []
      for (let i = current; i !== 0; i = previous[i]) path.unshift(nodes[i])
      return path
    }
    visited.add(current)
    nodes.forEach((point, i) => {
      const next = cost[current] + distance(nodes[current], point)
      if (!visited.has(i) && next < cost[i] && clearLine(nodes[current], point)) {
        cost[i] = next
        previous[i] = current
      }
    })
  }
}
