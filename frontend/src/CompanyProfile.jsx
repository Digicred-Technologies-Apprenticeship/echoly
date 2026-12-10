import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { Card, Button, Input, Alert, Loading } from './ui'

export default function CompanyProfile() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  // whiteboards for editing
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [description, setDescription] = useState('')

  // whiteboards for the score and Run all
  const [score, setScore] = useState(null)
  const [running, setRunning] = useState(false)
  const [runMessage, setRunMessage] = useState('')

  async function loadScore() {
    const res = await fetch(`http://localhost:3000/api/companies/${id}/geoscore`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setScore(await res.json())
    }
  }

  useEffect(() => {
    if (!token) return
    fetch(`http://localhost:3000/api/companies/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          setNotFound(true)
          setLoading(false)
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (data) {
          setCompany(data)
          setLoading(false)
        }
      })
  }, [id])

  useEffect(() => {
    if (!token) return
    loadScore()
  }, [id])

  // doorman stays AFTER the hooks
  if (!token) return <Navigate to="/login" />

  function startEdit() {
    setName(company.name)
    setIndustry(company.industry)
    setDescription(company.description || '')
    setEditing(true)
  }

  async function handleSave() {
    const response = await fetch(`http://localhost:3000/api/companies/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, industry, description }),
    })
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Could not save')
      return
    }
    setError('')
    setCompany(data)
    setEditing(false)
  }

  async function handleRunAll() {
    setRunning(true)
    setRunMessage('')
    try {
      const response = await fetch(`http://localhost:3000/api/companies/${id}/run-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.error || 'Run failed. The AI may have reached its daily limit.')
      } else {
        setError('')
        await loadScore()
        let message = `Ran ${data.ran} prompt${data.ran === 1 ? '' : 's'}.`
        if (data.failed > 0) {
          message = message + ` ${data.failed} failed, please run again.`
        }
        setRunMessage(message)
      }
    } catch (err) {
      setError('Could not reach the server. Check that the backend is running.')
    }
    setRunning(false)
  }

  if (loading) return <Loading />
  if (notFound) return <p>Company not found.</p>

  const hasRuns = score && score.totalEchoes > 0

  // The edit form replaces the page, so there is only ever one thing to look at.
  if (editing) {
    return (
      <>
        <h1 className="mb-6 font-display text-3xl">Edit company</h1>
        <Alert message={error} onDismiss={() => setError('')} />
        <Card className="space-y-4 p-6">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Company name" />
          <Input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="Industry"
          />
          <Input
            as="textarea"
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this company sell? This helps you write better prompts."
          />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave}>Save</Button>
            <Button look="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      </>
    )
  }

  return (
    <>
      {/* Name and industry, with the industry as a quiet label above it. */}
      <div className="mb-10 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-echo-accent">{company.industry}</p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">{company.name}</h1>
        </div>
        <Button look="secondary" onClick={startEdit} className="shrink-0">
          Edit
        </Button>
      </div>

      <Alert message={error} onDismiss={() => setError('')} />

      {/* The score is the point of the product, so it gets the biggest space. */}
      <Card className="p-8">
        <p className="text-sm tracking-wide text-echo-text-muted">GEO SCORE</p>

        {hasRuns ? (
          <>
            {/* The score uses the brand colour, not green. A 0% score shown in
                green would read as "good", which would be a lie. */}
            <p className="mt-2 font-display text-7xl leading-none tracking-tight text-echo-accent">
              {Math.round(score.geoScore)}
              <span className="text-4xl text-echo-text-muted">%</span>
            </p>
            <p className="mt-3 max-w-md text-echo-text-muted">
              {company.name} appeared in {score.mentionedCount} of {score.totalEchoes} AI answers.
            </p>
          </>
        ) : (
          <>
            <p className="mt-2 font-display text-7xl leading-none tracking-tight text-echo-border">
              --
            </p>
            <p className="mt-3 max-w-md text-echo-text-muted">
              No answers checked yet. Run your prompts to get a score.
            </p>
          </>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button onClick={handleRunAll} disabled={running}>
            {running ? 'Running all prompts...' : 'Run all prompts'}
          </Button>
          {running && (
            <p className="text-sm text-echo-text-muted">
              This can take up to a minute. Keep this page open.
            </p>
          )}
          {runMessage && !running && (
            <p className="text-sm text-echo-text-muted">{runMessage}</p>
          )}
        </div>
      </Card>

      {/* Two supporting numbers, so the score has context instead of standing alone. */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Card className="p-6">
          <p className="text-sm text-echo-text-muted">Answers checked</p>
          <p className="mt-1 font-display text-3xl">{hasRuns ? score.totalEchoes : 0}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-echo-text-muted">Answers mentioning you</p>
          <p className="mt-1 font-display text-3xl">{hasRuns ? score.mentionedCount : 0}</p>
        </Card>
      </div>

      {/* Only shown when there is something to say. No "no description yet". */}
      {company.description && (
        <Card className="mt-4 p-6">
          <p className="mb-2 text-sm text-echo-text-muted">About</p>
          <p className="leading-relaxed">{company.description}</p>
        </Card>
      )}

      <details className="mt-8 text-sm text-echo-text-muted">
        <summary className="cursor-pointer hover:text-echo-text">
          How is this score calculated?
        </summary>
        <div className="mt-4 max-w-2xl space-y-3 border-l border-echo-border pl-4">
          <p>
            1. Echoly asks the AI each of your prompts the way a real customer would, without naming
            your brand.
          </p>
          <p>2. It saves every answer and checks whether your brand name appears in it.</p>
          <p>
            3. Score = answers that mention your brand / total answers. For example, 2 of 6 answers
            is 33%.
          </p>
          <p>
            4. It also reads the tone around your brand and lists the brands the AI recommended, with
            your position in that list.
          </p>
          <p>
            Good to know: this is one AI engine (Gemini), and answers can change a little between
            runs, so treat it as a snapshot you re-run over time.
          </p>
        </div>
      </details>
    </>
  )
}
