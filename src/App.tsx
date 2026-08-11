import { useUnoGame } from './hooks/useUnoGame'
import { UnoCard } from './components/UnoCard'
import { topCard } from './game/engine'
import type { CardColor, Player } from './game/types'
import './styles.css'

const CHOOSABLE: CardColor[] = ['red', 'yellow', 'green', 'blue']

function Opponent({
  player,
  isActive,
}: {
  player: Player
  isActive: boolean
}) {
  const shown = Math.min(player.hand.length, 7)
  return (
    <div className={`opponent ${isActive ? 'opponent--active' : ''}`}>
      <div className="opponent__name">
        {player.name}
        <span className="opponent__count">{player.hand.length}</span>
      </div>
      <div className="opponent__hand">
        {Array.from({ length: shown }).map((_, i) => (
          <div key={i} className="card card--back card--mini" />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const {
    state,
    humanPlayable,
    isHumanTurn,
    canPass,
    playHumanCard,
    chooseColor,
    drawForHuman,
    pass,
    newGame,
  } = useUnoGame()

  const human = state.players[0]
  const opponents = state.players.slice(1)
  const top = topCard(state)
  const activePlayerName = state.players[state.currentPlayer].name

  return (
    <div className={`app app--${state.activeColor}`}>
      <header className="topbar">
        <h1 className="brand">
          <span className="brand__pill">UNO</span>
        </h1>
        <div className="turn-indicator">
          {state.phase === 'roundOver' ? (
            <span>Round over</span>
          ) : (
            <span>
              Turn: <strong>{activePlayerName}</strong>
              <span className="dir">
                {state.direction === 1 ? ' \u21BB clockwise' : ' \u21BA counter'}
              </span>
            </span>
          )}
        </div>
        <button className="btn btn--ghost" onClick={newGame}>
          New game
        </button>
      </header>

      <main className="table">
        <section className="opponents">
          {opponents.map((p) => (
            <Opponent
              key={p.id}
              player={p}
              isActive={state.currentPlayer === p.id && state.phase !== 'roundOver'}
            />
          ))}
        </section>

        <section className="center">
          <div className="pile">
            <span className="pile__label">Draw</span>
            <button
              className="card card--back card--stack"
              onClick={drawForHuman}
              disabled={!isHumanTurn}
              aria-label="Draw a card"
            />
            <span className="pile__hint">{state.drawPile.length} left</span>
          </div>

          <div className={`active-color active-color--${state.activeColor}`}>
            <span>Color</span>
            <strong>{state.activeColor}</strong>
          </div>

          <div className="pile">
            <span className="pile__label">Discard</span>
            <UnoCard card={top} />
            <span className="pile__hint">&nbsp;</span>
          </div>
        </section>

        <section className="log" aria-live="polite">
          {state.log.slice(-6).map((entry, i) => (
            <div key={i} className="log__line">
              {entry}
            </div>
          ))}
        </section>
      </main>

      <footer className="player-area">
        <div className="player-area__header">
          <span className={`you ${isHumanTurn ? 'you--active' : ''}`}>
            Your hand ({human.hand.length})
          </span>
          <div className="actions">
            <button
              className="btn"
              onClick={drawForHuman}
              disabled={!isHumanTurn}
            >
              Draw card
            </button>
            <button
              className="btn btn--ghost"
              onClick={pass}
              disabled={!canPass}
            >
              Pass
            </button>
          </div>
        </div>
        <div className="hand">
          {human.hand.map((card) => {
            const playable = isHumanTurn && humanPlayable.has(card.id)
            return (
              <UnoCard
                key={card.id}
                card={card}
                playable={playable}
                disabled={!playable}
                onClick={playable ? () => playHumanCard(card.id) : undefined}
              />
            )
          })}
        </div>
      </footer>

      {state.phase === 'choosingColor' && (
        <div className="overlay">
          <div className="modal">
            <h2>Pick a color</h2>
            <div className="color-choices">
              {CHOOSABLE.map((c) => (
                <button
                  key={c}
                  className={`color-swatch color-swatch--${c}`}
                  onClick={() => chooseColor(c)}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {state.phase === 'roundOver' && state.winner !== null && (
        <div className="overlay">
          <div className="modal modal--win">
            <h2>
              {state.winner === 0
                ? 'You win! \u{1F389}'
                : `${state.players[state.winner].name} wins`}
            </h2>
            <p>
              {state.winner === 0
                ? 'You cleared your hand first.'
                : 'Better luck next round.'}
            </p>
            <button className="btn btn--primary" onClick={newGame}>
              Play again
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
