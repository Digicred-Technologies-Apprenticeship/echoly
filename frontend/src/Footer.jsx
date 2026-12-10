// A page without a footer reads as unfinished, however good the rest is.
// This one is deliberately thin: who made it, what it is, where the code lives.

function Footer() {
  return (
    <footer className="border-t border-echo-border bg-echo-bg px-8 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-lg font-bold tracking-wide text-echo-text">ECHOLY</p>
          <p className="mt-1 text-sm text-echo-text-muted">
            Generative Engine Optimization, measured honestly.
          </p>
        </div>

        <nav className="flex flex-wrap gap-6 text-sm text-echo-text-muted" aria-label="Footer">
          <a href="#benefits" className="transition-colors hover:text-echo-text">
            Product
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-echo-text">
            How it works
          </a>
          <a
            href="https://github.com/Digicred-Technologies-Apprenticeship/echoly"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-echo-text"
          >
            GitHub
          </a>
        </nav>
      </div>

      <div className="mx-auto mt-10 max-w-6xl border-t border-echo-border pt-6">
        <p className="text-xs text-echo-text-muted">
          Open source under the MIT licence. Built by Ashvini Poonia. Visibility scores come from
          Gemini and are a snapshot, not a ranking.
        </p>
      </div>
    </footer>
  )
}

export default Footer
