import { Routes, Route, Link } from 'react-router-dom'
import Scanner from './pages/Scanner.jsx'
import FotoKePdf from './pages/FotoKePdf.jsx'
import Docs from './pages/Docs.jsx'
import DocsApi from './pages/DocsApi.jsx'
import Privasi from './pages/Privasi.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" style={{ textDecoration: 'none', color: 'inherit' }}>AiKei Scan</Link>
        <nav className="topbar-actions" aria-label="Navigasi utama">
          <Link to="/docs" className="btn btn-secondary" style={{ minHeight: 40 }}>Docs</Link>
          <Link to="/privasi" className="btn btn-secondary" style={{ minHeight: 40 }}>Privasi</Link>
        </nav>
      </header>
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Scanner />} />
          <Route path="/foto-ke-pdf" element={<FotoKePdf />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/api" element={<DocsApi />} />
          <Route path="/privasi" element={<Privasi />} />
        </Routes>
      </main>
    </div>
  )
}
