import { PLAYERS, SIZES } from '../game/rules'
import type { GameState, Player, Size } from '../game/types'

interface InventoryPanelProps {
  state: GameState
  selectedSize: Size
  onSelectSize: (size: Size) => void
  currentPlayerIsHuman: boolean
}

function isSelectable(player: Player, activePlayer: Player, currentPlayerIsHuman: boolean) {
  return player === activePlayer && currentPlayerIsHuman
}

export function InventoryPanel({
  state,
  selectedSize,
  onSelectSize,
  currentPlayerIsHuman,
}: InventoryPanelProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Stone Inventory</h2>
        <p className="panel-note">Cover only smaller opponent stones</p>
      </div>

      <div className="inventory-list">
        {PLAYERS.map((player) => {
          const active = player === state.currentPlayer
          return (
            <article
              key={player}
              className={`inventory-card player-${player.toLowerCase()} ${active ? 'is-active' : ''}`}
            >
              <div className="inventory-title">
                <h3>{player}</h3>
                <span>{active ? 'To move' : 'Waiting'}</span>
              </div>

              <div className="inventory-buttons">
                {SIZES.map((size) => {
                  const remaining = state.remaining[player][size]
                  const selectable = isSelectable(
                    player,
                    state.currentPlayer,
                    currentPlayerIsHuman,
                  )
                  return (
                    <button
                      key={`${player}-${size}`}
                      className={[
                        'inventory-button',
                        `size-${size}`,
                        selectedSize === size && active ? 'is-selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      disabled={!selectable || remaining === 0}
                      onClick={() => onSelectSize(size)}
                      type="button"
                    >
                      <span className="stone-preview" aria-hidden="true">
                        <span className={`inventory-stone player-${player.toLowerCase()} size-${size}`}></span>
                      </span>
                      <span>{size}</span>
                      <strong>{remaining}</strong>
                    </button>
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
