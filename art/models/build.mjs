import { cottage, door } from './cottage.mjs'
import { island } from './island.mjs'
import { build } from './export.mjs'
import { ghost } from './ghost.mjs'

import { floor, walls, windows } from './house.mjs'
import {
  shelf,
  book,
  hearth,
  fire,
  candles,
  flames,
  painting,
  desk,
  stool,
  crystal,
  letter,
} from './furniture.mjs'
import { gift, lid, pumpkin, rug } from './keepsakes.mjs'
await build('ghost', [['ghost', [0, 0, 0], ghost]])

await build('room', [
  ['floor', [0, 0, 0], floor],
  ['walls', [0, 0, 0], walls],
  ['windows', [0, 0.35, -4.47], windows],
  ['shelf', [-4, 0, -3.65], shelf, 0.175],
  ['book', [-3.925, 1.421, -3.23], book, 0.175],
  ['hearth', [4, 0, -3.65], hearth, -0.157],
  ['fire', [4, 0.27, -3.62], fire, -0.157],
  ['candles', [4.635, 1.818, -3.55], candles, -0.157],
  ['flames', [4.635, 1.818, -3.55], flames, -0.157],
  ['painting', [3.71, 3.13, -4.41], painting],
  ['desk', [-4.36, 0, 1.45], desk, 0.21],
  ['stool', [-3.9, 0, 2.65], stool],
  ['letter', [-3.94, 1.268, 1.56], letter, 0.21],
  ['crystal', [-4.92, 1.234, 1.48], crystal],
  ['pumpkin', [1.94, 0, 3.32], pumpkin],
  ['rug', [0, 0, 0], rug],
  ['gift', [0, 0, 0], gift, 0.36],
  ['giftLid', [0, 0.846, 0], lid, 0.36],
])

await build('island', [
  ['island', [0, 0, 0], island],
  ['cottage', [0, 0, 0], cottage],
  ['door', [-0.76, 0.2, 0], door],
])
