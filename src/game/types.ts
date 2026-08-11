export type CardColor = 'red' | 'yellow' | 'green' | 'blue'

export type WildColor = CardColor | 'wild'

export type CardKind =
  | 'number'
  | 'skip'
  | 'reverse'
  | 'draw2'
  | 'wild'
  | 'wild4'

export interface Card {
  id: string
  /** `null` for wild cards until a color is chosen when played. */
  color: CardColor | null
  kind: CardKind
  /** Only present for number cards (0-9). */
  value?: number
}

export interface Player {
  id: number
  name: string
  isHuman: boolean
  hand: Card[]
}

export type Direction = 1 | -1

export type GamePhase = 'playing' | 'choosingColor' | 'roundOver'

export interface GameState {
  players: Player[]
  drawPile: Card[]
  discardPile: Card[]
  /** The active color in play (a wild resolves to one of the four colors). */
  activeColor: CardColor
  currentPlayer: number
  direction: Direction
  phase: GamePhase
  winner: number | null
  /** Human-readable log of the most recent events (newest last). */
  log: string[]
  /** Set when a human plays a wild and must pick a color. */
  pendingWild: Card | null
}
