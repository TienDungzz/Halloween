import { distance, targets, type Point, type TargetId } from './layout'

export const hintDelay = 16
export const revealSeconds = 2.2

// The clock runs only during exploration. A hint stays on one item until progress changes.
export class Guidance {
  private seconds = 0
  target?: TargetId

  reset() {
    this.seconds = 0
    this.target = undefined
  }

  advance(dt: number, player: Point, remaining: readonly TargetId[]) {
    if (this.target || !remaining.length) return
    this.seconds += dt
    if (this.seconds < hintDelay) return
    let nearest = Infinity
    for (const id of remaining) {
      const range = distance(player, targets[id].approach)
      if (range < nearest) {
        nearest = range
        this.target = id
      }
    }
    return this.target
  }
}

export class Finale {
  private seconds = 0
  get progress() {
    return this.seconds / revealSeconds
  }

  // Only an opened gift can start the wave. Never replay it when rereading the wish.
  advance(dt: number, opened: boolean, reduced: boolean) {
    if (!opened || this.seconds === revealSeconds) return false
    this.seconds = reduced ? revealSeconds : Math.min(revealSeconds, this.seconds + dt)
    return this.seconds === revealSeconds
  }
}
