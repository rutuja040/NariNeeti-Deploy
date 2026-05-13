import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'

export default function ShapChart({ features }) {
  if (!features || features.length === 0) return null

  const data = features.map(f => ({
    name : f.feature.replace(/_/g, ' '),
    value: parseFloat(f.shap.toFixed(4)),
    dir  : f.direction
  }))

  return (
    <div style={styles.wrap}>
      <h3 style={styles.title}>Feature Impact (SHAP)</h3>
      <p style={styles.sub}>Positive = increases risk · Negative = reduces risk</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 30 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="name" width={180} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v) => v.toFixed(4)} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={d.value > 0 ? '#E24B4A' : '#1D9E75'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

const styles = {
  wrap : { background: '#F5F8FC', borderRadius: 12, padding: 20, marginTop: 20 },
  title: { fontWeight: 700, fontSize: 16, color: '#1A3C6E', margin: '0 0 4px' },
  sub  : { fontSize: 12, color: '#888', margin: '0 0 16px' },
}