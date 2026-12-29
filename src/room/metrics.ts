import type { WebGLInfo } from 'three'

export class Sample {
  private count = 0
  private seconds = 0
  private continuous = false

  record(delta: number, active: boolean) {
    // The first frame after a pause or transition has no matching prior frame.
    if (this.continuous && active && delta > 0) {
      this.count++
      this.seconds += delta
    }
    this.continuous = active
  }

  describe() {
    if (!this.seconds) return 'chưa đo'
    const fps = this.count / this.seconds
    return `${fps.toFixed(1)} FPS · ${(1000 / fps).toFixed(1)} ms · ${this.count} mẫu`
  }
}

export class Trial {
  private started?: number
  private first?: number
  private wish?: number
  private dark = new Sample()
  private lit = new Sample()

  start() {
    this.started ??= performance.now()
  }

  opened(gift: boolean) {
    if (this.started === undefined) return
    const seconds = (performance.now() - this.started) / 1000
    if (gift) this.wish ??= seconds
    else this.first ??= seconds
  }

  frame(delta: number, reveal: number, moving: boolean) {
    this.dark.record(delta, moving && reveal === 0)
    this.lit.record(delta, moving && reveal === 1)
  }

  report(info: WebGLInfo, canvas: HTMLCanvasElement) {
    const { render, memory } = info
    const entries = [
      ...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource'),
    ]
    const bytes = entries.reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).transferSize, 0)
    return [
      `${innerWidth}×${innerHeight} · DPR ${devicePixelRatio}`,
      `Canvas ${canvas.width}×${canvas.height}`,
      `Tối · ${this.dark.describe()}`,
      `Sáng · ${this.lit.describe()}`,
      `Món đầu · ${this.first?.toFixed(1) ?? '—'} s`,
      `Lời chúc · ${this.wish?.toFixed(1) ?? '—'} s`,
      `Tải · ${bytes} byte`,
      `${render.calls} draw calls · ${render.triangles} tam giác`,
      `${memory.geometries} geometry · ${memory.textures} texture`,
    ].join('\n')
  }
}
