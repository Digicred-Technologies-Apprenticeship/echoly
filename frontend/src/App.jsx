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
import Layout from './Layout'
import Footer from './Footer'

function App() {
  return (
    <div>
      <Routes>
        {/* The public landing page has its own look, so no Layout here. */}
        <Route path="/" element={
          <>
            <Home />
            <Benefits />
            <HowItWorks />
            <Footer />
          </>
        } />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Every signed-in page sits inside Layout, so the top bar is always there. */}
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/company/:id" element={<Layout><CompanyProfile /></Layout>} />
        <Route path="/company/:id/competitors" element={<Layout><Competitors /></Layout>} />
        <Route path="/company/:id/prompts" element={<Layout><Prompts /></Layout>} />
        <Route path="/company/:id/results" element={<Layout><Results /></Layout>} />
      </Routes>
    </div>
  )
}

export default App