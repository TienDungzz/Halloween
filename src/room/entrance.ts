import type { MessageId } from '../ecard/card'
import { clearLine, distance, spawn, targets, type Point } from './layout'

export const entranceSeconds = 3.5

// Follow the shortest direct glide from the threshold. Never cross a solid prop.
export function firstStop(ids: readonly MessageId[]) {
  const visible = ids.filter((id) => clearLine(spawn, targets[id].approach))
  const range = (id: MessageId) => distance(spawn, targets[id].approach)
  const first = visible.sort((a, b) => range(a) - range(b))[0]
  if (!first || range(first) <= 1.1) return { ...spawn }
  const end = targets[first].approach
  const fraction = 1 - 1.1 / range(first)
  return {
    x: spawn.x + (end.x - spawn.x) * fraction,
    z: spawn.z + (end.z - spawn.z) * fraction,
  }
}

export class Entrance {
  private seconds = 0

  finish() {
    this.seconds = entranceSeconds
  }

  advance(seconds: number) {
    this.seconds = Math.min(entranceSeconds, this.seconds + seconds)
    return this.seconds / entranceSeconds
  }
}
