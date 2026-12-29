// Decorative SVG silhouettes remain outside the WebGL scene.
export function sky() {
  let seed = 35
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let content = ''
  for (let i = 0; i < 280; i++) {
    const x = random() * 1600,
      y = random() * 870
    const r = random() * 1.7 + 0.25
    content +=
      i % 11
        ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8dcff" opacity="${random() * 0.68 + 0.18}"/>`
        : `<path transform="translate(${x} ${y}) scale(${0.4 + random()})" d="M0 -6 1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z" fill="#ffe3a1"/>`
  }
  for (const [x, y, k, angle] of [
    [230, 260, 1.1, -24],
    [310, 214, 0.63, -9],
    [1340, 323, 1, 20],
    [1280, 210, 0.61, 16],
  ]) {
    content += `<path transform="translate(${x} ${y}) rotate(${angle}) scale(${k})" fill="#090821"
      d="M0 16 Q-8 0 -18 7 Q-23 -4 -34 1 Q-38 -13 -51 -17 Q-24 -22 -6 -6 L-5 -14 L0 -9 L6 -14 L7 -6 Q24 -22 51 -17 Q38 -13 34 1 Q23 -4 18 7 Q8 0 0 16"/>`
  }
  content += '<g class="forest">'
  for (let layer = 0; layer < 3; layer++) {
    const y = 705 + layer * 94
    const color = ['#221840', '#140f2e', '#09091d'][layer]
    content += `<path fill="${color}" d="M0 ${y - 110} Q800 ${y + 160} 1600 ${y - 110} V1000 H0Z"/>`
    for (let x = -10; x < 1640; x += 18 + random() * 37) {
      const edge = Math.abs(x - 800) / 800
      const h = (60 + random() * 220 + layer * 45) * edge
      content += `<path fill="${color}" transform="translate(${x} ${y + 36 - 132 * edge * edge}) scale(${h / 100})"
        d="M0 -100 -10 -68 -5 -71 -16 -47 -9 -50 -22 -21 -13 -25 -28 0 28 0 13 -25 22 -21 9 -50 16 -47 5 -71 10 -68Z"/>`
    }
  }
  document.querySelector('.night')!.innerHTML =
    `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${content}</g></svg><div class="island-sky"></div>`
}
