// Shared building blocks for the whole app.
//
// Before this file, every page wrote out the same long className strings by
// hand, in a different order each time. That is why the app looked slightly
// different on every page. Now the look lives in one place: change it here and
// every page changes together.

// The outer shell of a page: background, text colour and one fixed width so
// content never jumps when you move between pages.
export function Page({ children }) {
  return (
    <div className="min-h-screen bg-echo-bg text-echo-text">
      <div className="mx-auto max-w-4xl px-6 py-10">{children}</div>
    </div>
  )
}

// Title, one line of explanation, and room for a button on the right.
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-echo-text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

// A raised panel. Everything that sits "on" the background uses this.
export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-echo-border bg-echo-panel ${className}`}>
      {children}
    </div>
  )
}

// One button, three looks.
//   primary   - the main action on the page (cream, filled)
//   secondary - everything else (outlined)
//   danger    - delete
const buttonLooks = {
  primary:
    'bg-echo-text text-echo-bg hover:bg-echo-accent hover:text-echo-bg disabled:hover:bg-echo-text',
  secondary:
    'border border-echo-border text-echo-text hover:border-echo-accent hover:text-echo-accent',
  danger:
    'border border-echo-border text-echo-negative hover:border-echo-negative',
}

export function Button({ look = 'primary', className = '', children, ...rest }) {
  return (
    <button
      className={`rounded-full px-5 py-2 text-sm font-medium transition-colors
                  disabled:cursor-not-allowed disabled:opacity-50
                  ${buttonLooks[look]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

// A text box. `as="textarea"` gives you the multi-line version.
export function Input({ as = 'input', className = '', ...rest }) {
  const Tag = as
  return (
    <Tag
      className={`w-full rounded-lg border border-echo-border bg-echo-panel px-3 py-2
                  text-echo-text placeholder:text-echo-text-muted outline-none
                  focus:border-echo-accent ${className}`}
      {...rest}
    />
  )
}

// One place for any problem message, instead of a grey browser popup.
export function Alert({ message, onDismiss }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-echo-negative/40
                 bg-echo-negative/10 px-4 py-3 text-sm text-echo-negative"
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss this message"
          className="shrink-0 opacity-70 hover:opacity-100"
        >
          &#10005;
        </button>
      )}
    </div>
  )
}

// A small rounded label, used for yes/no and tone.
// Badges show data, so they use the positive/negative colours, never the
// brand accent.
const badgeLooks = {
  neutral: 'border border-echo-border text-echo-text-muted',
  good: 'border border-echo-positive/40 bg-echo-positive/10 text-echo-positive',
  bad: 'border border-echo-negative/40 bg-echo-negative/10 text-echo-negative',
}

export function Badge({ tone = 'neutral', children }) {
  return (
    <span className={`rounded-full px-3 py-1 text-sm ${badgeLooks[tone]}`}>{children}</span>
  )
}

// Shown while data is still coming from the backend.
export function Loading({ what = 'Loading...' }) {
  return <p className="text-echo-text-muted">{what}</p>
}

// Shown when there is nothing yet, instead of a blank screen.
export function Empty({ children }) {
  return (
    <Card className="px-5 py-8 text-center text-echo-text-muted">{children}</Card>
  )
}
