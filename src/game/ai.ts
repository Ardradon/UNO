import { playableCards } from './engine'
import type { Card, CardColor, GameState } from './types'

const COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue']

export type AiMove =
  | { type: 'play'; cardId: string; chosenColor?: CardColor }
  | { type: 'draw' }

/** Pick the color the AI holds most of, to play after a wild card. */
function bestColor(hand: Card[]): CardColor {
  const counts: Record<CardColor, number> = { red: 0, yellow: 0, green: 0, blue: 0 }
  for (const card of hand) {
    if (card.color) counts[card.color] += 1
  }
  return COLORS.reduce((best, c) => (counts[c] > counts[best] ? c : best), 'red')
}

/**
 * A light-weight opponent: prefer offloading action cards, keep wilds for when
 * nothing else is playable, and only draw as a last resort.
 */
export function chooseAiMove(state: GameState, playerIndex: number): AiMove {
  const options = playableCards(state, playerIndex)
  if (options.length === 0) return { type: 'draw' }

  const rank = (card: Card): number => {
    switch (card.kind) {
      case 'draw2':
      case 'skip':
      case 'reverse':
        return 0
      case 'number':
        return 1
      case 'wild':
        return 2
      case 'wild4':
        return 3
    }
  }

  const sorted = options.slice().sort((a, b) => rank(a) - rank(b))
  const choice = sorted[0]
  const hand = state.players[playerIndex].hand
  if (choice.kind === 'wild' || choice.kind === 'wild4') {
    return { type: 'play', cardId: choice.id, chosenColor: bestColor(hand) }
  }
  return { type: 'play', cardId: choice.id }
}
