import Std

namespace GobbletProof

inductive Player where
  | X
  | O
  deriving DecidableEq, Repr, Inhabited, BEq

inductive Size where
  | small
  | medium
  | big
  deriving DecidableEq, Repr, Inhabited, BEq

structure Piece where
  player : Player
  size : Size
  deriving DecidableEq, Repr, Inhabited, BEq

abbrev Cell := List Piece

structure Inventory where
  small : Nat
  medium : Nat
  big : Nat
  deriving DecidableEq, Repr, Inhabited, BEq

structure Remaining where
  X : Inventory
  O : Inventory
  deriving DecidableEq, Repr, Inhabited, BEq

inductive Result where
  | ongoing
  | draw
  | xWin
  | oWin
  deriving DecidableEq, Repr, Inhabited, BEq

structure Move where
  cellIndex : Nat
  size : Size
  deriving DecidableEq, Repr, Inhabited, BEq

structure State where
  board : Array Cell
  remaining : Remaining
  currentPlayer : Player
  moveCount : Nat
  result : Result
  winner : Option Player
  deriving Repr, Inhabited

inductive StrategyNode where
  | leaf
  | xChoice (move : Move) (child : Nat)
  | oBranches (branches : List (Move × Nat))
  deriving Repr, Inhabited

def sizes : List Size := [.small, .medium, .big]

def winLines : List (Nat × Nat × Nat) :=
  [
    (0, 1, 2),
    (3, 4, 5),
    (6, 7, 8),
    (0, 3, 6),
    (1, 4, 7),
    (2, 5, 8),
    (0, 4, 8),
    (2, 4, 6)
  ]

def initialInventory : Inventory := { small := 3, medium := 3, big := 2 }

def initialState : State :=
  {
    board := Array.replicate 9 []
    remaining := { X := initialInventory, O := initialInventory }
    currentPlayer := .X
    moveCount := 0
    result := .ongoing
    winner := none
  }

def nextPlayer : Player → Player
  | .X => .O
  | .O => .X

def sizeRank : Size → Nat
  | .small => 1
  | .medium => 2
  | .big => 3

def lastPiece? : Cell → Option Piece
  | [] => none
  | [piece] => some piece
  | _ :: rest => lastPiece? rest

def visibleOwnerAt (board : Array Cell) (idx : Nat) : Option Player := do
  let cell ← board[idx]?
  let piece ← lastPiece? cell
  pure piece.player

def visibleWinner (board : Array Cell) : Option Player :=
  winLines.findSome? fun (a, b, c) =>
    match visibleOwnerAt board a, visibleOwnerAt board b, visibleOwnerAt board c with
    | some p₁, some p₂, some p₃ =>
        if _ : p₁ = p₂ then
          if _ : p₂ = p₃ then
            some p₁
          else
            none
        else
          none
    | _, _, _ => none

def Inventory.get (inventory : Inventory) : Size → Nat
  | .small => inventory.small
  | .medium => inventory.medium
  | .big => inventory.big

def Inventory.decrement? (inventory : Inventory) (size : Size) : Option Inventory :=
  match size with
  | .small =>
      if inventory.small = 0 then none
      else some { inventory with small := inventory.small - 1 }
  | .medium =>
      if inventory.medium = 0 then none
      else some { inventory with medium := inventory.medium - 1 }
  | .big =>
      if inventory.big = 0 then none
      else some { inventory with big := inventory.big - 1 }

def Remaining.get (remaining : Remaining) : Player → Inventory
  | .X => remaining.X
  | .O => remaining.O

def Remaining.set (remaining : Remaining) : Player → Inventory → Remaining
  | .X, inventory => { remaining with X := inventory }
  | .O, inventory => { remaining with O := inventory }

def Remaining.decrement? (remaining : Remaining) (player : Player) (size : Size) :
    Option Remaining := do
  let inventory' ← (remaining.get player).decrement? size
  pure <| Remaining.set remaining player inventory'

def topPieceAt? (state : State) (idx : Nat) : Option Piece := do
  let cell ← state.board[idx]?
  lastPiece? cell

def validateMove (state : State) (move : Move) : Bool :=
  if state.result ≠ .ongoing then
    false
  else if _ : move.cellIndex < state.board.size then
    let remaining := state.remaining.get state.currentPlayer |>.get move.size
    if remaining = 0 then
      false
    else if state.currentPlayer = .X ∧ state.moveCount = 0 ∧ move.size = .big ∧ move.cellIndex = 4 then
      false
    else
      match topPieceAt? state move.cellIndex with
      | none => true
      | some top =>
          top.player ≠ state.currentPlayer ∧ sizeRank top.size < sizeRank move.size
  else
    false

def legalMoves (state : State) : List Move :=
  (List.range state.board.size).foldr
    (fun idx acc =>
      (sizes.filterMap fun size =>
        let move := { cellIndex := idx, size := size }
        if validateMove state move then some move else none) ++ acc)
    []

def resultForWinner : Player → Result
  | .X => .xWin
  | .O => .oWin

def applyMove? (state : State) (move : Move) : Option State := do
  if ¬ validateMove state move then
    none
  else
    let cell ← state.board[move.cellIndex]?
    let piece : Piece := { player := state.currentPlayer, size := move.size }
    let board := state.board.set! move.cellIndex (cell ++ [piece])
    let remaining ← state.remaining.decrement? state.currentPlayer move.size
    let winner := visibleWinner board
    let nextState : State :=
      {
        board := board
        remaining := remaining
        currentPlayer := nextPlayer state.currentPlayer
        moveCount := state.moveCount + 1
        result := .ongoing
        winner := none
      }
    match winner with
    | some player =>
        some { nextState with result := resultForWinner player, winner := some player }
    | none =>
        let result := if (legalMoves nextState).isEmpty then .draw else .ongoing
        some { nextState with result := result }

def branchMoves (branches : List (Move × Nat)) : List Move :=
  branches.map Prod.fst

def coversAllLegalMoves (branches : List (Move × Nat)) (legal : List Move) : Bool :=
  let moves := branchMoves branches
  moves.length = legal.length && legal.all moves.elem

def verifyStrategy : Nat → Array StrategyNode → Nat → State → Bool
  | 0, _, _, state => state.result = .xWin
  | fuel + 1, graph, nodeId, state =>
      match graph[nodeId]? with
      | none => false
      | some node =>
          match state.result with
          | .xWin =>
              match node with
              | .leaf => true
              | _ => false
          | .oWin => false
          | .draw => false
          | .ongoing =>
              match state.currentPlayer, node with
              | .X, .xChoice move child =>
                  match applyMove? state move with
                  | some nextState => verifyStrategy fuel graph child nextState
                  | none => false
              | .O, .oBranches branches =>
                  let legal := legalMoves state
                  coversAllLegalMoves branches legal &&
                    branches.all fun (move, child) =>
                      match applyMove? state move with
                      | some nextState => verifyStrategy fuel graph child nextState
                      | none => false
              | _, _ => false

def strategyDepth : Nat := 16

end GobbletProof
