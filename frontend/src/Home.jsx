import { Link } from 'react-router-dom'

function Header() {
  return (
   <div className="bg-echo-bg min-h-screen relative overflow-hidden">
  <div className="absolute inset-0 opacity-40" style={{
    background: 'radial-gradient(circle at 30% 20%, #8FBFA0 0%, transparent 40%), radial-gradient(circle at 70% 60%, #332C22 0%, transparent 50%)'
  }}></div>
  <div className="relative z-10">
      <nav className="flex justify-between items-center px-8 py-6">
        <div className="font-display font-bold text-echo-text text-lg tracking-wide">
          ECHOLY
        </div>
        <div className="flex gap-8 text-xs tracking-widest text-echo-text-muted font-medium">
          <span>PRODUCT</span>
          <span>PRICING</span>
          <span>DOCS</span>
        </div>
        <div className="flex items-center gap-6">
  <Link to="/login" className="text-echo-text-muted text-xs font-medium tracking-wide">
    LOG IN
  </Link>
  <Link to="/login" className="bg-echo-text text-echo-bg text-xs font-semibold tracking-wide px-5 py-2.5 rounded-full">
    GET STARTED
  </Link>
</div>
      </nav>

      <div className="text-center mt-24 px-6">
        <p className="text-echo-text-muted text-sm mb-4 tracking-wide">AI Visibility</p>
<h1 className="font-display font-bold text-echo-text text-5xl md:text-6xl leading-tight tracking-tight mb-10">
  Understand how your brand<br />shows up in AI answers
</h1>
<Link to="/login" className="bg-echo-text text-echo-bg text-sm font-semibold px-6 py-3 rounded-full">
  GET STARTED
</Link>
      </div>
    </div>
    </div>
  )
}

export default Header