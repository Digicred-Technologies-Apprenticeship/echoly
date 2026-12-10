import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { PageHeader, Card, Button, Input, Alert, Badge, Loading, Empty } from './ui'

export default function Prompts() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [prompts, setPrompts] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)

  // new whiteboards for running
  const [runningId, setRunningId] = useState(null)
  const [results, setResults] = useState({})

  // one whiteboard for the latest problem, so nothing needs a browser popup
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetch(`http://localhost:3000/api/companies/${id}/prompts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setPrompts(data)
        setLoading(false)
      })
  }, [id])

  // doorman stays AFTER the hooks
  if (!token) return <Navigate to="/login" />

  async function handleAdd(e) {
    e.preventDefault()
    const response = await fetch(`http://localhost:3000/api/companies/${id}/prompts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    })
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Could not add prompt')
      return
    }
    setError('')
    setPrompts([...prompts, data])
    setText('')
  }

  async function handleRun(promptId) {
    setRunningId(promptId)
    try {
      const response = await fetch(`http://localhost:3000/api/prompts/${promptId}/run`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Run failed. The AI may have reached its daily limit.')
      } else {
        setError('')
        setResults({ ...results, [promptId]: data })
      }
    } catch (err) {
      // named err, not error, so it doesn't cover up the error whiteboard above
      setError('Could not reach the server. Check that the backend is running.')
    }
    setRunningId(null)
  }

  async function handleDelete(promptId) {
    // deleting a prompt also deletes its saved AI answers, so ask first
    if (!window.confirm('Delete this prompt and its saved AI answers?')) return
    const response = await fetch(
      `http://localhost:3000/api/companies/${id}/prompts/${promptId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    )
    if (!response.ok) {
      const data = await response.json()
      setError(data.error || 'Could not delete prompt')
      return
    }
    setError('')
    // keep everyone except the deleted one (a NEW array, so the page updates)
    setPrompts(prompts.filter((p) => p._id !== promptId))
  }

  return (
    <>
      <PageHeader
        title="Prompts"
        subtitle="Questions a real customer might ask an AI, where your brand should show up."
      />

      <Alert message={error} onDismiss={() => setError('')} />

      <Card className="mb-8 p-5">
        <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. What are the best visitor management systems for offices?"
          />
          <Button type="submit" className="shrink-0">
            Add prompt
          </Button>
        </form>
      </Card>

      {loading && <Loading />}

      {!loading && prompts.length === 0 && (
        <Empty>No prompts yet. Add your first one above.</Empty>
      )}

      <div className="space-y-3">
        {prompts.map((p) => {
          const result = results[p._id]
          return (
            <Card key={p._id} className="px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <p className="leading-relaxed">{p.text}</p>
                <div className="flex shrink-0 gap-2">
                  <Button
                    look="secondary"
                    onClick={() => handleRun(p._id)}
                    disabled={runningId !== null}
                  >
                    {runningId === p._id ? 'Running...' : 'Run'}
                  </Button>
                  <Button
                    look="danger"
                    onClick={() => handleDelete(p._id)}
                    disabled={runningId !== null}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              {result && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-echo-border pt-4">
                  <Badge tone={result.echo.mentioned ? 'good' : 'bad'}>
                    {result.echo.mentioned ? 'Brand mentioned' : 'Brand not mentioned'}
                  </Badge>
                  <Badge>Tone: {result.echo.sentiment}</Badge>
                  <Badge>
                    Tracked competitors:{' '}
                    {result.competitorsMentioned.length > 0
                      ? result.competitorsMentioned.join(', ')
                      : 'none'}
                  </Badge>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </>
  )
}
