import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { PageHeader, Card, Button, Input, Alert, Loading, Empty } from './ui'

export default function Competitors() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [competitors, setCompetitors] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      setError(data.error || 'Could not add competitor')
      return
    }
    setError('')
    setCompetitors([...competitors, data])
    setName('')
  }

  async function handleDelete(competitorId) {
    const response = await fetch(
      `http://localhost:3000/api/companies/${id}/competitors/${competitorId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    )
    if (!response.ok) {
      const data = await response.json()
      setError(data.error || 'Could not delete competitor')
      return
    }
    setError('')
    // keep everyone except the deleted one (a NEW array, so the page updates)
    setCompetitors(competitors.filter((c) => c._id !== competitorId))
  }

  return (
    <>
      <PageHeader
        title="Competitors"
        subtitle="The brands you want to be compared against in AI answers."
      />

      <Alert message={error} onDismiss={() => setError('')} />

      <form onSubmit={handleAdd} className="mb-6 flex gap-3">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Competitor name, e.g. Envoy"
        />
        <Button type="submit" className="shrink-0">
          Add
        </Button>
      </form>

      {loading && <Loading />}

      {!loading && competitors.length === 0 && (
        <Empty>No competitors yet. Add your first one above.</Empty>
      )}

      <div className="space-y-3">
        {competitors.map((c) => (
          <Card key={c._id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span>{c.name}</span>
            <Button look="danger" onClick={() => handleDelete(c._id)} className="shrink-0">
              Delete
            </Button>
          </Card>
        ))}
      </div>
    </>
  )
}
