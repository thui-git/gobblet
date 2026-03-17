export type Player = 'X' | 'O'

export type Size = 'small' | 'medium' | 'big'

export interface Piece {
  player: Player
  size: Size
}

export type CellStack = Piece[]

export type Board = CellStack[]

export interface Inventory {
  small: number
  medium: number
  big: number
}

export interface RemainingPieces {
  X: Inventory
  O: Inventory
}

export interface Move {
  cellIndex: number
  size: Size
}

export type GameResult = 'ongoing' | 'draw' | 'X-win' | 'O-win'

export interface GameState {
  board: Board
  remaining: RemainingPieces
  currentPlayer: Player
  moveCount: number
  result: GameResult
  winner: Player | null
}

export interface MoveRecord extends Move {
  player: Player
  turnNumber: number
  coordinate: string
}

export interface AnalysisSummary {
  value: -1 | 0 | 1
  label: string
  optimalMoves: Move[]
  chosenMove: Move | null
}
