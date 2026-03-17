import type { MoveRecord } from '../game/types'

interface MoveHistoryProps {
  entries: MoveRecord[]
}

export function MoveHistory({ entries }: MoveHistoryProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Move History</h2>
        <p className="panel-note">{entries.length} moves played</p>
      </div>

      {entries.length === 0 ? (
        <p className="empty-history">No moves yet.</p>
      ) : (
        <ol className="history-list">
          {entries.map((entry) => (
            <li key={`${entry.turnNumber}-${entry.player}-${entry.coordinate}`}>
              <span>#{entry.turnNumber}</span>
              <strong>{entry.player}</strong>
              <span>{entry.size}</span>
              <span>{entry.coordinate}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
