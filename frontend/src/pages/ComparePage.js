import { useState, useEffect } from 'react'
import { getPredictLog }       from '../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'

export default function ComparePage() {
  const [logs, setLogs] = useState([])

  useEffect(() => {
    getPredictLog()
      .then(res => setLogs(res.data.logs || []))
      .catch(console.error)
  }, [])

  const chartData = logs.slice(0, 20).map(l => ({
    name : `${l.scheme_name?.slice(0, 12)}..`,
    risk : l.risk_probability,
    label: l.risk_label,
  }))

  return (
    <div style={styles.wrap}>
      <h2 style={styles.h2}>Prediction Log</h2>
      <p style={styles.sub}>All past predictions made through the system</p>

      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Risk scores across predictions</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
            <Tooltip formatter={v => `${v}%`} />
            <Bar dataKey="risk" radius={[4, 4, 0, 0]}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d.risk >= 50 ? '#E24B4A' : '#1D9E75'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            {['Scheme', 'State', 'District', 'Year', 'Quarter', 'Risk %', 'Level', 'Date'].map(h => (
              <th key={h} style={styles.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {logs.map((l, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#F5F8FC' }}>
              <td style={styles.td}>{l.scheme_name}</td>
              <td style={styles.td}>{l.state}</td>
              <td style={styles.td}>{l.district}</td>
              <td style={styles.td}>{l.year}</td>
              <td style={styles.td}>{l.quarter}</td>
              <td style={styles.td}>{l.risk_probability}%</td>
              <td style={styles.td}>
                <span style={{
                  ...styles.badge,
                  background: l.risk_label === 'HIGH' ? '#FAECE7' : '#E1F5EE',
                  color     : l.risk_label === 'HIGH' ? '#712B13' : '#085041',
                }}>
                  {l.risk_label}
                </span>
              </td>
              <td style={styles.td}>{new Date(l.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  wrap      : { maxWidth: 1000, margin: '0 auto', padding: 32 },
  h2        : { fontWeight: 800, fontSize: 26, color: '#1A3C6E', margin: '0 0 6px' },
  sub       : { color: '#666', fontSize: 14, margin: '0 0 24px' },
  chart     : { background: '#F5F8FC', borderRadius: 12, padding: 20, marginBottom: 28 },
  chartTitle: { fontWeight: 700, fontSize: 15, color: '#1A3C6E', margin: '0 0 12px' },
  table     : { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th        : { background: '#1A3C6E', color: '#fff', padding: '10px 12px', textAlign: 'left', fontWeight: 600 },
  td        : { padding: '9px 12px', color: '#333' },
  badge     : { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 },
}