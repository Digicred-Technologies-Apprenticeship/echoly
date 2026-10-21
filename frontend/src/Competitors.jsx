import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'

export default function Competitors() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [competitors, setCompetitors] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    fetch(`http://localhost:3000/api/companies/${id}/competitors`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCompetitors(data)
        setLoading(false)
      })
  }, [id])

  // doorman stays AFTER the hooks
  if (!token) return <Navigate to="/login" />

  async function handleAdd(e) {
    e.preventDefault()
    const response = await fetch(`http://localhost:3000/api/companies/${id}/competitors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name }),
    })
    const data = await response.json()
    if (!response.ok) {
      alert(data.error || 'Could not add competitor')
      return
    }
    setCompetitors([...competitors, data])
    setName('')
  }

  return (
    <div className="min-h-screen bg-echo-bg p-8 text-echo-text">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-3xl">Competitors</h1>

        <form onSubmit={handleAdd} className="mt-6 flex gap-3">
          <input
            className="flex-1 rounded-lg border border-echo-border bg-echo-panel px-3 py-2 text-echo-text outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Competitor name, e.g. Puma"
          />
          <button type="submit" className="rounded-full bg-white px-5 py-2 text-black">
            Add
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {loading && <p className="text-echo-text-muted">Loading...</p>}
          {!loading && competitors.length === 0 && (
            <p className="text-echo-text-muted">No competitors yet. Add your first one above.</p>
          )}
          {competitors.map((c) => (
            <div key={c._id} className="rounded-xl border border-echo-border bg-echo-panel px-4 py-3">
              {c.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}