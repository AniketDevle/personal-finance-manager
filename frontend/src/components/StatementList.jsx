import { useState } from 'react'
import { deleteStatement } from '../api'

const s = {
  sidebar: {
    width: '280px',
    minWidth: '280px',
    background: '#fff',
    borderRight: '1px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
  },
  header: {
    padding: '20px',
    borderBottom: '1px solid #f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '700',
    fontSize: '16px',
    color: '#1a1a2e',
  },
  newBtn: {
    background: '#6c63ff',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  list: {
    overflowY: 'auto',
    flex: 1,
    padding: '8px',
  },
  card: {
    padding: '14px',
    borderRadius: '10px',
    marginBottom: '6px',
    cursor: 'pointer',
    transition: 'background 0.15s',
    position: 'relative',
  },
  cardActive: {
    background: '#ede9fe',
  },
  cardHover: {
    background: '#f5f5f5',
  },
  cardFilename: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    paddingRight: '20px',
  },
  cardMeta: {
    fontSize: '12px',
    color: '#888',
  },
  cardAmount: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#6c63ff',
  },
  deleteBtn: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'none',
    border: 'none',
    color: '#ccc',
    fontSize: '16px',
    lineHeight: 1,
    padding: '2px',
    borderRadius: '4px',
  },
  empty: {
    padding: '24px',
    color: '#aaa',
    fontSize: '13px',
    textAlign: 'center',
  },
  footer: {
    padding: '12px 16px',
    borderTop: '1px solid #f0f0f0',
  },
  logoutBtn: {
    width: '100%',
    padding: '8px',
    background: 'none',
    border: '1.5px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#888',
    cursor: 'pointer',
  },
}

function fmt(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function StatementList({ statements, selectedId, onSelect, onDeleted, onNew, onLogout }) {
  const [hoverId, setHoverId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    setDeletingId(id)
    try {
      await deleteStatement(id)
      onDeleted(id)
    } catch {
      // ignore
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div style={s.sidebar}>
      <div style={s.header}>
        <span style={s.title}>Statements</span>
        <button style={s.newBtn} onClick={onNew}>+ Upload</button>
      </div>
      <div style={s.list}>
        {statements.length === 0 && (
          <p style={s.empty}>No statements yet.<br />Upload a CSV to get started.</p>
        )}
        {statements.map(stmt => (
          <div
            key={stmt.id}
            style={{
              ...s.card,
              ...(stmt.id === selectedId ? s.cardActive : hoverId === stmt.id ? s.cardHover : {}),
            }}
            onClick={() => onSelect(stmt.id)}
            onMouseEnter={() => setHoverId(stmt.id)}
            onMouseLeave={() => setHoverId(null)}
          >
            <div style={s.cardFilename}>{stmt.filename}</div>
            <div style={s.cardMeta}>{stmt.bank_name} · {stmt.total_transactions} txns</div>
            <div style={s.cardAmount}>{fmt(stmt.total_spend)}</div>
            <button
              style={s.deleteBtn}
              onClick={(e) => handleDelete(e, stmt.id)}
              title="Delete"
            >
              {deletingId === stmt.id ? '...' : '×'}
            </button>
          </div>
        ))}
      </div>
      <div style={s.footer}>
        <button style={s.logoutBtn} onClick={onLogout}>Sign out</button>
      </div>
    </div>
  )
}
