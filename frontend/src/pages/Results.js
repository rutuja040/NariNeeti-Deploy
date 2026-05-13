import { useState, useRef } from 'react'
import axios from 'axios'

// ── Pure SVG gauge ────────────────────────────────────────────────────────────
function Gauge({ value }) {
  const pct   = Math.min(Math.max(value, 0), 100)
  const color = pct >= 75 ? '#DC2626' : pct >= 50 ? '#D97706' : pct >= 25 ? '#2563EB' : '#059669'
  const label = pct >= 75 ? 'Critical' : pct >= 50 ? 'High Risk' : pct >= 25 ? 'Moderate' : 'Low Risk'
  const emoji = pct >= 75 ? '🔴' : pct >= 50 ? '🟠' : pct >= 25 ? '🟡' : '🟢'

  const R = 68, cx = 110, cy = 100
  const toRad = d => d * Math.PI / 180
  const pt    = a => ({ x: cx + R * Math.cos(toRad(a)), y: cy + R * Math.sin(toRad(a)) })
  const arcD  = (a1, a2) => {
    const s = pt(a1), e = pt(a2)
    return `M ${s.x} ${s.y} A ${R} ${R} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} 1 ${e.x} ${e.y}`
  }
  const startA = -210, endA = 30
  const fillA  = startA + (pct / 100) * (endA - startA)
  const tip    = pt(fillA)

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="220" height="130" viewBox="0 0 220 130">
        <path d={arcD(startA, endA)} fill="none" stroke="#E2EAF2" strokeWidth="14" strokeLinecap="round" />
        <path d={arcD(startA, fillA)} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
          style={{ transition: 'all 0.8s ease' }} />
        <circle cx={tip.x} cy={tip.y} r="8" fill={color} style={{ transition: 'all 0.8s ease' }} />
        <text x={cx} y={cy + 6} textAnchor="middle" fontSize="32" fontWeight="900" fill={color}
          style={{ transition: 'fill 0.4s' }}>
          {Math.round(pct)}%
        </text>
        <text x={cx} y={cy + 24} textAnchor="middle" fontSize="12" fill="#8899AA">{label}</text>
      </svg>
      <div style={{ fontSize: 28, marginTop: -4 }}>{emoji}</div>
    </div>
  )
}

