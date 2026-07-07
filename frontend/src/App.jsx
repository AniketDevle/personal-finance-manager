import { useState, useEffect } from 'react'
import { listStatements } from './api'
import Upload from './components/Upload'
import StatementList from './components/StatementList'
import Dashboard from './components/Dashboard'
import Login from './components/Login'

const s = {
  app: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  uploadWrapper: {
    flex: 1,
    overflowY: 'auto',
    background: '#f0f2f5',
    padding: '32px',
  },
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'))

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    setToken(null)
    setStatements([])
    setSelectedId(null)
  }
  const [statements, setStatements] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    if (!token) return
    listStatements().then(data => {
      setStatements(data)
      if (data.length > 0) setSelectedId(data[0].id)
    }).catch(() => {})
  }, [token])

  if (!token) {
    return <Login onLogin={setToken} />
  }

  const selectedStatement = statements.find(s => s.id === selectedId)

  const handleUploaded = (stmt) => {
    setStatements(prev => [stmt, ...prev])
    setSelectedId(stmt.id)
    setShowUpload(false)
  }

  const handleDeleted = (id) => {
    setStatements(prev => {
      const updated = prev.filter(s => s.id !== id)
      if (selectedId === id) {
        setSelectedId(updated.length > 0 ? updated[0].id : null)
      }
      return updated
    })
  }

  const handleNew = () => {
    setShowUpload(true)
    setSelectedId(null)
  }

  const showDashboard = selectedStatement && !showUpload

  return (
    <div style={s.app}>
      <StatementList
        statements={statements}
        selectedId={selectedId}
        onSelect={(id) => { setSelectedId(id); setShowUpload(false) }}
        onDeleted={handleDeleted}
        onNew={handleNew}
        onLogout={handleLogout}
      />
      <div style={s.main}>
        {showDashboard ? (
          <Dashboard statement={selectedStatement} />
        ) : (
          <div style={s.uploadWrapper}>
            <Upload onUploaded={handleUploaded} />
          </div>
        )}
      </div>
    </div>
  )
}
