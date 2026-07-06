import { useState } from 'react'

const s = {
  container: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
    gap: '12px',
    flexWrap: 'wrap',
  },
  heading: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  controls: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  searchInput: {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '7px 14px',
    fontSize: '13px',
    width: '200px',
    outline: 'none',
  },
  clearBtn: {
    background: '#ede9fe',
    color: '#6c63ff',
    border: 'none',
    borderRadius: '6px',
    padding: '7px 12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    fontSize: '11px',
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '0 12px 10px 12px',
    borderBottom: '1px solid #f0f0f0',
  },
  td: {
    padding: '12px',
    fontSize: '13px',
    color: '#333',
    borderBottom: '1px solid #f9f9f9',
  },
  badge: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '600',
    background: '#ede9fe',
    color: '#5b21b6',
  },
  debitAmount: {
    fontWeight: '600',
    color: '#1a1a2e',
  },
  creditAmount: {
    fontWeight: '600',
    color: '#16a34a',
  },
  empty: {
    textAlign: 'center',
    padding: '32px',
    color: '#aaa',
    fontSize: '14px',
  },
  filterBanner: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '13px',
    color: '#16a34a',
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
}

function fmt(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function TransactionTable({ transactions, activeCategory, onClearCategory, onSearch }) {
  const [search, setSearch] = useState('')

  const handleSearch = (val) => {
    setSearch(val)
    onSearch(val)
  }

  return (
    <div style={s.container}>
      <div style={s.header}>
        <span style={s.heading}>
          Transactions
          {transactions.length > 0 && (
            <span style={{ color: '#999', fontWeight: 400, fontSize: '14px', marginLeft: '8px' }}>
              ({transactions.length})
            </span>
          )}
        </span>
        <div style={s.controls}>
          <input
            style={s.searchInput}
            placeholder="Search merchant..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {(activeCategory || search) && (
            <button
              style={s.clearBtn}
              onClick={() => { handleSearch(''); onClearCategory() }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {activeCategory && (
        <div style={s.filterBanner}>
          <span>Filtered by: <strong>{activeCategory}</strong></span>
          <button
            style={{ background: 'none', border: 'none', color: '#16a34a', cursor: 'pointer', fontWeight: 600 }}
            onClick={onClearCategory}
          >
            ×
          </button>
        </div>
      )}

      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Date</th>
            <th style={s.th}>Description</th>
            <th style={s.th}>Category</th>
            <th style={{ ...s.th, textAlign: 'right' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 && (
            <tr>
              <td colSpan={4} style={s.empty}>No transactions found.</td>
            </tr>
          )}
          {transactions.map(tx => (
            <tr key={tx.id}>
              <td style={{ ...s.td, color: '#888', whiteSpace: 'nowrap' }}>{tx.date}</td>
              <td style={s.td}>{tx.description}</td>
              <td style={s.td}>
                <span style={s.badge}>{tx.category}</span>
              </td>
              <td style={{
                ...s.td,
                textAlign: 'right',
                ...(tx.transaction_type === 'credit' ? s.creditAmount : s.debitAmount),
              }}>
                {tx.transaction_type === 'credit' ? '+' : ''}{fmt(tx.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
