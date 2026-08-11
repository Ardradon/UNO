import { useCallback, useEffect, useRef, useState } from 'react'
import { chooseAiMove } from '../game/ai'
import {
  createGame,
  drawCard,
  passTurn,
  playCard,
  playableCards,
} from '../game/engine'
import type { CardColor, GameState } from '../game/types'

const PLAYER_NAMES = ['You', 'Ada', 'Alan', 'Grace']
const AI_DELAY_MS = 900

export interface UnoController {
  state: GameState
  humanPlayable: Set<string>
  isHumanTurn: boolean
  canPass: boolean
  playHumanCard: (cardId: string) => void
  chooseColor: (color: CardColor) => void
  drawForHuman: () => void
  pass: () => void
  newGame: () => void
}

export function useUnoGame(): UnoController {
  const [state, setState] = useState<GameState>(() => createGame(PLAYER_NAMES))
  const [justDrew, setJustDrew] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isHumanTurn =
    state.currentPlayer === 0 && state.phase !== 'roundOver'
  const humanOptions = isHumanTurn ? playableCards(state, 0) : []
  const humanPlayable = new Set(humanOptions.map((c) => c.id))

  // Drive AI opponents automatically on their turn.
  useEffect(() => {
    if (state.phase !== 'playing') return
    if (state.currentPlayer === 0) return

    timer.current = setTimeout(() => {
      setState((current) => {
        if (current.phase !== 'playing' || current.currentPlayer === 0) {
          return current
        }
        const move = chooseAiMove(current, current.currentPlayer)
        if (move.type === 'draw') return drawCard(current)
        return playCard(current, move.cardId, move.chosenColor)
      })
    }, AI_DELAY_MS)

    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [state])

  const playHumanCard = useCallback(
    (cardId: string) => {
      setState((current) => {
        if (current.currentPlayer !== 0 || current.phase !== 'playing') {
          return current
        }
        const card = current.players[0].hand.find((c) => c.id === cardId)
        if (!card) return current
        if (card.kind === 'wild' || card.kind === 'wild4') {
          return { ...current, phase: 'choosingColor', pendingWild: card }
        }
        return playCard(current, cardId)
      })
      setJustDrew(false)
    },
    [],
  )

  const chooseColor = useCallback((color: CardColor) => {
    setState((current) => {
      if (current.phase !== 'choosingColor' || !current.pendingWild) {
        return current
      }
      const wildId = current.pendingWild.id
      const resumed: GameState = {
        ...current,
        phase: 'playing',
        pendingWild: null,
      }
      return playCard(resumed, wildId, color)
    })
  }, [])

  const drawForHuman = useCallback(() => {
    setState((current) => {
      if (current.currentPlayer !== 0 || current.phase !== 'playing') {
        return current
      }
      return drawCard(current)
    })
    setJustDrew(true)
  }, [])

  const pass = useCallback(() => {
    setState((current) => {
      if (current.currentPlayer !== 0 || current.phase !== 'playing') {
        return current
      }
      return passTurn(current)
    })
    setJustDrew(false)
  }, [])

  const newGame = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    setState(createGame(PLAYER_NAMES))
    setJustDrew(false)
  }, [])

  const canPass = isHumanTurn && justDrew

  return {
    state,
    humanPlayable,
    isHumanTurn,
    canPass,
    playHumanCard,
    chooseColor,
    drawForHuman,
    pass,
    newGame,
  }
}
