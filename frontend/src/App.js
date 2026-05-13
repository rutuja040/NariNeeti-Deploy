import { useState } from 'react'
import Home    from './pages/Home'
import Predict from './pages/Predict'
import Results from './pages/Results'
import './App.css'

export default function App() {
  const [page,   setPage]   = useState('home')   // home | predict | results
  const [result, setResult] = useState(null)
  const [form,   setForm]   = useState(null)

  const goPredict = ()         => setPage('predict')
  const goHome    = ()         => setPage('home')
  const goResults = (res, frm) => { setResult(res); setForm(frm); setPage('results') }

  return (
    <div className="app">
      <nav className="nav">
        <span className="nav-brand" onClick={goHome}>NariNeeti</span>
        <div className="nav-links">
          <button className={page==='home'    ? 'nav-btn active' : 'nav-btn'} onClick={goHome}>Home</button>
          <button className={page==='predict' ? 'nav-btn active' : 'nav-btn'} onClick={goPredict}>Analyse</button>
          {result &&
            <button className={page==='results' ? 'nav-btn active' : 'nav-btn'} onClick={()=>setPage('results')}>Results</button>
          }
        </div>
      </nav>

      <main className="main">
        {page === 'home'    && <Home    onStart={goPredict} />}
        {page === 'predict' && <Predict onResults={goResults} onHome={goHome} />}
        {page === 'results' && <Results result={result} form={form} onBack={goPredict} onHome={goHome} />}
      </main>
    </div>
  )
}