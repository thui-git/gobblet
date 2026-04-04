import './App.css'
import { ControlPanel } from './components/ControlPanel'
import { GameBoard } from './components/GameBoard'
import { InventoryPanel } from './components/InventoryPanel'
import { useGameController } from './hooks/useGameController'

function resultLabel(result: 'ongoing' | 'draw' | 'X-win' | 'O-win', currentPlayer: 'X' | 'O') {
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

function App() {
  const controller = useGameController()
  const boardStatus = resultLabel(controller.result, controller.state.currentPlayer)

  return (
    <div className="app-shell"> 
      <header className="topbar">
        <h1>Stack Tic-Tac-Toe</h1>
        <p className="rules-copy">
          A variant of Tic-Tac-Toe. New rules:
          <br />
          (1) Each player has 2 big stones, 2 medium stones, and 3 small stones.
          <br />
          (2) Player can place a stone onto an empty cell or on top of an
          opponent&apos;s smaller stone.
          <br />
          (3) The first player to get 3 in a row wins.
        </p>
      </header>

      <main className="layout-grid">
        <section className="main-column">
          {controller.illegalMoveMessage ? (
            <p className="board-message">{controller.illegalMoveMessage}</p>
          ) : null}
          <GameBoard
            board={controller.state.board}
            onSquareClick={controller.handleSquareClick}
            highlightedMove={controller.highlightedMove}
            statusText={boardStatus}
          />
        </section>

        <aside className="side-column">
          <ControlPanel
            config={controller.config}
            onConfigChange={controller.updateConfig}
            onReset={controller.resetGame}
          />
          <InventoryPanel
            state={controller.state}
            selectedSize={controller.selectedSize}
            onSelectSize={controller.setSelectedSize}
            currentPlayerIsHuman={controller.currentPlayerIsHuman}
          />
        </aside>
      </main>
    </div>
  )
}

export default App
