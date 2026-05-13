export default function Home({ onStart }) {
  const features = [
    { icon: '⚠️', title: 'Risk Prediction',    desc: 'Instantly know if a scheme is at risk of failure' },
    { icon: '💡', title: 'Root Cause Analysis', desc: 'Understand exactly why the risk score is high' },
    { icon: '✅', title: 'Recommendations',     desc: 'Get clear actions to improve scheme performance' },
    { icon: '🔄', title: 'What-if Simulation',  desc: 'See how changes affect risk before implementing' },
  ]

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>
      {/* hero */}
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        <div style={{
          display: 'inline-block', background: '#EBF3FF', color: '#1A5FB4',
          fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 20,
          letterSpacing: 1, marginBottom: 20, textTransform: 'uppercase',
        }}>
          Decision Support System
        </div>
        <h1 style={{ fontSize: 42, fontWeight: 900, color: '#0F2444', lineHeight: 1.15, marginBottom: 16, letterSpacing: -1 }}>
          NariNeeti
        </h1>
        <p style={{ fontSize: 17, color: '#5A6E80', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 32px' }}>
          AI-powered risk analysis for women empowerment schemes.
          Built for government officials — no technical knowledge required.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={onStart} style={{ fontSize: 16, padding: '14px 36px' }}>
            Start Analysis →
          </button>
        </div>
      </div>

      {/* feature cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {features.map((f, i) => (
          <div key={i} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F2444', marginBottom: 8 }}>{f.title}</h3>
            <p style={{ fontSize: 13, color: '#6B7A8D', lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* how it works */}
      <div className="card" style={{ marginTop: 28, background: '#0F2444', color: '#fff' }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, color: '#fff' }}>How it works</h2>
        <div style={{ display: 'flex', gap: 0, flexWrap: 'wrap' }}>
          {[
            ['1', 'Select scheme & state'],
            ['2', 'Adjust 5 key sliders'],
            ['3', 'Click Analyse'],
            ['4', 'Get instant insights'],
          ].map(([n, t], i) => (
            <div key={i} style={{ flex: 1, minWidth: 140, display: 'flex', alignItems: 'flex-start', gap: 12, padding: '0 16px 0 0' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1A5FB4', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, flexShrink: 0 }}>{n}</div>
              <span style={{ fontSize: 13, color: '#94B4D4', lineHeight: 1.5, paddingTop: 4 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}