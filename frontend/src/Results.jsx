import { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import Markdown from 'react-markdown'
import { PageHeader, Card, Button, Badge, Loading, Empty } from './ui'

// Gemini replies in markdown, so the raw text was showing ** and ### as
// literal characters. react-markdown turns them into real elements; these
// overrides dress those elements in Echoly's own styling, because markdown
// arrives unstyled by default.
const answerStyles = {
  h1: (p) => <h3 className="mt-5 mb-2 font-display text-lg text-echo-text" {...p} />,
  h2: (p) => <h3 className="mt-5 mb-2 font-display text-lg text-echo-text" {...p} />,
  h3: (p) => <h4 className="mt-4 mb-2 font-display text-base text-echo-text" {...p} />,
  h4: (p) => <h4 className="mt-4 mb-2 font-display text-base text-echo-text" {...p} />,
  p: (p) => <p className="mb-3 leading-relaxed" {...p} />,
  ul: (p) => <ul className="mb-3 list-disc space-y-1 pl-5" {...p} />,
  ol: (p) => <ol className="mb-3 list-decimal space-y-1 pl-5" {...p} />,
  li: (p) => <li className="leading-relaxed" {...p} />,
  strong: (p) => <strong className="font-semibold text-echo-text" {...p} />,
  em: (p) => <em className="italic" {...p} />,
  a: (p) => (
    <a
      className="text-echo-accent underline"
      target="_blank"
      rel="noreferrer"
      {...p}
    />
  ),
  code: (p) => (
    <code className="rounded bg-echo-bg px-1.5 py-0.5 text-xs text-echo-text" {...p} />
  ),
  hr: () => <hr className="my-4 border-echo-border" />,
  blockquote: (p) => (
    <blockquote className="my-3 border-l-2 border-echo-border pl-4 italic" {...p} />
  ),
  table: (p) => (
    <div className="mb-3 overflow-x-auto">
      <table className="w-full border-collapse text-left" {...p} />
    </div>
  ),
  th: (p) => <th className="border-b border-echo-border py-2 pr-4 font-semibold" {...p} />,
  td: (p) => <td className="border-b border-echo-border py-2 pr-4" {...p} />,
}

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

  // Worked out from the list we already have, so this costs no extra request.
  const answered = results.filter((r) => r.echo)
  const mentioned = answered.filter((r) => r.echo.mentioned)

  return (
    <>
      <PageHeader
        title="Results"
        subtitle="What the AI actually answered, and whether your brand showed up."
      />

      {loading && <Loading />}

      {!loading && results.length === 0 && (
        <Empty>No prompts yet. Add some on the Prompts page first.</Empty>
      )}

      {/* A summary strip, so this page opens with the answer instead of a list. */}
      {answered.length > 0 && (
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-sm text-echo-text-muted">Visibility</p>
            <p className="mt-1 font-display text-3xl text-echo-accent">
              {Math.round((mentioned.length / answered.length) * 100)}%
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-echo-text-muted">Answers checked</p>
            <p className="mt-1 font-display text-3xl">{answered.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-sm text-echo-text-muted">Mentioning you</p>
            <p className="mt-1 font-display text-3xl">{mentioned.length}</p>
          </Card>
        </div>
      )}

      <div className="space-y-4">
        {results.map((r) => (
          <Card key={r.promptId} className="px-5 py-5">
            <p className="font-medium leading-relaxed">{r.text}</p>

            {r.echo ? (
              <>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge tone={r.echo.mentioned ? 'good' : 'bad'}>
                    {r.echo.mentioned ? 'Brand mentioned' : 'Brand not mentioned'}
                  </Badge>
                  <Badge>Tone: {r.echo.sentiment}</Badge>
                </div>

                <p className="mt-4 text-sm text-echo-text-muted">
                  Your position:{' '}
                  <span className="text-echo-text">
                    {r.rank
                      ? `#${r.rank} of ${r.brands.length} brands the AI listed`
                      : r.echo.mentioned
                      ? "Mentioned in the text, but not in the AI's list"
                      : "Not in the AI's answer"}
                  </span>
                </p>

                {r.brands.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-echo-text-muted">Brands the AI recommended</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {r.brands.map((b, i) => (
                        <span
                          key={b}
                          className={`rounded-full border px-3 py-1 text-sm ${
                            r.rank === i + 1
                              ? 'border-echo-positive/40 bg-echo-positive/10 text-echo-positive'
                              : 'border-echo-border text-echo-text-muted'
                          }`}
                        >
                          {i + 1}. {b}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="mt-4 text-sm text-echo-text-muted">
                  Tracked competitors:{' '}
                  <span className="text-echo-text">
                    {r.competitorsMentioned.length > 0
                      ? r.competitorsMentioned.join(', ')
                      : 'None'}
                  </span>
                </p>

                <div className="mt-4 border-t border-echo-border pt-4">
                  <Button
                    look="secondary"
                    onClick={() => setOpenId(openId === r.promptId ? null : r.promptId)}
                  >
                    {openId === r.promptId ? 'Hide AI answer' : 'Show AI answer'}
                  </Button>

                  {openId === r.promptId && (
                    <div className="mt-4 rounded-lg border border-echo-border bg-echo-bg p-5 text-sm text-echo-text-muted">
                      <Markdown components={answerStyles}>{r.echo.responseText}</Markdown>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-echo-text-muted">
                Not run yet. Open the Overview tab and click Run all prompts.
              </p>
            )}
          </Card>
        ))}
      </div>
    </>
  )
}
