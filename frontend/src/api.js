const BASE = ''

function authHeaders() {
  const token = localStorage.getItem('auth_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function uploadStatement(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/statements/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: form,
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || 'Upload failed')
  }
  return res.json()
}

export async function listStatements() {
  const res = await fetch(`${BASE}/statements/`, { headers: authHeaders() })
  if (!res.ok) throw new Error('Failed to load statements')
  return res.json()
}

export async function deleteStatement(id) {
  const res = await fetch(`${BASE}/statements/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error('Failed to delete statement')
  return res.json()
}

export async function getTransactions(statementId, { category, search } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (search) params.set('search', search)
  const res = await fetch(`${BASE}/transactions/${statementId}?${params}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error('Failed to load transactions')
  return res.json()
}
