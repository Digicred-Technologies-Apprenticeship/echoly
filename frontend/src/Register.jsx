import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Input, Alert } from './ui'

function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Could not create your account')
        setSaving(false)
        return
      }

      // /register deliberately does not hand back a token, so we send her to
      // the login page with a note instead of pretending she is signed in.
      navigate('/login', { state: { justRegistered: true } })
    } catch (err) {
      setError('Could not reach the server. Check that the backend is running.')
      setSaving(false)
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
          Create your account
        </h1>

        <Alert message={error} onDismiss={() => setError('')} />

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="py-3"
          />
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
          <Button type="submit" disabled={saving} className="mt-2 py-3">
            {saving ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-echo-text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-echo-text hover:text-echo-accent">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
