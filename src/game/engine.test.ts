import { describe, expect, it } from 'vitest'
import { buildDeck } from './deck'
import {
  HAND_SIZE,
  createGame,
  drawCard,
  isPlayable,
  playCard,
  playableCards,
  topCard,
} from './engine'
import type { Card } from './types'

// Deterministic RNG so tests are reproducible.
function seededRng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

const names = ['You', 'Ada', 'Alan', 'Grace']

describe('deck', () => {
  it('builds a standard 108-card deck', () => {
    const deck = buildDeck()
    expect(deck).toHaveLength(108)
    expect(deck.filter((c) => c.kind === 'wild')).toHaveLength(4)
    expect(deck.filter((c) => c.kind === 'wild4')).toHaveLength(4)
    expect(deck.filter((c) => c.kind === 'number' && c.value === 0)).toHaveLength(4)
  })
})

describe('createGame', () => {
  it('deals 7 cards to every player and opens on a number card', () => {
    const state = createGame(names, seededRng(1))
    expect(state.players).toHaveLength(4)
    for (const p of state.players) expect(p.hand).toHaveLength(HAND_SIZE)
    expect(topCard(state).kind).toBe('number')
    expect(state.currentPlayer).toBe(0)
  })
})

describe('isPlayable', () => {
  const red5: Card = { id: 'a', color: 'red', kind: 'number', value: 5 }
  it('matches on color', () => {
    const redSkip: Card = { id: 'b', color: 'red', kind: 'skip' }
    expect(isPlayable(redSkip, 'red', red5)).toBe(true)
  })
  it('matches on number value across colors', () => {
    const blue5: Card = { id: 'c', color: 'blue', kind: 'number', value: 5 }
    expect(isPlayable(blue5, 'green', red5)).toBe(true)
  })
  it('rejects a mismatch', () => {
    const blue7: Card = { id: 'd', color: 'blue', kind: 'number', value: 7 }
    expect(isPlayable(blue7, 'red', red5)).toBe(false)
  })
  it('always allows wilds', () => {
    const wild: Card = { id: 'e', color: null, kind: 'wild' }
    expect(isPlayable(wild, 'red', red5)).toBe(true)
  })
})

describe('playCard', () => {
  it('moves a played card to the discard pile and advances the turn', () => {
    const state = createGame(names, seededRng(3))
    const options = playableCards(state, 0)
    // Guarantee at least one playable card for the human on this seed.
    expect(options.length).toBeGreaterThan(0)
    const before = state.players[0].hand.length
    const next = playCard(state, options[0].id)
    expect(next.players[0].hand.length).toBe(before - 1)
    expect(topCard(next).id).toBe(options[0].id)
    expect(next.currentPlayer).not.toBe(0)
  })

  it('sets the active color when a wild is played', () => {
    const state = createGame(names, seededRng(3))
    const wild: Card = { id: 'wild-test', color: null, kind: 'wild' }
    state.players[0].hand.push(wild)
    const next = playCard(state, 'wild-test', 'blue')
    expect(next.activeColor).toBe('blue')
    expect(topCard(next).color).toBe('blue')
  })

  it('declares a winner when the last card is played', () => {
    const state = createGame(names, seededRng(3))
    const top = topCard(state)
    const winning: Card = {
      id: 'win',
      color: top.color,
      kind: 'number',
      value: top.kind === 'number' ? top.value : 0,
    }
    state.players[0].hand = [winning]
    const next = playCard(state, 'win')
    expect(next.winner).toBe(0)
    expect(next.phase).toBe('roundOver')
  })
})

describe('drawCard', () => {
  it('adds a card to the current player hand', () => {
    const state = createGame(names, seededRng(5))
    const before = state.players[0].hand.length
    const next = drawCard(state)
    expect(next.players[0].hand.length).toBe(before + 1)
  })
})
