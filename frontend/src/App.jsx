import { Routes, Route } from 'react-router-dom'
import Home from './Home'
import Benefits from './Benefits'
import HowItWorks from './HowItWorks'
import Login from './Login'
import Register from './Register'
import Dashboard from './Dashboard'
import CompanyProfile from './CompanyProfile'
import Competitors from './Competitors'
import Prompts from './Prompts'
import Results from './Results'

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={
          <>
            <Home />
            <Benefits />
            <HowItWorks />
          </>
        } />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/company/:id" element={<CompanyProfile />} />
        <Route path="/company/:id/competitors" element={<Competitors />} />
        <Route path="/company/:id/prompts" element={<Prompts />} />
        <Route path="/company/:id/results" element={<Results />} />
      </Routes>
    </div>
  )
}

export default App