import { solver } from '../game/solver'
import { moveToString } from '../game/rules'
import type { AnalysisSummary, GameResult, Player, Size } from '../game/types'

interface StatusPanelProps {
  result: GameResult
  currentPlayer: Player
  selectedSize: Size
  onSelectSize: (size: Size) => void
  currentPlayerIsHuman: boolean
  illegalMoveMessage: string | null
  analysis: AnalysisSummary | null
}

function resultLabel(result: GameResult, currentPlayer: Player): string {
  if (result === 'X-win') {
    return 'X wins'
  }

  if (result === 'O-win') {
    return 'O wins'
  }

  if (result === 'draw') {
    return 'Draw'
  }

  return `${currentPlayer} to move`
}

export function StatusPanel({
  result,
  currentPlayer,
  selectedSize,
  onSelectSize,
  currentPlayerIsHuman,
  illegalMoveMessage,
  analysis,
}: StatusPanelProps) {
  return (
    <section className="panel status-panel">
      <div className="panel-header">
        <h2>Status</h2>
        <p className="status-badge">{resultLabel(result, currentPlayer)}</p>
      </div>

      <div className="status-grid">
        <div>
          <p className="status-copy">
            {currentPlayerIsHuman && result === 'ongoing'
              ? 'Select a stone size, then click a square.'
              : 'The AI will place the exact optimal move when it is its turn.'}
          </p>
          <div className="quick-size-picker">
            {(['small', 'medium', 'big'] as const).map((size) => (
              <button
                key={size}
                className={selectedSize === size ? 'is-selected' : ''}
                disabled={!currentPlayerIsHuman || result !== 'ongoing'}
                onClick={() => onSelectSize(size)}
                type="button"
              >
                {size}
              </button>
            ))}
          </div>
          {illegalMoveMessage ? (
            <p className="illegal-message">{illegalMoveMessage}</p>
          ) : null}
        </div>

        <div className="analysis-box">
          <h3>Analysis</h3>
          {analysis ? (
            <>
              <p>{analysis.label}</p>
              <p>
                Optimal moves:{' '}
                {analysis.optimalMoves.length > 0
                  ? analysis.optimalMoves
                      .map((move) => moveToString(move))
                      .join(', ')
                  : 'none'}
              </p>
              <p>
                Solver choice:{' '}
                {analysis.chosenMove ? solver.explainMove(analysis.chosenMove) : 'none'}
              </p>
            </>
          ) : (
            <p>Turn on analysis hints to show the exact state value and all optimal moves.</p>
          )}
        </div>
      </div>
    </section>
  )
}
