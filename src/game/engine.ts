import { buildDeck, shuffle } from './deck'
import type { Card, CardColor, GameState, Player } from './types'

export const HAND_SIZE = 7

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function label(card: Card): string {
  if (card.kind === 'number') return `${card.color} ${card.value}`
  if (card.kind === 'wild') return 'Wild'
  if (card.kind === 'wild4') return 'Wild Draw Four'
  const names: Record<string, string> = {
    skip: 'Skip',
    reverse: 'Reverse',
    draw2: 'Draw Two',
  }
  return `${card.color} ${names[card.kind]}`
}

/** Whether `card` may be played on top of `topCard` given the `activeColor`. */
export function isPlayable(
  card: Card,
  activeColor: CardColor,
  topCard: Card,
): boolean {
  if (card.kind === 'wild' || card.kind === 'wild4') return true
  if (card.color === activeColor) return true
  if (card.kind === 'number' && topCard.kind === 'number') {
    return card.value === topCard.value
  }
  return card.kind === topCard.kind
}

export function playableCards(state: GameState, playerIndex: number): Card[] {
  const top = topCard(state)
  return state.players[playerIndex].hand.filter((c) =>
    isPlayable(c, state.activeColor, top),
  )
}

export function topCard(state: GameState): Card {
  return state.discardPile[state.discardPile.length - 1]
}

function pushLog(state: GameState, message: string): void {
  state.log.push(message)
  if (state.log.length > 40) state.log.shift()
}

/** Draw `count` cards for a player, recycling the discard pile when needed. */
function drawInto(state: GameState, playerIndex: number, count: number): Card[] {
  const drawn: Card[] = []
  for (let i = 0; i < count; i += 1) {
    if (state.drawPile.length === 0) {
      // Recycle everything except the current top card back into the draw pile.
      const top = state.discardPile.pop()!
      state.drawPile = shuffle(state.discardPile)
      state.discardPile = [top]
      if (state.drawPile.length === 0) break
    }
    const card = state.drawPile.pop()!
    state.players[playerIndex].hand.push(card)
    drawn.push(card)
  }
  return drawn
}

function nextIndex(state: GameState, from: number, steps = 1): number {
  const count = state.players.length
  return (((from + state.direction * steps) % count) + count) % count
}

export function createGame(
  names: string[],
  rng: () => number = Math.random,
): GameState {
  const deck = shuffle(buildDeck(), rng)
  const players: Player[] = names.map((name, id) => ({
    id,
    name,
    isHuman: id === 0,
    hand: [],
  }))

  for (let i = 0; i < HAND_SIZE; i += 1) {
    for (const player of players) {
      player.hand.push(deck.pop()!)
    }
  }

  // The starting discard should be a plain number card for a clean opening.
  let starter = deck.pop()!
  while (starter.kind !== 'number') {
    deck.unshift(starter)
    starter = deck.pop()!
  }

  const state: GameState = {
    players,
    drawPile: deck,
    discardPile: [starter],
    activeColor: starter.color!,
    currentPlayer: 0,
    direction: 1,
    phase: 'playing',
    winner: null,
    log: [`Game started. Opening card: ${label(starter)}.`],
    pendingWild: null,
  }
  return state
}

/** Advance the turn, applying the effect of the card that was just played. */
function applyEffectAndAdvance(state: GameState, played: Card): void {
  const count = state.players.length
  const playerName = state.players[state.currentPlayer].name

  switch (played.kind) {
    case 'skip': {
      const skipped = nextIndex(state, state.currentPlayer)
      pushLog(state, `${state.players[skipped].name} was skipped.`)
      state.currentPlayer = nextIndex(state, state.currentPlayer, 2)
      break
    }
    case 'reverse': {
      state.direction = (state.direction * -1) as GameState['direction']
      pushLog(state, `${playerName} reversed direction.`)
      // In a two-player game reverse behaves like skip.
      state.currentPlayer =
        count === 2
          ? nextIndex(state, state.currentPlayer, 2)
          : nextIndex(state, state.currentPlayer)
      break
    }
    case 'draw2': {
      const target = nextIndex(state, state.currentPlayer)
      drawInto(state, target, 2)
      pushLog(state, `${state.players[target].name} drew 2 and was skipped.`)
      state.currentPlayer = nextIndex(state, state.currentPlayer, 2)
      break
    }
    case 'wild4': {
      const target = nextIndex(state, state.currentPlayer)
      drawInto(state, target, 4)
      pushLog(state, `${state.players[target].name} drew 4 and was skipped.`)
      state.currentPlayer = nextIndex(state, state.currentPlayer, 2)
      break
    }
    default: {
      state.currentPlayer = nextIndex(state, state.currentPlayer)
    }
  }
}

/**
 * Play a card from the current player's hand. Wild cards require `chosenColor`.
 * Returns a new state; the input is not mutated.
 */
export function playCard(
  prev: GameState,
  cardId: string,
  chosenColor?: CardColor,
): GameState {
  const state = clone(prev)
  const player = state.players[state.currentPlayer]
  const index = player.hand.findIndex((c) => c.id === cardId)
  if (index === -1) return prev

  const card = player.hand[index]
  const top = topCard(state)
  if (!isPlayable(card, state.activeColor, top)) return prev

  const isWild = card.kind === 'wild' || card.kind === 'wild4'
  if (isWild && !chosenColor) {
    // Caller must resolve the color first (handled via the choosingColor phase).
    return prev
  }

  player.hand.splice(index, 1)
  const placed: Card = { ...card, color: isWild ? chosenColor! : card.color }
  state.discardPile.push(placed)
  state.activeColor = isWild ? chosenColor! : card.color!

  pushLog(
    state,
    `${player.name} played ${label(placed)}${
      isWild ? ` and chose ${chosenColor}` : ''
    }.`,
  )

  if (player.hand.length === 1) {
    pushLog(state, `${player.name} shouts UNO!`)
  }
  if (player.hand.length === 0) {
    state.winner = player.id
    state.phase = 'roundOver'
    pushLog(state, `${player.name} wins the round!`)
    return state
  }

  applyEffectAndAdvance(state, placed)
  return state
}

/**
 * Current player draws one card. If it can be played immediately the turn stays
 * with them so the UI can offer to play it; otherwise the turn passes on.
 */
export function drawCard(prev: GameState): GameState {
  const state = clone(prev)
  const player = state.players[state.currentPlayer]
  const drawn = drawInto(state, state.currentPlayer, 1)
  if (drawn.length === 0) {
    pushLog(state, `${player.name} could not draw (deck empty).`)
    state.currentPlayer = nextIndex(state, state.currentPlayer)
    return state
  }

  const card = drawn[0]
  const playable = isPlayable(card, state.activeColor, topCard(state))
  pushLog(state, `${player.name} drew a card.`)
  if (!playable) {
    state.currentPlayer = nextIndex(state, state.currentPlayer)
  }
  return state
}

/** Pass the turn to the next player (used after drawing with no wish to play). */
export function passTurn(prev: GameState): GameState {
  const state = clone(prev)
  state.currentPlayer = nextIndex(state, state.currentPlayer)
  return state
}

export { label as cardLabel }
