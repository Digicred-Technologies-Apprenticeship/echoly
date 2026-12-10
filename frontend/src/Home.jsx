import { Link } from 'react-router-dom'

function Header() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-echo-bg">
      {/* Warm glow behind the headline. Both stops are warm now, so it reads as
          one light source instead of two unrelated colours. */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 30% 20%, #E0A83C 0%, transparent 42%), radial-gradient(circle at 72% 65%, #332C22 0%, transparent 55%)',
        }}
      ></div>

      <div className="relative z-10">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-8 py-6">
          <div className="font-display text-lg font-bold tracking-wide text-echo-text">
            ECHOLY
          </div>

          {/* Real links. Nothing here is decoration - every item goes somewhere. */}
          <div className="hidden gap-8 text-xs font-medium tracking-widest text-echo-text-muted md:flex">
            <a href="#benefits" className="transition-colors hover:text-echo-text">
              PRODUCT
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-echo-text">
              HOW IT WORKS
            </a>
            <a
              href="https://github.com/Digicred-Technologies-Apprenticeship/echoly"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-echo-text"
            >
              GITHUB
            </a>
          </div>

          <div className="flex items-center gap-6">
            <Link
              to="/login"
              className="text-xs font-medium tracking-wide text-echo-text-muted transition-colors hover:text-echo-text"
            >
              LOG IN
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-echo-text px-5 py-2.5 text-xs font-semibold tracking-wide text-echo-bg transition-colors hover:bg-echo-accent"
            >
              GET STARTED
            </Link>
          </div>
        </nav>

        <div className="mx-auto max-w-4xl px-6 pb-32 pt-28 text-center md:pt-36">
          <p className="mb-5 text-sm tracking-widest text-echo-accent">AI VISIBILITY</p>
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-echo-text md:text-7xl">
            Understand how your brand
            <br />
            shows up in AI answers
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-echo-text-muted">
            Ask AI engines the questions your customers ask. See whether you are mentioned, who is
            mentioned instead, and track it over time.
          </p>
          <div className="mt-10 flex items-center justify-center gap-5">
            <Link
              to="/register"
              className="rounded-full bg-echo-text px-7 py-3.5 text-sm font-semibold text-echo-bg transition-colors hover:bg-echo-accent"
            >
              GET STARTED
            </Link>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-echo-text-muted transition-colors hover:text-echo-text"
            >
              See how it works
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header
