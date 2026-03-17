import { applyMove, compareMoves, generateLegalMoves, moveToString, scoreResult } from './rules'
import type { AnalysisSummary, GameState, Move, Size } from './types'

const SYMMETRIES: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8],
  [6, 3, 0, 7, 4, 1, 8, 5, 2],
  [8, 7, 6, 5, 4, 3, 2, 1, 0],
  [2, 5, 8, 1, 4, 7, 0, 3, 6],
  [2, 1, 0, 5, 4, 3, 8, 7, 6],
  [6, 7, 8, 3, 4, 5, 0, 1, 2],
  [0, 3, 6, 1, 4, 7, 2, 5, 8],
  [8, 5, 2, 7, 4, 1, 6, 3, 0],
]

const SIZE_CODE: Record<Size, string> = {
  small: 's',
  medium: 'm',
  big: 'b',
}

function encodeCell(cell: GameState['board'][number]): string {
  if (cell.length === 0) {
    return '.'
  }

  return cell.map((piece) => `${piece.player}${SIZE_CODE[piece.size]}`).join('')
}

function encodeInventory(state: GameState): string {
  const { X, O } = state.remaining
  return `X${X.small}${X.medium}${X.big}|O${O.small}${O.medium}${O.big}`
}

function canonicalKey(state: GameState): string {
  const boardKey = SYMMETRIES.map((mapping) =>
    mapping.map((sourceIndex) => encodeCell(state.board[sourceIndex])).join('/'),
  ).sort()[0]

  return `${boardKey}|${encodeInventory(state)}|${state.currentPlayer}|${state.moveCount}|${state.result}`
}

function orderMoves(state: GameState, moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const resultDelta = Number(isImmediateWin(state, b)) - Number(isImmediateWin(state, a))
    if (resultDelta !== 0) {
      return resultDelta
    }

    return compareMoves(a, b)
  })
}

function isImmediateWin(state: GameState, move: Move): boolean {
  const next = applyMove(state, move)
  return next.winner === state.currentPlayer
}

function valueLabel(value: -1 | 0 | 1): string {
  if (value === 1) {
    return 'X forced win'
  }

  if (value === -1) {
    return 'O forced win'
  }

  return 'Draw with best play'
}

export class ExactSolver {
  private table = new Map<string, -1 | 0 | 1>()

  solve(state: GameState): -1 | 0 | 1 {
    return this.solveWithBounds(state, -1, 1)
  }

  getOptimalMoves(state: GameState): Move[] {
    if (state.result !== 'ongoing') {
      return []
    }

    const legalMoves = orderMoves(state, generateLegalMoves(state))
    if (legalMoves.length === 0) {
      return []
    }

    let bestScore: -1 | 0 | 1 | null = null
    const bestMoves: Move[] = []

    for (const move of legalMoves) {
      const value = this.solve(applyMove(state, move))

      if (bestScore === null) {
        bestScore = value
        bestMoves.push(move)
        continue
      }

      const better =
        state.currentPlayer === 'X' ? value > bestScore : value < bestScore

      if (better) {
        bestScore = value
        bestMoves.length = 0
        bestMoves.push(move)
        continue
      }

      if (value === bestScore) {
        bestMoves.push(move)
      }
    }

    return bestMoves.sort(compareMoves)
  }

  chooseMove(state: GameState): Move | null {
    return this.getOptimalMoves(state)[0] ?? null
  }

  analyze(state: GameState): AnalysisSummary {
    const value = this.solve(state)
    const optimalMoves = this.getOptimalMoves(state)
    return {
      value,
      label: valueLabel(value),
      optimalMoves,
      chosenMove: optimalMoves[0] ?? null,
    }
  }

  explainMove(move: Move, player?: GameState['currentPlayer']): string {
    return moveToString(move, player)
  }

  cacheSize(): number {
    return this.table.size
  }

  private solveWithBounds(
    state: GameState,
    alpha: -1 | 0 | 1,
    beta: -1 | 0 | 1,
  ): -1 | 0 | 1 {
    const terminal = scoreResult(state.result)
    if (terminal !== null) {
      return terminal
    }

    const key = canonicalKey(state)
    const cached = this.table.get(key)
    if (cached !== undefined) {
      return cached
    }

    const legalMoves = orderMoves(state, generateLegalMoves(state))
    let best: -1 | 0 | 1 = state.currentPlayer === 'X' ? -1 : 1

    for (const move of legalMoves) {
      const childValue = this.solveWithBounds(applyMove(state, move), alpha, beta)

      if (state.currentPlayer === 'X') {
        if (childValue > best) {
          best = childValue
        }
        if (best > alpha) {
          alpha = best
        }
      } else {
        if (childValue < best) {
          best = childValue
        }
        if (best < beta) {
          beta = best
        }
      }

      if (alpha >= beta) {
        break
      }
    }

    this.table.set(key, best)
    return best
  }
}

export const solver = new ExactSolver()
