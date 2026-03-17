import type { Player } from '../game/types'
import type { AppConfig } from '../hooks/useGameController'

interface ControlPanelProps {
  config: AppConfig
  onConfigChange: (next: AppConfig) => void
  onReset: () => void
}

export function ControlPanel({
  config,
  onConfigChange,
  onReset,
}: ControlPanelProps) {
  const updateMode = (mode: AppConfig['mode']) => {
    const nextHuman: Player =
      mode === 'human-vs-human'
        ? 'X'
        : mode === 'ai-vs-ai'
          ? config.humanPlayer
          : config.humanPlayer

    onConfigChange({
      ...config,
      mode,
      humanPlayer: nextHuman,
    })
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Game Setup</h2>
        <button className="secondary-button" onClick={onReset} type="button">
          New Game
        </button>
      </div>

      <div className="control-grid">
        <label className="field">
          <span>Mode</span>
          <select
            value={config.mode}
            onChange={(event) => updateMode(event.target.value as AppConfig['mode'])}
          >
            <option value="human-vs-human">Human vs Human</option>
            <option value="human-vs-ai">Human vs AI</option>
            <option value="ai-vs-ai">AI vs AI demo</option>
          </select>
        </label>

        <label className="field">
          <span>Human Side</span>
          <select
            disabled={config.mode !== 'human-vs-ai'}
            value={config.humanPlayer}
            onChange={(event) =>
              onConfigChange({
                ...config,
                humanPlayer: event.target.value as Player,
              })
            }
          >
            <option value="X">Play as X</option>
            <option value="O">Play as O</option>
          </select>
        </label>

        <label className="checkbox-field">
          <input
            checked={config.showAnalysis}
            onChange={(event) =>
              onConfigChange({
                ...config,
                showAnalysis: event.target.checked,
              })
            }
            type="checkbox"
          />
          <span>Show exact analysis hints</span>
        </label>
      </div>
    </section>
  )
}
