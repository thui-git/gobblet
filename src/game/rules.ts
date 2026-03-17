import type {
  Board,
  CellStack,
  GameResult,
  GameState,
  Inventory,
  Move,
  Piece,
  Player,
  RemainingPieces,
  Size,
} from './types'

export const BOARD_SIZE = 3
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE
export const CENTER_INDEX = 4

export const BOARD_COORDINATES = [
  'A1',
  'B1',
  'C1',
  'A2',
  'B2',
  'C2',
  'A3',
  'B3',
  'C3',
] as const

export const PLAYERS: readonly Player[] = ['X', 'O']
export const SIZES: readonly Size[] = ['small', 'medium', 'big']
export const INITIAL_INVENTORY: Readonly<Inventory> = {
  small: 3,
  medium: 3,
  big: 2,
}

export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const

const SIZE_RANK: Record<Size, number> = {
  small: 1,
  medium: 2,
  big: 3,
}

export function createInitialState(): GameState {
  return {
    board: Array.from({ length: CELL_COUNT }, () => []),
    remaining: {
      X: { ...INITIAL_INVENTORY },
      O: { ...INITIAL_INVENTORY },
    },
    currentPlayer: 'X',
    moveCount: 0,
    result: 'ongoing',
    winner: null,
  }
}

export function cloneBoard(board: Board): Board {
  return board.map((cell) => [...cell])
}

export function getCoordinate(cellIndex: number): string {
  return BOARD_COORDINATES[cellIndex] ?? `#${cellIndex}`
}

export function getTopPiece(cell: CellStack): Piece | null {
  return cell.length > 0 ? cell[cell.length - 1] : null
}

export function getVisibleOwners(board: Board): Array<Player | null> {
  return board.map((cell) => getTopPiece(cell)?.player ?? null)
}

export function getVisibleWinner(board: Board): Player | null {
  const visibleOwners = getVisibleOwners(board)

  for (const [a, b, c] of WIN_LINES) {
    const owner = visibleOwners[a]
    if (owner && owner === visibleOwners[b] && owner === visibleOwners[c]) {
      return owner
    }
  }

  return null
}

export function nextPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X'
}

export function describeSize(size: Size): string {
  return size[0].toUpperCase() + size.slice(1)
}

export function compareMoves(a: Move, b: Move): number {
  const locationPriority = [4, 0, 2, 6, 8, 1, 3, 5, 7]
  const sizePriority: Record<Size, number> = { big: 0, medium: 1, small: 2 }
  const locationDelta =
    locationPriority.indexOf(a.cellIndex) - locationPriority.indexOf(b.cellIndex)

  if (locationDelta !== 0) {
    return locationDelta
  }

  return sizePriority[a.size] - sizePriority[b.size]
}

export function moveToString(move: Move, player?: Player): string {
  const prefix = player ? `${player} ` : ''
  return `${prefix}${describeSize(move.size)} @ ${getCoordinate(move.cellIndex)}`
}

export function validateMove(state: GameState, move: Move): string | null {
  if (state.result !== 'ongoing') {
    return 'game is already over'
  }

  if (move.cellIndex < 0 || move.cellIndex >= CELL_COUNT) {
    return 'invalid square'
  }

  const remaining = state.remaining[state.currentPlayer][move.size]
  if (remaining <= 0) {
    return 'no stones of that size remaining'
  }

  if (
    state.currentPlayer === 'X' &&
    state.moveCount === 0 &&
    move.size === 'big' &&
    move.cellIndex === CENTER_INDEX
  ) {
    return 'opening rule forbids big-in-center for X on move 1'
  }

  const top = getTopPiece(state.board[move.cellIndex])
  if (!top) {
    return null
  }

  if (top.player === state.currentPlayer) {
    return 'cannot cover your own stone'
  }

  if (SIZE_RANK[move.size] <= SIZE_RANK[top.size]) {
    return 'stone too small to cover'
  }

  return null
}

export function generateLegalMoves(state: GameState): Move[] {
  if (state.result !== 'ongoing') {
    return []
  }

  const moves: Move[] = []

  for (let cellIndex = 0; cellIndex < CELL_COUNT; cellIndex += 1) {
    for (const size of SIZES) {
      const move = { cellIndex, size }
      if (!validateMove(state, move)) {
        moves.push(move)
      }
    }
  }

  moves.sort(compareMoves)
  return moves
}

function deriveDrawOrOngoing(state: GameState): GameResult {
  return generateLegalMoves(state).length === 0 ? 'draw' : 'ongoing'
}

export function applyMove(state: GameState, move: Move): GameState {
  const error = validateMove(state, move)
  if (error) {
    throw new Error(error)
  }

  const player = state.currentPlayer
  const board = cloneBoard(state.board)
  board[move.cellIndex] = [...board[move.cellIndex], { player, size: move.size }]

  const remaining: RemainingPieces = {
    X: { ...state.remaining.X },
    O: { ...state.remaining.O },
  }
  remaining[player][move.size] -= 1

  const winner = getVisibleWinner(board)
  const next = nextPlayer(player)

  if (winner) {
    return {
      board,
      remaining,
      currentPlayer: next,
      moveCount: state.moveCount + 1,
      result: winner === 'X' ? 'X-win' : 'O-win',
      winner,
    }
  }

  const nextState: GameState = {
    board,
    remaining,
    currentPlayer: next,
    moveCount: state.moveCount + 1,
    result: 'ongoing',
    winner: null,
  }

  return {
    ...nextState,
    result: deriveDrawOrOngoing(nextState),
  }
}

export function scoreResult(result: GameResult): -1 | 0 | 1 | null {
  if (result === 'X-win') {
    return 1
  }

  if (result === 'O-win') {
    return -1
  }

  if (result === 'draw') {
    return 0
  }

  return null
}
