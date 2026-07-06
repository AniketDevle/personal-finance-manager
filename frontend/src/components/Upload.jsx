import { useState, useRef } from 'react'
import { uploadStatement } from '../api'

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '24px',
  },
  heading: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a1a2e',
  },
  sub: {
    color: '#666',
    fontSize: '15px',
    textAlign: 'center',
    maxWidth: '400px',
  },
  dropzone: {
    border: '2px dashed #6c63ff',
    borderRadius: '16px',
    padding: '48px 64px',
    textAlign: 'center',
    cursor: 'pointer',
    background: '#fafafe',
    transition: 'all 0.2s',
    width: '420px',
  },
  dropzoneActive: {
    background: '#eeecff',
    borderColor: '#4f46e5',
  },
  icon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  dropText: {
    color: '#444',
    fontSize: '15px',
    lineHeight: '1.6',
  },
  button: {
    marginTop: '12px',
    padding: '10px 28px',
    background: '#6c63ff',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background 0.2s',
  },
  error: {
    background: '#fee2e2',
    color: '#dc2626',
    padding: '12px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    maxWidth: '420px',
    textAlign: 'center',
  },
  loading: {
    color: '#6c63ff',
    fontSize: '15px',
  },
  banks: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: '420px',
  },
  chip: {
    background: '#ede9fe',
    color: '#5b21b6',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '500',
  },
}

export default function Upload({ onUploaded }) {
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError(null)
    setLoading(true)
    try {
      const statement = await uploadStatement(file)
      onUploaded(statement)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  return (
    <div style={styles.container}>
      <div>
        <h1 style={styles.heading}>Credit Card Parser</h1>
        <p style={styles.sub}>Upload your credit card statement CSV to analyze spending by category</p>
      </div>

      <div
        style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneActive : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
      >
        <div style={styles.icon}>📄</div>
        <p style={styles.dropText}>
          Drag & drop your CSV file here<br />
          <span style={{ color: '#999', fontSize: '13px' }}>or click to browse</span>
        </p>
        <button
          style={styles.button}
          onClick={(e) => { e.stopPropagation(); inputRef.current.click() }}
        >
          Choose File
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      <div>
        <p style={{ color: '#888', fontSize: '12px', textAlign: 'center', marginBottom: '8px' }}>
          Supported banks
        </p>
        <div style={styles.banks}>
          {['Chase', 'American Express', 'Citi', 'Bank of America', 'Capital One', 'Discover'].map(b => (
            <span key={b} style={styles.chip}>{b}</span>
          ))}
        </div>
      </div>

      {loading && <p style={styles.loading}>Parsing statement...</p>}
      {error && <p style={styles.error}>{error}</p>}
    </div>
  )
}
