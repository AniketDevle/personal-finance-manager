import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = [
  '#6c63ff', '#ff6584', '#43c6ac', '#f7971e', '#4facfe',
  '#a18cd1', '#fd7043', '#26c6da', '#9ccc65', '#ef5350',
]

const s = {
  container: {
    background: '#fff',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
  },
  heading: {
    fontSize: '16px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#1a1a2e',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    alignItems: 'center',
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
    paddingBottom: '8px',
    borderBottom: '1px solid #f0f0f0',
  },
  tr: {
    borderBottom: '1px solid #f9f9f9',
    cursor: 'pointer',
  },
  td: {
    padding: '10px 0',
    fontSize: '13px',
    color: '#333',
  },
  dot: {
    display: 'inline-block',
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    marginRight: '8px',
  },
  pct: {
    color: '#888',
    fontSize: '12px',
  },
  amount: {
    fontWeight: '600',
    color: '#1a1a2e',
  },
}

function fmt(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '13px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    }}>
      <strong>{d.category}</strong><br />
      {fmt(d.total)} ({d.percentage}%)
    </div>
  )
}

export default function CategoryChart({ summary, onCategoryClick, activeCategory }) {
  if (!summary?.length) return null

  return (
    <div style={s.container}>
      <div style={s.heading}>Spending by Category</div>
      <div style={s.grid}>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={summary}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={50}
              paddingAngle={2}
            >
              {summary.map((entry, i) => (
                <Cell
                  key={entry.category}
                  fill={COLORS[i % COLORS.length]}
                  opacity={activeCategory && activeCategory !== entry.category ? 0.4 : 1}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onCategoryClick(entry.category === activeCategory ? null : entry.category)}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Category</th>
              <th style={{ ...s.th, textAlign: 'right' }}>Amount</th>
              <th style={{ ...s.th, textAlign: 'right' }}>%</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((row, i) => (
              <tr
                key={row.category}
                style={{
                  ...s.tr,
                  background: activeCategory === row.category ? '#f5f3ff' : 'transparent',
                }}
                onClick={() => onCategoryClick(row.category === activeCategory ? null : row.category)}
              >
                <td style={s.td}>
                  <span style={{ ...s.dot, background: COLORS[i % COLORS.length] }} />
                  {row.category}
                </td>
                <td style={{ ...s.td, textAlign: 'right', ...s.amount }}>{fmt(row.total)}</td>
                <td style={{ ...s.td, textAlign: 'right', ...s.pct }}>{row.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
