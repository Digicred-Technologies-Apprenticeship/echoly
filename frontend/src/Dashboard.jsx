import { useState, useEffect } from 'react'
import { Navigate, Link } from 'react-router-dom'

function Dashboard() {
  const token = localStorage.getItem('token')

  const [companies, setCompanies] = useState([])
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')

  useEffect(() => {
    if (!token) return
    async function loadCompanies() {
      const response = await fetch('http://localhost:3000/api/companies', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setCompanies(data)
    }
    loadCompanies()
  }, [])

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
      alert(data.error || 'Could not add company')
      return
    }

    setCompanies([...companies, data])
    setName('')
    setIndustry('')
  }

  if (!token) {
    return <Navigate to="/login" />
  }

  return (
    <div className="bg-echo-bg min-h-screen px-10 py-10">
      <h1 className="font-display font-bold text-echo-text text-3xl mb-6">
        Dashboard
      </h1>

      <form onSubmit={handleAdd} className="flex gap-3 mb-8">
        <input
          placeholder="Company name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-echo-panel border border-echo-border text-echo-text rounded-lg px-4 py-2 text-sm"
        />
        <input
          placeholder="Industry"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="bg-echo-panel border border-echo-border text-echo-text rounded-lg px-4 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-echo-text text-echo-bg font-semibold text-sm px-5 py-2 rounded-full"
        >
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map((c) => (
          <Link
            key={c._id}
            to={`/company/${c._id}`}
            className="bg-echo-panel border border-echo-border rounded-xl p-5 block"
          >
            <p className="text-echo-text font-semibold">{c.name}</p>
            <p className="text-echo-text-muted text-sm mt-1">{c.industry}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default Dashboard