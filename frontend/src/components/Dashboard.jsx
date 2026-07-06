import { useState, useEffect, useCallback } from 'react'
import { getTransactions } from '../api'
import CategoryChart from './CategoryChart'
import TransactionTable from './TransactionTable'

const s = {
  page: {
    flex: 1,
    overflowY: 'auto',
    padding: '32px',
    background: '#f0f2f5',
  },
  summaryRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    marginBottom: '24px',
  },
  card: {
    background: '#fff',
    borderRadius: '14px',
    padding: '20px 24px',
  },
  cardLabel: {
    fontSize: '12px',
    color: '#999',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '6px',
  },
  cardValue: {
    fontSize: '26px',
    fontWeight: '800',
    color: '#1a1a2e',
  },
  cardSub: {
    fontSize: '13px',
    color: '#aaa',
    marginTop: '2px',
  },
  spendColor: { color: '#6c63ff' },
  creditColor: { color: '#16a34a' },
  bankBadge: {
    display: 'inline-block',
    background: '#ede9fe',
    color: '#5b21b6',
    borderRadius: '20px',
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: '600',
    marginBottom: '20px',
  },
  error: {
    background: '#fee2e2',
    color: '#dc2626',
    padding: '16px',
    borderRadius: '10px',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    color: '#aaa',
  },
}

function fmt(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Dashboard({ statement }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchData = useCallback(async (category = null, search = '') => {
    setLoading(true)
    setError(null)
    try {
      const result = await getTransactions(statement.id, { category, search })
      setData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [statement.id])

  useEffect(() => {
    setActiveCategory(null)
    setSearchQuery('')
    fetchData()
  }, [statement.id, fetchData])

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat)
    setSearchQuery('')
    fetchData(cat, '')
  }

  const handleSearch = (search) => {
    setSearchQuery(search)
    fetchData(activeCategory, search)
  }

  const handleClearCategory = () => {
    setActiveCategory(null)
    fetchData(null, searchQuery)
  }

  if (error) return <div style={s.page}><div style={s.error}>{error}</div></div>

  return (
    <div style={s.page}>
      <div style={s.bankBadge}>{statement.bank_name}</div>

      <div style={s.summaryRow}>
        <div style={s.card}>
          <div style={s.cardLabel}>Total Spend</div>
          <div style={{ ...s.cardValue, ...s.spendColor }}>
            {data ? fmt(data.total_spend) : '—'}
          </div>
          <div style={s.cardSub}>{statement.date_range_start} → {statement.date_range_end}</div>
        </div>
        <div style={s.card}>
          <div style={s.cardLabel}>Transactions</div>
          <div style={s.cardValue}>{data?.transaction_count ?? '—'}</div>
          <div style={s.cardSub}>charges</div>
        </div>
        <div style={s.card}>
          <div style={s.cardLabel}>Credits / Payments</div>
          <div style={{ ...s.cardValue, ...s.creditColor }}>
            {data ? fmt(data.total_credits) : '—'}
          </div>
          <div style={s.cardSub}>received</div>
        </div>
      </div>

      {loading ? (
        <div style={s.loading}>Loading transactions...</div>
      ) : (
        <>
          <CategoryChart
            summary={data?.category_summary}
            activeCategory={activeCategory}
            onCategoryClick={handleCategoryClick}
          />
          <TransactionTable
            transactions={data?.transactions ?? []}
            activeCategory={activeCategory}
            onClearCategory={handleClearCategory}
            onSearch={handleSearch}
          />
        </>
      )}
    </div>
  )
}
