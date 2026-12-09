import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'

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
    <div className="min-h-screen bg-echo-bg p-8 text-echo-text">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-3xl">Prompts</h1>
        <p className="mt-1 text-echo-text-muted">
          Questions people might ask an AI, where your brand should show up.
        </p>

        <form onSubmit={handleAdd} className="mt-6 flex gap-3">
          <input
            className="flex-1 rounded-lg border border-echo-border bg-echo-panel px-3 py-2 text-echo-text outline-none"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. What is the best running shoe brand?"
          />
          <button type="submit" className="rounded-full bg-white px-5 py-2 text-black">
            Add
          </button>
        </form>

        {/* every problem shows up here, in the page's own styling */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss this message"
              className="shrink-0 text-red-300"
            >
              &#10005;
            </button>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {loading && <p className="text-echo-text-muted">Loading...</p>}
          {!loading && prompts.length === 0 && (
            <p className="text-echo-text-muted">No prompts yet. Add your first one above.</p>
          )}

          {prompts.map((p) => {
            const result = results[p._id]
            return (
              <div key={p._id} className="rounded-xl border border-echo-border bg-echo-panel px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span>{p.text}</span>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleRun(p._id)}
                      disabled={runningId !== null}
                      className="rounded-full border border-echo-border px-4 py-1 disabled:opacity-50"
                    >
                      {runningId === p._id ? 'Running...' : 'Run'}
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      disabled={runningId !== null}
                      className="rounded-full border border-echo-border px-4 py-1 text-red-400 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {result && (
                  <div className="mt-3 space-y-1 border-t border-echo-border pt-3 text-sm text-echo-text-muted">
                    <p>
                      Brand mentioned:{' '}
                      <span className="text-echo-text">{result.echo.mentioned ? 'Yes' : 'No'}</span>
                    </p>
                    <p>
                      Tone: <span className="text-echo-text">{result.echo.sentiment}</span>
                    </p>
                    <p>
                      Tracked competitors:{' '}
                      <span className="text-echo-text">
                        {result.competitorsMentioned.length > 0
                          ? result.competitorsMentioned.join(', ')
                          : 'None'}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}