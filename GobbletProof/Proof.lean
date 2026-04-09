import GobbletProof.Game
import GobbletProof.StrategyData

namespace GobbletProof

def rootMove : Move :=
  match strategyGraph[0]? with
  | some (StrategyNode.xChoice move _) => move
  | _ => { cellIndex := 999, size := .small }

def rootMoveIsMediumA1 : Bool :=
  rootMove == { cellIndex := 0, size := .medium }

theorem rootMove_is_medium_A1 : rootMoveIsMediumA1 = true := by
  native_decide

def strategyWinsFromInitial : Bool :=
  verifyStrategy strategyDepth strategyGraph 0 initialState

theorem winningStrategy_is_a_win : strategyWinsFromInitial = true := by
  native_decide

end GobbletProof
