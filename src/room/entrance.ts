import type { MessageId } from '../ecard/card'
import { clearLine, distance, spawn, targets, type Point } from './layout'

export const doorOpenSeconds = 3.58
export const flightSeconds = 4.6
export const insideSeconds = 2.25
export const entranceSeconds = flightSeconds + insideSeconds

export const indoorOnlySeconds = 3.5

export function roomProgress(progress: number, duration: number) {
  if (duration === indoorOnlySeconds || progress === 1) return progress
  return Math.max(0, (progress * duration - flightSeconds) / insideSeconds)
}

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
  waiting = true

  begin() {
    this.waiting = false
  }

  finish() {
    this.waiting = false
    this.seconds = entranceSeconds
  }

  advance(seconds: number, duration = entranceSeconds) {
    if (this.waiting) return 0
    this.seconds = Math.min(duration, this.seconds + seconds)
    return this.seconds / duration
  }
}