// ── Pure SVG horizontal bar chart for SHAP ───────────────────────────────────
function ShapChart({ features }) {
  if (!features || features.length === 0) return null
  const top    = features.slice(0, 6)
  const maxAbs = Math.max(...top.map(f => Math.abs(f.shap)), 0.001)
  const BAR_W  = 160

  return (
    <svg width="100%" viewBox={`0 0 460 ${top.length * 44 + 20}`} style={{ display: 'block' }}>
      {top.map((f, i) => {
        const isRisk = f.direction === 'increases_risk'
        const color  = isRisk ? '#DC2626' : '#059669'
        const barW   = (Math.abs(f.shap) / maxAbs) * BAR_W
        const name   = f.feature.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        const y      = i * 44 + 10

        return (
          <g key={i}>
            <text x="155" y={y + 16} textAnchor="end" fontSize="11" fill="#445566"
              style={{ fontFamily: 'inherit' }}>
              {name.length > 22 ? name.slice(0, 22) + '…' : name}
            </text>
            <rect x="162" y={y + 4} width={BAR_W} height="20" rx="4" fill="#F0F4F8" />
            <rect x="162" y={y + 4} width={barW} height="20" rx="4" fill={color + '40'}
              stroke={color} strokeWidth="1" />
            <text x={162 + barW + 8} y={y + 18} fontSize="11" fill={color} fontWeight="700">
              {isRisk ? '▲' : '▼'} {Math.abs(f.shap).toFixed(3)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ── Slider for what-if ────────────────────────────────────────────────────────
function WifSlider({ label, value, min, max, unit = '', color, onChange }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#445566' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color, background: color + '18', padding: '2px 10px', borderRadius: 20 }}>
          {value}{unit}
        </span>
      </div>
      <div style={{ position: 'relative', height: 8, background: '#E2EAF2', borderRadius: 8 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: color, borderRadius: 8, transition: 'width 0.15s' }} />
        <input type="range" min={min} max={max} value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ position: 'absolute', inset: '-8px 0', width: '100%', height: '24px', opacity: 0, cursor: 'pointer', margin: 0 }}
        />
      </div>
    </div>
  )
}

// ── Main Results component ────────────────────────────────────────────────────
export default function Results({ result, form, onBack, onHome }) {
  const [tab,     setTab]     = useState('risk')
  const [wDelay,  setWDelay]  = useState(form.delay)
  const [wCamp,   setWCamp]   = useState(form.campaigns)
  const [wStaff,  setWStaff]  = useState(form.staff)
  const [wResult, setWResult] = useState(null)
  const [wLoad,   setWLoad]   = useState(false)
  const timer = useRef(null)

  const { predict, explain, recommend, payload } = result
  const risk      = predict?.risk_probability ?? 0
  const riskColor = risk >= 75 ? '#DC2626' : risk >= 50 ? '#D97706' : risk >= 25 ? '#2563EB' : '#059669'

  // ── What-if simulation ──────────────────────────────────────────────────────
  const simulate = async (d, c, s) => {
    setWLoad(true)
    try {
      const res = await axios.post('http://localhost:5000/api/whatif', {
        base_input: payload,
        changes: {
          Fund_Release_Delay_Days      : d,
          Awareness_Campaigns_Conducted: c,
          Staff_Assigned               : s,
        }
      })
      setWResult(res.data)
    } catch (e) { console.error(e) }
    setWLoad(false)
  }

  const debounce = (d, c, s) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => simulate(d, c, s), 700)
  }

  const changeWif = (field, val) => {
    const d = field === 'delay' ? val : wDelay
    const c = field === 'camp'  ? val : wCamp
    const s = field === 'staff' ? val : wStaff
    if (field === 'delay') setWDelay(val)
    if (field === 'camp')  setWCamp(val)
    if (field === 'staff') setWStaff(val)
    debounce(d, c, s)
  }

  // ── Tabs ────────────────────────────────────────────────────────────────────
  const tabs = [
    { id: 'risk',     label: '⚠️ Risk'       },
    { id: 'why',      label: '🔍 Why?'       },
    { id: 'recs',     label: '✅ Actions'    },
    { id: 'wif',      label: '🔄 What-if'   },
    { id: 'insights', label: '💡 Insights'  },
  ]

  // ── Insights helpers ────────────────────────────────────────────────────────
  const metrics = [
    {
      icon: '💰', title: 'Budget Utilization', value: `${form.utilization}%`,
      status: form.utilization >= 70 ? 'good' : form.utilization >= 40 ? 'warn' : 'bad',
      insight: form.utilization >= 70
        ? 'Funds are being spent effectively — strong utilization rate.'
        : form.utilization >= 40
        ? 'Moderate utilization. Push for faster fund deployment.'
        : 'Low utilization. Funds are not reaching beneficiaries.',
    },
    {
      icon: '⏱️', title: 'Fund Release Speed', value: `${form.delay} days`,
      status: form.delay <= 15 ? 'good' : form.delay <= 40 ? 'warn' : 'bad',
      insight: form.delay <= 15
        ? 'Funds released quickly — minimal administrative delay.'
        : form.delay <= 40
        ? 'Moderate delay in fund release. Can be improved.'
        : 'High delay detected. This is a top risk factor.',
    },
    {
      icon: '👥', title: 'Staff Strength', value: `${form.staff} staff`,
      status: form.staff >= 20 ? 'good' : form.staff >= 10 ? 'warn' : 'bad',
      insight: form.staff >= 20
        ? 'Adequate staff for effective implementation.'
        : form.staff >= 10
        ? 'Staff count is borderline. Adding more will improve outcomes.'
        : 'Understaffed. High chance of processing delays.',
    },
    {
      icon: '📣', title: 'Outreach & Awareness', value: `${form.campaigns} campaigns`,
      status: form.campaigns >= 10 ? 'good' : form.campaigns >= 5 ? 'warn' : 'bad',
      insight: form.campaigns >= 10
        ? 'Strong outreach effort. Beneficiaries are well informed.'
        : form.campaigns >= 5
        ? 'Average outreach. More campaigns will increase adoption.'
        : 'Very low awareness. Beneficiaries may not know about this scheme.',
    },
  ]

  const strengths = [
    form.utilization >= 70 && '✓ High fund utilization rate',
    form.delay <= 15       && '✓ Fast fund release process',
    form.staff >= 20       && '✓ Well-staffed implementation team',
    form.campaigns >= 10   && '✓ Strong awareness campaigns',
    form.budget >= 20      && '✓ Significant budget allocation',
    risk < 30              && '✓ Overall low risk profile',
  ].filter(Boolean)

  const weaknesses = [
    form.utilization < 40  && '✗ Low fund utilization rate',
    form.delay > 40        && '✗ High fund release delay',
    form.staff < 10        && '✗ Understaffed scheme',
    form.campaigns < 5     && '✗ Insufficient outreach campaigns',
    form.budget < 5        && '✗ Low budget allocation',
    risk >= 50             && '✗ High overall risk score',
  ].filter(Boolean)

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '36px 24px' }}>

      {/* ── Page header ──────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0F2444', marginBottom: 4 }}>
          Analysis Results
        </h1>
        <p style={{ fontSize: 13, color: '#6B7A8D' }}>
          <strong>{form.scheme}</strong> · {form.state} · Budget ₹{form.budget}Cr
        </p>
      </div>

      {/* ── Summary strip ────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Risk Score',  val: `${risk}%`,                          color: riskColor   },
          { label: 'Risk Level',  val: predict?.risk_category ?? '—',       color: riskColor   },
          { label: 'RF Baseline', val: `${predict?.rf_probability ?? 0}%`,  color: '#7C3AED'   },
        ].map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center', padding: '14px 8px' }}>
            <div style={{ fontSize: 11, color: '#8899AA', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* ── Tab bar ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', background: '#E8EDF3', borderRadius: 12, padding: 4, marginBottom: 20, gap: 4 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '9px 2px', border: 'none', borderRadius: 9, cursor: 'pointer',
            background: tab === t.id ? '#fff' : 'none',
            color: tab === t.id ? '#0F2444' : '#6B7A8D',
            fontWeight: tab === t.id ? 700 : 500,
            fontSize: 11, transition: 'all 0.2s',
            boxShadow: tab === t.id ? '0 1px 6px rgba(0,0,0,0.10)' : 'none',
          }}>{t.label}</button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          TAB: RISK SCORE
      ════════════════════════════════════════════════════════════════════════ */}
      {tab === 'risk' && (
        <div className="card">
          <Gauge value={risk} />
          <div style={{
            marginTop: 16, padding: '14px 16px',
            background: riskColor + '0F', borderRadius: 10,
            borderLeft: `4px solid ${riskColor}`,
          }}>
            <div style={{ fontSize: 13, color: riskColor, fontWeight: 700, marginBottom: 4 }}>
              {risk >= 75 ? '🚨 Immediate action required'
                : risk >= 50 ? '⚠️ Scheme needs attention'
                : risk >= 25 ? 'ℹ️ Monitor closely'
                : '✅ Scheme is performing well'}
            </div>
            <div style={{ fontSize: 13, color: '#445566', lineHeight: 1.5 }}>
              {risk >= 50
                ? `This scheme has a ${risk}% probability of underperformance. Check the Actions tab for recommendations.`
                : `This scheme is on track with ${(100 - risk).toFixed(2)}% confidence. Keep monitoring key indicators.`}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB: WHY?
      ════════════════════════════════════════════════════════════════════════ */}
      {tab === 'why' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F2444', marginBottom: 4 }}>
            Feature Impact (SHAP Analysis)
          </h3>
          <p style={{ fontSize: 12, color: '#8899AA', marginBottom: 20 }}>
            Red = increases risk · Green = reduces risk · Number = strength of impact
          </p>
          {explain?.top_features?.length > 0
            ? <ShapChart features={explain.top_features} />
            : <p style={{ color: '#8899AA', fontSize: 13 }}>No explanation data available.</p>
          }
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB: ACTIONS / RECOMMENDATIONS
      ════════════════════════════════════════════════════════════════════════ */}
      {tab === 'recs' && (
        <div>
          {recommend?.recommendations?.length > 0
            ? recommend.recommendations.map((r, i) => (
                <div key={i} className="card" style={{ marginBottom: 12, borderLeft: '4px solid #1A5FB4' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontSize: 18 }}>{['🎯', '📋', '⚡'][i] || '✅'}</span>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#0F2444' }}>{r.action}</span>
                      </div>
                      <p style={{ fontSize: 12, color: '#8899AA', margin: 0 }}>
                        SHAP impact: <strong style={{ color: '#1A5FB4' }}>{r.shap_impact?.toFixed(3)}</strong>
                      </p>
                    </div>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, flexShrink: 0,
                      background: r.priority === 'High' ? '#FEF2F2' : '#FFFBEB',
                      color: r.priority === 'High' ? '#DC2626' : '#D97706',
                    }}>{r.priority}</span>
                  </div>
                </div>
              ))
            : (
              <div className="card">
                <p style={{ color: '#8899AA', fontSize: 13 }}>No recommendations available.</p>
              </div>
            )
          }
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB: WHAT-IF
      ════════════════════════════════════════════════════════════════════════ */}
      {tab === 'wif' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0F2444', marginBottom: 4 }}>
            What-if Simulator
          </h3>
          <p style={{ fontSize: 12, color: '#8899AA', marginBottom: 24 }}>
            Adjust sliders to see how changes affect risk in real time.
          </p>

          <WifSlider label="Fund Release Delay" value={wDelay} min={0} max={90} unit=" days"
            color="#DC2626" onChange={v => changeWif('delay', v)} />
          <WifSlider label="Awareness Campaigns" value={wCamp} min={0} max={30}
            color="#059669" onChange={v => changeWif('camp', v)} />
          <WifSlider label="Staff Assigned" value={wStaff} min={1} max={80}
            color="#1A5FB4" onChange={v => changeWif('staff', v)} />

          {wLoad && (
            <p style={{ textAlign: 'center', color: '#8899AA', fontSize: 13, margin: '16px 0' }}>
              Calculating…
            </p>
          )}

          {wResult && !wLoad && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'center', marginTop: 20 }}>
              <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#8899AA', marginBottom: 4 }}>Current Risk</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#D97706' }}>{wResult.risk_before}%</div>
              </div>
              <div style={{ fontSize: 20, color: '#C0CDD8', textAlign: 'center' }}>→</div>
              <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#8899AA', marginBottom: 4 }}>After Change</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: wResult.improvement ? '#059669' : '#DC2626' }}>
                  {wResult.risk_after}%
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: wResult.improvement ? '#059669' : '#DC2626' }}>
                  {wResult.improvement ? '▼' : '▲'} {Math.abs(wResult.risk_delta).toFixed(1)}%
                </div>
              </div>
            </div>
          )}

          {!wResult && !wLoad && (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#8899AA', fontSize: 13 }}>
              Move a slider to see the simulated risk change
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════════
          TAB: INSIGHTS
      ════════════════════════════════════════════════════════════════════════ */}
      {tab === 'insights' && (
        <div>

          {/* scheme summary banner */}
          <div className="card" style={{ marginBottom: 16, background: '#0F2444', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: '#94B4D4', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
                  Scheme under analysis
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
                  {form.scheme}
                </div>
                <div style={{ fontSize: 13, color: '#94B4D4' }}>
                  {form.state} · ₹{form.budget} Crore budget
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: '#94B4D4', marginBottom: 4 }}>Overall verdict</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: risk < 25 ? '#34D399' : risk < 50 ? '#FCD34D' : '#F87171' }}>
                  {risk < 25 ? '✅ Healthy' : risk < 50 ? '⚠️ Monitor' : '🚨 At Risk'}
                </div>
              </div>
            </div>
          </div>

          {/* 4 metric cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            {metrics.map((m, i) => {
              const statusColor = m.status === 'good' ? '#059669' : m.status === 'warn' ? '#D97706' : '#DC2626'
              const statusBg    = m.status === 'good' ? '#F0FDF4' : m.status === 'warn' ? '#FFFBEB' : '#FEF2F2'
              const statusLabel = m.status === 'good' ? 'Good'    : m.status === 'warn' ? 'Fair'    : 'Poor'
              return (
                <div key={i} className="card" style={{ background: statusBg, border: `1.5px solid ${statusColor}22`, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 22 }}>{m.icon}</span>
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: statusColor,
                      background: '#fff', padding: '2px 8px', borderRadius: 20,
                    }}>
                      {statusLabel}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#6B7A8D', marginBottom: 2 }}>{m.title}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: statusColor, marginBottom: 8 }}>{m.value}</div>
                  <p style={{ fontSize: 12, color: '#445566', margin: 0, lineHeight: 1.5 }}>{m.insight}</p>
                </div>
              )
            })}
          </div>

          {/* strengths + weaknesses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>

            {/* strengths */}
            <div className="card" style={{ borderTop: '3px solid #059669', padding: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 800, color: '#059669', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                💪 Strengths
              </h4>
              {strengths.length > 0
                ? strengths.map((s, i) => (
                    <div key={i} style={{
                      fontSize: 12, color: '#065F46', padding: '6px 0',
                      borderBottom: i < strengths.length - 1 ? '1px solid #D1FAE5' : 'none',
                      lineHeight: 1.4,
                    }}>{s}</div>
                  ))
                : <p style={{ fontSize: 12, color: '#8899AA', margin: 0 }}>
                    No major strengths identified. Improve key indicators.
                  </p>
              }
            </div>

            {/* weaknesses */}
            <div className="card" style={{ borderTop: '3px solid #DC2626', padding: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 800, color: '#DC2626', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                ⚠️ Weaknesses
              </h4>
              {weaknesses.length > 0
                ? weaknesses.map((w, i) => (
                    <div key={i} style={{
                      fontSize: 12, color: '#7F1D1D', padding: '6px 0',
                      borderBottom: i < weaknesses.length - 1 ? '1px solid #FEE2E2' : 'none',
                      lineHeight: 1.4,
                    }}>{w}</div>
                  ))
                : <p style={{ fontSize: 12, color: '#8899AA', margin: 0 }}>
                    No major weaknesses identified. Keep it up!
                  </p>
              }
            </div>
          </div>

          {/* score breakdown bar */}
          <div className="card" style={{ marginBottom: 16 }}>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0F2444', marginBottom: 16 }}>
              📊 Score Breakdown
            </h4>
            {[
              { label: 'Budget Utilization', score: form.utilization, max: 100, color: '#059669', unit: '%' },
              { label: 'Fund Release Delay', score: Math.max(0, 90 - form.delay), max: 90, color: '#1A5FB4', unit: ' pts' },
              { label: 'Staff Coverage',     score: Math.min(form.staff, 80), max: 80, color: '#7C3AED', unit: '' },
              { label: 'Outreach Score',     score: Math.min(form.campaigns * 3, 90), max: 90, color: '#D97706', unit: '' },
            ].map((b, i) => {
              const pct = (b.score / b.max) * 100
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: '#445566', fontWeight: 600 }}>{b.label}</span>
                    <span style={{ fontSize: 12, color: b.color, fontWeight: 700 }}>{Math.round(pct)}%</span>
                  </div>
                  <div style={{ height: 8, background: '#E2EAF2', borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${pct}%`, background: b.color,
                      borderRadius: 8, transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>

          {/* plain english summary */}
          <div className="card" style={{ background: '#F0F4F8', border: '1.5px solid #D0DCE8' }}>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#0F2444', marginBottom: 10 }}>
              📝 Plain English Summary
            </h4>
            <p style={{ fontSize: 13, color: '#445566', lineHeight: 1.8, margin: 0 }}>
              The <strong>{form.scheme}</strong> scheme in <strong>{form.state}</strong> has been
              analysed with a risk score of{' '}
              <strong style={{ color: riskColor }}>{risk}%</strong>.{' '}
              {risk < 25
                ? `The scheme is in excellent health. Budget utilization at ${form.utilization}% with ${form.staff} staff handling ${form.campaigns} awareness campaigns indicates strong ground-level execution. No immediate action required.`
                : risk < 50
                ? `The scheme is performing moderately. Key areas to watch: fund release delay of ${form.delay} days and utilization at ${form.utilization}%. Incremental improvements in these areas will significantly reduce risk.`
                : `The scheme faces significant challenges. The ${form.delay}-day fund release delay and ${form.utilization}% utilization rate are primary contributors to the high risk score. Immediate administrative intervention is recommended.`
              }
            </p>
          </div>

        </div>
      )}

      {/* ── Bottom navigation ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <button className="btn-outline" onClick={onBack}>← New Analysis</button>
        <button className="btn-outline" onClick={onHome}>🏠 Home</button>
      </div>

    </div>
  )
}