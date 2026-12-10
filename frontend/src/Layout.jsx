// The bar that sits at the top of every signed-in page.
//
// Before this, the only way to move between Competitors, Prompts and Results
// was the pill buttons at the bottom of the company page, or typing the URL.
// Now there is one bar, always in the same place, that also shows you where
// you currently are.

import { Link, NavLink, useParams, useNavigate } from 'react-router-dom'

export default function Layout({ children }) {
  // `id` is only set when the URL is a company page, e.g. /company/abc123/prompts
  const { id } = useParams()
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  // The tabs for one company. react-router gives NavLink an `isActive` flag,
  // so the tab you are on can look different without us tracking it ourselves.
  const tabs = id
    ? [
        { to: `/company/${id}`, label: 'Overview', end: true },
        { to: `/company/${id}/competitors`, label: 'Competitors' },
        { to: `/company/${id}/prompts`, label: 'Prompts' },
        { to: `/company/${id}/results`, label: 'Results' },
      ]
    : []

  return (
    <div className="min-h-screen bg-echo-bg text-echo-text">
      <header className="sticky top-0 z-10 border-b border-echo-border bg-echo-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <Link to="/dashboard" className="font-display text-xl tracking-tight">
            Echoly
          </Link>

          <nav className="flex items-center gap-1" aria-label="Company sections">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-echo-panel text-echo-accent'
                      : 'text-echo-text-muted hover:text-echo-text'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={handleLogout}
            className="shrink-0 text-sm text-echo-text-muted transition-colors hover:text-echo-text"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">{children}</main>
    </div>
  )
}
