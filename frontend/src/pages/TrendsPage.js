import { useState, useEffect } from 'react'
import { getHistory } from '../services/api'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function TrendsPage() {
  const [data,  setData]  = useState([])
  const [state, setState] = useState('Maharashtra')
  const [year,  setYear]  = useState('')

  const load = async () => {
    try {
      const res = await getHistory({ state, year_from: year || 2016 })
      setData(res.data.records || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => { load() }, [])

  const chartData = data.slice(0, 50).map(r => ({
    name      : `${r.Year} ${r.Quarter}`,
    Employment: r.Employment_Generated,
    SHGs      : r.Women_Self_Help_Groups_Formed,
    Loans     : r.Loan_Amount_Disbursed_Crore,
  }))

  return (
    <div style={styles.wrap}>
      <h2 style={styles.h2}>Historical Trends</h2>

      <div style={styles.filters}>
        <input style={styles.input} placeholder="State e.g. Maharashtra"
          value={state} onChange={e => setState(e.target.value)} />
        <input style={styles.input} placeholder="Year from e.g. 2020" type="number"
          value={year} onChange={e => setYear(e.target.value)} />
        <button style={styles.btn} onClick={load}>Load</button>
      </div>

      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Employment Generated</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="Employment" stroke="#1A3C6E" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>SHGs Formed</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="SHGs" stroke="#1D9E75" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Loan Disbursed (Crore)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="Loans" stroke="#E24B4A" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p style={styles.count}>Showing {data.length} records</p>
    </div>
  )
}

const styles = {
  wrap      : { maxWidth: 900, margin: '0 auto', padding: 32 },
  h2        : { fontWeight: 800, fontSize: 26, color: '#1A3C6E', margin: '0 0 20px' },
  filters   : { display: 'flex', gap: 12, marginBottom: 28, alignItems: 'center' },
  input     : { padding: '8px 12px', borderRadius: 6, border: '1px solid #D6E4F0', fontSize: 13 },
  btn       : { background: '#1A3C6E', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  chart     : { background: '#F5F8FC', borderRadius: 12, padding: 20, marginBottom: 20 },
  chartTitle: { fontWeight: 700, fontSize: 15, color: '#1A3C6E', margin: '0 0 12px' },
  count     : { fontSize: 12, color: '#888', textAlign: 'right' },
}