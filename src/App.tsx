import './App.css'
import { ControlPanel } from './components/ControlPanel'
import { GameBoard } from './components/GameBoard'
import { InventoryPanel } from './components/InventoryPanel'
import { MoveHistory } from './components/MoveHistory'
import { StatusPanel } from './components/StatusPanel'
import { useGameController } from './hooks/useGameController'

function App() {
  const controller = useGameController()

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Exact Solver</p>
          <h1>Stack Tic-Tac-Toe</h1>
          <p className="hero-copy">
            A custom 3x3 stone-stacking variant with perfect-play analysis in
            the browser.
          </p>
        </div>
        <div className="hero-badges">
          <span>React + TypeScript</span>
          <span>Minimax + alpha-beta</span>
          <span>No backend</span>
        </div>
      </header>

      <main className="layout-grid">
        <section className="main-column">
          <ControlPanel
            config={controller.config}
            onConfigChange={controller.updateConfig}
            onReset={controller.resetGame}
          />
          <StatusPanel
            result={controller.result}
            currentPlayer={controller.state.currentPlayer}
            selectedSize={controller.selectedSize}
            onSelectSize={controller.setSelectedSize}
            currentPlayerIsHuman={controller.currentPlayerIsHuman}
            illegalMoveMessage={controller.illegalMoveMessage}
            analysis={controller.analysis}
          />
          <GameBoard
            board={controller.state.board}
            onSquareClick={controller.handleSquareClick}
            highlightedMove={controller.highlightedMove}
            suggestedMove={controller.suggestedMove}
            selectedSize={controller.selectedSize}
          />
        </section>

        <aside className="side-column">
          <InventoryPanel
            state={controller.state}
            selectedSize={controller.selectedSize}
            onSelectSize={controller.setSelectedSize}
            currentPlayerIsHuman={controller.currentPlayerIsHuman}
          />
          <MoveHistory entries={controller.history} />
        </aside>
      </main>
    </div>
  )
}

export default App
