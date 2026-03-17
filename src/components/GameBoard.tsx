import { BOARD_COORDINATES, getTopPiece } from '../game/rules'
import type { Board, Move, Size } from '../game/types'

interface GameBoardProps {
  board: Board
  onSquareClick: (cellIndex: number) => void
  highlightedMove: Move | null
  suggestedMove: Move | null
  selectedSize: Size
}

function pieceClassName(player: 'X' | 'O', size: Size, isTop: boolean): string {
  return [
    'stack-piece',
    `player-${player.toLowerCase()}`,
    `size-${size}`,
    isTop ? 'is-top' : 'is-hidden',
  ].join(' ')
}

export function GameBoard({
  board,
  onSquareClick,
  highlightedMove,
  suggestedMove,
  selectedSize,
}: GameBoardProps) {
  return (
    <section className="panel board-panel">
      <div className="panel-header">
        <h2>Board</h2>
        <p className="panel-note">Selected stone: {selectedSize}</p>
      </div>

      <div className="board-grid" role="grid" aria-label="3 by 3 game board">
        {board.map((cell, cellIndex) => {
          const top = getTopPiece(cell)
          const stackText =
            cell.length === 0
              ? 'Empty'
              : cell.map((piece) => `${piece.player} ${piece.size}`).join(' > ')
          const isHighlighted = highlightedMove?.cellIndex === cellIndex
          const isSuggested = suggestedMove?.cellIndex === cellIndex

          return (
            <button
              key={BOARD_COORDINATES[cellIndex]}
              className={[
                'board-cell',
                isHighlighted ? 'is-highlighted' : '',
                isSuggested ? 'is-suggested' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSquareClick(cellIndex)}
              title={stackText}
              type="button"
            >
              <span className="cell-coordinate">{BOARD_COORDINATES[cellIndex]}</span>
              <span className="stack-visual" aria-hidden="true">
                {cell.length === 0 ? (
                  <span className="empty-slot">Empty</span>
                ) : (
                  cell.map((piece, index) => (
                    <span
                      key={`${piece.player}-${piece.size}-${index}`}
                      className={pieceClassName(
                        piece.player,
                        piece.size,
                        index === cell.length - 1,
                      )}
                      style={{ transform: `translateY(${(cell.length - index - 1) * 6}px)` }}
                    >
                      {piece.player}
                    </span>
                  ))
                )}
              </span>
              <span className="stack-meta">
                <span>{top ? `${top.player} ${top.size}` : 'No visible stone'}</span>
                <span>{cell.length} in stack</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
