export default function RecommendationCard({ recommendations }) {
  if (!recommendations || recommendations.length === 0) return null

  return (
    <div style={styles.wrap}>
      <h3 style={styles.title}>Recommendations</h3>
      {recommendations.map((r, i) => (
        <div key={i} style={styles.card}>
          <div style={styles.row}>
            <span style={{
              ...styles.pill,
              background: r.priority === 'High' ? '#FAECE7' : '#E1F5EE',
              color     : r.priority === 'High' ? '#712B13' : '#085041',
            }}>
              {r.priority} priority
            </span>
            <span style={styles.feature}>{r.feature.replace(/_/g, ' ')}</span>
          </div>
          <p style={styles.action}>{r.action}</p>
          <p style={styles.impact}>SHAP impact: {r.shap_impact}</p>
        </div>
      ))}
    </div>
  )
}

const styles = {
  wrap  : { marginTop: 20 },
  title : { fontWeight: 700, fontSize: 16, color: '#1A3C6E', marginBottom: 12 },
  card  : { background: '#F5F8FC', borderRadius: 10, padding: 14, marginBottom: 10, borderLeft: '4px solid #2E6DA4' },
  row   : { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 },
  pill  : { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20 },
  feature:{ fontSize: 13, fontWeight: 600, color: '#1A3C6E' },
  action : { fontSize: 13, color: '#333', margin: '0 0 4px' },
  impact : { fontSize: 11, color: '#888', margin: 0 },
}