import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Button, Input, Alert } from './ui'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  // Set by the register page after it creates an account.
  const justRegistered = location.state?.justRegistered

  async function handleSubmit(e) {
    e.preventDefault()
    setSigningIn(true)
    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Login failed')
        setSigningIn(false)
        return
      }

      localStorage.setItem('token', data.token)
      navigate('/dashboard')
    } catch (err) {
      setError('Could not reach the server. Check that the backend is running.')
      setSigningIn(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-echo-bg px-6">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 30% 20%, #E0A83C 0%, transparent 40%), radial-gradient(circle at 70% 80%, #332C22 0%, transparent 50%)',
        }}
      ></div>

      <Link
        to="/"
        className="absolute left-8 top-8 z-10 text-sm text-echo-text-muted transition-colors hover:text-echo-text"
      >
        &larr; Back
      </Link>

      <div className="relative z-10 w-full max-w-sm">
        <h1 className="mb-8 text-center font-display text-3xl font-bold text-echo-text">
          Log in to Echoly
        </h1>

        {justRegistered && !error && (
          <div className="mb-6 rounded-xl border border-echo-positive/40 bg-echo-positive/10 px-4 py-3 text-sm text-echo-positive">
            Account created. Log in to continue.
          </div>
        )}

        <Alert message={error} onDismiss={() => setError('')} />

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="py-3"
          />
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="py-3 pr-16"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-echo-text-muted hover:text-echo-text"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <Button type="submit" disabled={signingIn} className="mt-2 py-3">
            {signingIn ? 'Logging in...' : 'Log in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-echo-text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-echo-text hover:text-echo-accent">
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
