export default function RiskMeter({ probability }) {
  const pct   = Math.min(Math.max(probability, 0), 100)
  const color = pct >= 75 ? '#E24B4A'
              : pct >= 50 ? '#EF9F27'
              : pct >= 25 ? '#639922'
              :             '#1D9E75'

  const label = pct >= 75 ? 'Critical'
              : pct >= 50 ? 'High'
              : pct >= 25 ? 'Medium'
              :             'Low'

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <span style={styles.title}>Risk Score</span>
        <span style={{ ...styles.badge, background: color }}>{label}</span>
      </div>

      {/* bar */}
      <div style={styles.barBg}>
        <div style={{ ...styles.barFill, width: `${pct}%`, background: color }} />
      </div>

      <div style={styles.pct}>{pct.toFixed(1)}%</div>

      <p style={styles.hint}>
        {pct >= 50
          ? 'This scheme has a high probability of underperformance. Review recommendations.'
          : 'This scheme is on track. Monitor key indicators regularly.'}
      </p>
    </div>
  )
}

const styles = {
  wrap  : { background: '#F5F8FC', borderRadius: 12, padding: 20, marginTop: 20 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title : { fontWeight: 700, fontSize: 16, color: '#1A3C6E' },
  badge : { color: '#fff', fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20 },
  barBg : { background: '#E0E0E0', borderRadius: 8, height: 14, overflow: 'hidden' },
  barFill:{ height: '100%', borderRadius: 8, transition: 'width 0.6s ease' },
  pct   : { fontSize: 32, fontWeight: 800, color: '#1A3C6E', textAlign: 'center', margin: '12px 0 4px' },
  hint  : { fontSize: 13, color: '#666', textAlign: 'center', margin: 0 },
}