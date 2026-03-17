import { useEffect, useEffectEvent, useState } from 'react'
import {
  applyMove,
  createInitialState,
  getCoordinate,
  validateMove,
} from '../game/rules'
import { solver } from '../game/solver'
import type { GameState, Move, MoveRecord, Player, Size } from '../game/types'

export interface AppConfig {
  mode: 'human-vs-human' | 'human-vs-ai' | 'ai-vs-ai'
  humanPlayer: Player
  showAnalysis: boolean
}

const DEFAULT_CONFIG: AppConfig = {
  mode: 'human-vs-ai',
  humanPlayer: 'X',
  showAnalysis: true,
}

function isHumanTurn(config: AppConfig, player: Player): boolean {
  if (config.mode === 'human-vs-human') {
    return true
  }

  if (config.mode === 'ai-vs-ai') {
    return false
  }

  return config.humanPlayer === player
}

function nextSelectedSize(state: GameState, preferred: Size): Size {
  const remaining = state.remaining[state.currentPlayer]
  if (remaining[preferred] > 0) {
    return preferred
  }

  for (const size of ['small', 'medium', 'big'] as const) {
    if (remaining[size] > 0) {
      return size
    }
  }

  return preferred
}

export function useGameController() {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG)
  const [state, setState] = useState<GameState>(() => createInitialState())
  const [selectedSize, setSelectedSize] = useState<Size>('small')
  const [history, setHistory] = useState<MoveRecord[]>([])
  const [illegalMoveMessage, setIllegalMoveMessage] = useState<string | null>(null)
  const [highlightedMove, setHighlightedMove] = useState<Move | null>(null)

  const currentPlayerIsHuman = isHumanTurn(config, state.currentPlayer)
  const analysis = config.showAnalysis ? solver.analyze(state) : null
  const suggestedMove = config.showAnalysis ? analysis?.chosenMove ?? null : null

  const resetGame = () => {
    const initial = createInitialState()
    setState(initial)
    setSelectedSize((current) => nextSelectedSize(initial, current))
    setHistory([])
    setIllegalMoveMessage(null)
    setHighlightedMove(null)
  }

  const updateConfig = (next: AppConfig) => {
    setConfig(next)
    const initial = createInitialState()
    setState(initial)
    setSelectedSize((current) => nextSelectedSize(initial, current))
    setHistory([])
    setIllegalMoveMessage(null)
    setHighlightedMove(null)
  }

  const commitMove = (baseState: GameState, move: Move, player: Player) => {
    const nextState = applyMove(baseState, move)
    setState(nextState)
    setHistory((entries) => [
      ...entries,
      {
        ...move,
        player,
        turnNumber: entries.length + 1,
        coordinate: getCoordinate(move.cellIndex),
      },
    ])
    setIllegalMoveMessage(null)
    setSelectedSize((current) => nextSelectedSize(nextState, current))
    setHighlightedMove(move)
  }

  const handleSquareClick = (cellIndex: number) => {
    if (!currentPlayerIsHuman) {
      return
    }

    const move: Move = { cellIndex, size: selectedSize }
    const error = validateMove(state, move)
    if (error) {
      setIllegalMoveMessage(error)
      return
    }

    commitMove(state, move, state.currentPlayer)
  }

  const runAiMove = useEffectEvent((baseState: GameState) => {
    const move = solver.chooseMove(baseState)
    if (!move) {
      return
    }

    commitMove(baseState, move, baseState.currentPlayer)
  })

  useEffect(() => {
    if (state.result !== 'ongoing' || currentPlayerIsHuman) {
      return
    }

    const timer = window.setTimeout(() => {
      runAiMove(state)
    }, 250)

    return () => window.clearTimeout(timer)
  }, [currentPlayerIsHuman, state])

  return {
    analysis,
    config,
    currentPlayerIsHuman,
    handleSquareClick,
    highlightedMove,
    history,
    illegalMoveMessage,
    resetGame,
    result: state.result,
    selectedSize,
    setSelectedSize,
    state,
    suggestedMove,
    updateConfig,
  }
}
