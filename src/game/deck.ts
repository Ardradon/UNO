import type { Card, CardColor } from './types'

const COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue']

let idCounter = 0
function nextId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${idCounter}`
}

/** Build a standard 108-card UNO deck. */
export function buildDeck(): Card[] {
  const deck: Card[] = []

  for (const color of COLORS) {
    // One 0, two each of 1-9.
    deck.push({ id: nextId('num'), color, kind: 'number', value: 0 })
    for (let value = 1; value <= 9; value += 1) {
      deck.push({ id: nextId('num'), color, kind: 'number', value })
      deck.push({ id: nextId('num'), color, kind: 'number', value })
    }
    // Two skips, reverses and draw-twos per color.
    for (let i = 0; i < 2; i += 1) {
      deck.push({ id: nextId('skip'), color, kind: 'skip' })
      deck.push({ id: nextId('rev'), color, kind: 'reverse' })
      deck.push({ id: nextId('d2'), color, kind: 'draw2' })
    }
  }

  // Four wilds and four wild draw-fours.
  for (let i = 0; i < 4; i += 1) {
    deck.push({ id: nextId('wild'), color: null, kind: 'wild' })
    deck.push({ id: nextId('wild4'), color: null, kind: 'wild4' })
  }

  return deck
}

/** Fisher-Yates shuffle. Accepts an injectable RNG for deterministic tests. */
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
