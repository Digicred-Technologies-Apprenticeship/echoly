import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'

export default function Results() {
  const { id } = useParams()
  const token = localStorage.getItem('token')

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    if (!token) return
    fetch(`http://localhost:3000/api/companies/${id}/results`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setResults(data)
        setLoading(false)
      })
  }, [id])

  // doorman stays AFTER the hooks
  if (!token) return <Navigate to="/login" />

  return (
    <div className="min-h-screen bg-echo-bg p-8 text-echo-text">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-3xl">Results</h1>
        <p className="mt-1 text-echo-text-muted">
          What the AI answered for each prompt, and whether your brand showed up.
        </p>

        <div className="mt-6 space-y-4">
          {loading && <p className="text-echo-text-muted">Loading...</p>}
          {!loading && results.length === 0 && (
            <p className="text-echo-text-muted">No prompts yet. Add some on the Prompts page.</p>
          )}

          {results.map((r) => (
            <div key={r.promptId} className="rounded-xl border border-echo-border bg-echo-panel px-4 py-4">
              <p className="font-medium">{r.text}</p>

              {r.echo ? (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span
                      className={`rounded-full px-3 py-1 ${
                        r.echo.mentioned
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-red-500/15 text-red-400'
                      }`}
                    >
                      {r.echo.mentioned ? 'Brand mentioned' : 'Brand not mentioned'}
                    </span>
                    <span className="rounded-full border border-echo-border px-3 py-1 text-echo-text-muted">
                      Tone: {r.echo.sentiment}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-echo-text-muted">
                    Your brand's position:{' '}
                    <span className="text-echo-text">
                      {r.rank
                        ? `#${r.rank} of ${r.brands.length} brands the AI listed`
                        : r.echo.mentioned
                        ? 'Mentioned in the text, but not in the AI\'s list'
                        : 'Not in the AI\'s answer'}
                    </span>
                  </p>

                  {r.brands.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm text-echo-text-muted">Brands the AI recommended:</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-sm">
                        {r.brands.map((b, i) => (
                          <span
                            key={b}
                            className={`rounded-full border px-3 py-1 ${
                              r.rank === i + 1
                                ? 'border-green-400 bg-green-500/15 text-green-400'
                                : 'border-echo-border text-echo-text-muted'
                            }`}
                          >
                            {i + 1}. {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="mt-3 text-sm text-echo-text-muted">
                    Competitors in this answer:{' '}
                    <span className="text-echo-text">
                      {r.competitorsMentioned.length > 0 ? r.competitorsMentioned.join(', ') : 'None'}
                    </span>
                  </p>

                  <button
                    onClick={() => setOpenId(openId === r.promptId ? null : r.promptId)}
                    className="mt-3 text-sm underline"
                  >
                    {openId === r.promptId ? 'Hide AI answer' : 'Show AI answer'}
                  </button>

                  {openId === r.promptId && (
                    <div className="mt-3 whitespace-pre-wrap rounded-lg border border-echo-border bg-echo-bg p-4 text-sm">
                      {r.echo.responseText}
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-echo-text-muted">
                  Not run yet. Go back to the company page and click Run all prompts.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}