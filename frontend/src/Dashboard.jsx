import { useState, useEffect } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { PageHeader, Card, Button, Input, Alert, Loading, Empty } from './ui'

function Dashboard() {
  const token = localStorage.getItem('token')

  const [companies, setCompanies] = useState([])
  const [scores, setScores] = useState({}) // companyId -> geoscore response
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')

  // A dashboard that only lists names isn't a dashboard. So after the
  // companies arrive we fetch each score, all at once rather than one by one.
  async function loadScores(list) {
    const entries = await Promise.all(
      list.map(async (c) => {
        try {
          const res = await fetch(`http://localhost:3000/api/companies/${c._id}/geoscore`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          return [c._id, res.ok ? await res.json() : null]
        } catch {
          return [c._id, null]
        }
      })
    )
    setScores(Object.fromEntries(entries))
  }

  useEffect(() => {
    if (!token) return
    async function loadCompanies() {
      try {
        const response = await fetch('http://localhost:3000/api/companies', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await response.json()
        if (Array.isArray(data)) {
          setCompanies(data)
          loadScores(data)
        }
      } catch {
        setError('Could not reach the server. Check that the backend is running.')
      }
      setLoading(false)
    }
    loadCompanies()
  }, [])

  // doorman stays AFTER the hooks
  if (!token) return <Navigate to="/login" />

  async function handleAdd(e) {
    e.preventDefault()
    const response = await fetch('http://localhost:3000/api/companies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, industry }),
    })
    const data = await response.json()

    if (!response.ok) {
      setError(data.error || 'Could not add company')
      return
    }

    setError('')
    setCompanies([...companies, data])
    setName('')
    setIndustry('')
  }

  return (
    <>
      <PageHeader
        title="Companies"
        subtitle={
          companies.length > 0
            ? `${companies.length} brand${companies.length === 1 ? '' : 's'} tracked across AI answers.`
            : 'Brands you want to track across AI answers.'
        }
      />

      <Alert message={error} onDismiss={() => setError('')} />

      <Card className="mb-8 p-5">
        <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Company name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          />
          <Button type="submit" className="shrink-0">
            Add company
          </Button>
        </form>
      </Card>

      {loading && <Loading />}

      {!loading && companies.length === 0 && (
        <Empty>No companies yet. Add your first one above to start tracking it.</Empty>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {companies.map((c) => {
          const score = scores[c._id]
          const hasRuns = score && score.totalEchoes > 0

          return (
            <Link key={c._id} to={`/company/${c._id}`} className="group block">
              <Card className="flex h-full items-start justify-between gap-4 p-5 transition-colors group-hover:border-echo-accent">
                <div className="min-w-0">
                  <p className="truncate font-medium text-echo-text">{c.name}</p>
                  <p className="mt-1 truncate text-sm text-echo-text-muted">{c.industry}</p>
                </div>

                <div className="shrink-0 text-right">
                  {hasRuns ? (
                    <>
                      <p className="font-display text-2xl leading-none text-echo-accent">
                        {Math.round(score.geoScore)}%
                      </p>
                      <p className="mt-1 text-xs text-echo-text-muted">
                        {score.mentionedCount}/{score.totalEchoes} answers
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-2xl leading-none text-echo-border">--</p>
                      <p className="mt-1 text-xs text-echo-text-muted">not run</p>
                    </>
                  )}
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export default Dashboard
