import { useState, useEffect } from 'react'
import { useParams, Navigate, Link } from 'react-router-dom'

export default function CompanyProfile() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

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
      alert(data.error || 'Could not save')
      return
    }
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
        alert(data.error || 'Run failed')
      } else {
        await loadScore()
        let message = `Ran ${data.ran} prompt${data.ran === 1 ? '' : 's'}.`
        if (data.failed > 0) {
          message = message + ` ${data.failed} failed, please run again.`
        }
        setRunMessage(message)
      }
    } catch (error) {
      alert('Could not reach the server')
    }
    setRunning(false)
  }

  if (loading) return <p className="p-8 text-echo-text-muted">Loading...</p>
  if (notFound) return <p className="p-8 text-echo-text">Company not found.</p>

  const inputClass =
    'w-full rounded-lg border border-echo-border bg-echo-bg px-3 py-2 text-echo-text outline-none'

  return (
    <div className="min-h-screen bg-echo-bg p-8 text-echo-text">
      <div className="mx-auto max-w-2xl rounded-2xl border border-echo-border bg-echo-panel p-6">
        {editing ? (
          <div className="space-y-3">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Company name" />
            <input className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" />
            <textarea className={inputClass} rows="4" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
            <div className="flex gap-3">
              <button onClick={handleSave} className="rounded-full bg-white px-5 py-2 text-black">Save</button>
              <button onClick={() => setEditing(false)} className="rounded-full border border-echo-border px-5 py-2">Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-display text-3xl">{company.name}</h1>
            <p className="mt-1 text-echo-text-muted">{company.industry}</p>
            <p className="mt-4">{company.description || 'No description yet.'}</p>
            <p className="mt-4 text-sm text-echo-text-muted">
              Added on {new Date(company.createdAt).toLocaleDateString()}
            </p>

            <div className="mt-6 rounded-xl border border-echo-border bg-echo-bg p-5">
              <p className="text-sm text-echo-text-muted">GEO Score</p>
              {score && score.totalEchoes > 0 ? (
                <>
                  <p className="font-display text-5xl">{Math.round(score.geoScore)}%</p>
                  <p className="mt-1 text-sm text-echo-text-muted">
                    {company.name} was mentioned in {score.mentionedCount} of {score.totalEchoes} AI answers.
                  </p>
                </>
              ) : (
                <p className="mt-1 text-echo-text-muted">
                  No runs yet. Click Run all to get your score.
                </p>
              )}

              <button
                onClick={handleRunAll}
                disabled={running}
                className="mt-4 rounded-full bg-white px-5 py-2 text-black disabled:opacity-50"
              >
                {running ? 'Running all prompts...' : 'Run all prompts'}
              </button>
              {running && (
                <p className="mt-2 text-sm text-echo-text-muted">
                  This can take up to a minute. Please keep this page open.
                </p>
              )}
              {runMessage && !running && (
                <p className="mt-2 text-sm text-echo-text-muted">{runMessage}</p>
              )}

                            <details className="mt-4 text-sm text-echo-text-muted">
                <summary className="cursor-pointer underline">How is this score calculated?</summary>
                <div className="mt-3 space-y-2">
                  <p>
                    1. Echoly asks the AI each of your prompts the way a real customer would, without
                    naming your brand.
                  </p>
                  <p>2. It saves every answer and checks whether your brand name appears in it.</p>
                  <p>
                    3. Score = answers that mention your brand / total answers. For example, 2 of 6
                    answers is 33%.
                  </p>
                  <p>
                    4. It also reads the tone around your brand and lists the brands the AI recommended,
                    with your position in that list.
                  </p>
                  <p>
                    Good to know: this is one AI engine (Gemini), and answers can change a little between
                    runs, so treat it as a snapshot you re-run over time.
                  </p>
                </div>
              </details>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={startEdit} className="rounded-full border border-echo-border px-5 py-2">
                Edit
              </button>
              <Link
                to={`/company/${id}/competitors`}
                className="rounded-full border border-echo-border px-5 py-2"
              >
                Competitors
              </Link>
              <Link
                to={`/company/${id}/prompts`}
                className="rounded-full border border-echo-border px-5 py-2"
              >
                Prompts
              </Link>
              <Link
  to={`/company/${id}/results`}
  className="rounded-full border border-echo-border px-5 py-2"
>
  Results
</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}