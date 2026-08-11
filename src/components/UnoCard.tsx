import type { Card } from '../game/types'

const SYMBOLS: Record<string, string> = {
  skip: '\u2298', // circle with slash
  reverse: '\u21C4', // reverse arrows
  draw2: '+2',
  wild: '',
  wild4: '+4',
}

interface UnoCardProps {
  card: Card
  faceDown?: boolean
  playable?: boolean
  disabled?: boolean
  onClick?: () => void
}

function cornerText(card: Card): string {
  if (card.kind === 'number') return String(card.value)
  return SYMBOLS[card.kind] ?? ''
}

function centerText(card: Card): string {
  if (card.kind === 'number') return String(card.value)
  if (card.kind === 'skip') return SYMBOLS.skip
  if (card.kind === 'reverse') return SYMBOLS.reverse
  if (card.kind === 'draw2') return '+2'
  if (card.kind === 'wild4') return '+4'
  return 'W'
}

export function UnoCard({
  card,
  faceDown = false,
  playable = false,
  disabled = false,
  onClick,
}: UnoCardProps) {
  if (faceDown) {
    return <div className="card card--back" aria-hidden />
  }

  const colorClass = card.color ? `card--${card.color}` : 'card--wild'
  const classes = [
    'card',
    colorClass,
    playable ? 'card--playable' : '',
    disabled ? 'card--disabled' : '',
    onClick ? 'card--interactive' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled || !onClick}
      aria-label={
        card.kind === 'number'
          ? `${card.color} ${card.value}`
          : `${card.color ?? 'wild'} ${card.kind}`
      }
    >
      <span className="card__corner card__corner--tl">{cornerText(card)}</span>
      <span className="card__oval">
        <span className="card__center">{centerText(card)}</span>
      </span>
      <span className="card__corner card__corner--br">{cornerText(card)}</span>
    </button>
  )
}
