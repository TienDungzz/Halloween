import { expect, test } from 'vitest'
import { Sample } from './metrics'

test('frame timing does not include the first frame or a transition', () => {
  const sample = new Sample()
  sample.record(0.9, true)
  expect(sample.describe()).toBe('chưa đo')
  sample.record(0.02, true)
  sample.record(2.2, false)
  sample.record(0.8, true)
  sample.record(0.03, true)
  expect(sample.describe()).toBe('40.0 FPS · 25.0 ms · 2 mẫu')
})

test('resuming after a dialog does not count a zero-length sample', () => {
  const sample = new Sample()
  sample.record(0, true)
  sample.record(0.04, true)
  sample.record(0, true)
  expect(sample.describe()).toBe('25.0 FPS · 40.0 ms · 1 mẫu')
})
