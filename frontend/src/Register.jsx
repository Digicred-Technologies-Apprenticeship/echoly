import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()

    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })

    const data = await response.json()
    console.log(data)
  }

  return (
    <div className="bg-echo-bg min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-40" style={{
        background: 'radial-gradient(circle at 30% 20%, #8FBFA0 0%, transparent 40%), radial-gradient(circle at 70% 80%, #332C22 0%, transparent 50%)'
      }}></div>

      <Link to="/" className="absolute top-8 left-8 text-echo-text-muted text-sm z-10">
        ← Back
      </Link>

      <div className="relative z-10 w-full max-w-sm">
        <h1 className="font-display font-bold text-echo-text text-3xl text-center mb-8">
          Create your account
        </h1>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-echo-panel border border-echo-border text-echo-text placeholder-echo-text-muted rounded-lg px-4 py-3 text-sm"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-echo-panel border border-echo-border text-echo-text placeholder-echo-text-muted rounded-lg px-4 py-3 text-sm"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-echo-panel border border-echo-border text-echo-text placeholder-echo-text-muted rounded-lg px-4 py-3 text-sm w-full"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-echo-text-muted text-xs"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <button
            type="submit"
            className="bg-echo-text text-echo-bg font-semibold text-sm py-3 rounded-full mt-2"
          >
            Create account
          </button>
        </form>
        <p className="text-echo-text-muted text-sm text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-echo-text font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register