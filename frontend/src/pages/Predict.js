import { useState } from 'react'
import axios from 'axios'

const SCHEMES = [
  'PM Mahila Shakti Kendra', 'Beti Bachao Beti Padhao',
  'Pradhan Mantri Ujjwala Yojana', 'Sukanya Samriddhi Yojana',
  'Working Women Hostel', 'Support to Training and Employment Programme',
  'Rashtriya Mahila Kosh', 'Swadhar Greh',
]

const STATES = [
  'Andhra Pradesh','Assam','Bihar','Chhattisgarh','Gujarat','Haryana',
  'Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra',
  'Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana',
  'Uttar Pradesh','Uttarakhand','West Bengal',
]

// build full payload with defaults + user values
function buildPayload(form) {
  return {
    Scheme_Name                   : form.scheme,
    State                         : form.state,
    District                      : 'General',
    Year                          : 2023,
    Quarter                       : 'Q2',
    Total_Budget_Crore            : form.budget,
    Funds_Allocated_Crore         : form.budget * 0.85,
    Funds_Utilized_Crore          : form.budget * (form.utilization / 100),
    Fund_Release_Delay_Days       : form.delay,
    Staff_Assigned                : form.staff,
    Awareness_Campaigns_Conducted : form.campaigns,
    Pending_Applications          : Math.round(500 * (1 - form.utilization / 100)),
    Total_Applications            : 1000,
    Approved_Applications         : Math.round(1000 * (form.utilization / 100) * 0.8),
    Rejected_Applications         : 80,
    Processing_Time_Days          : Math.round(form.delay / 3),
    Digital_Application_Percentage: 50,
    Skill_Training_Completed      : Math.round(form.staff * 20),
    Female_Literacy_Rate_State    : 72,
    Female_Unemployment_Rate      : 9,
    Poverty_Rate_State            : 18,
    Urbanization_Rate             : 40,
    Crime_Against_Women_Rate      : 35,
    Monitoring_Visits_Count       : form.campaigns,
    Employment_Generated          : Math.round(form.staff * 80),
    Women_Self_Help_Groups_Formed : Math.round(form.campaigns * 6),
    Loan_Amount_Disbursed_Crore   : form.budget * 0.3,
  }
}

function Slider({ label, hint, value, min, max, step = 1, unit = '', color = '#1A5FB4', onChange }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="slider-wrap">
      <div className="slider-top">
        <div>
          <div className="field-label">{label}</div>
          <div style={{ fontSize: 12, color: '#8899AA', marginTop: -4 }}>{hint}</div>
        </div>
        <span className="slider-val" style={{ background: color + '18', color }}>
          {value}{unit}
        </span>
      </div>
      <div className="slider-track">
        <div className="slider-fill" style={{ width: `${pct}%`, background: color }} />
        <input type="range" className="slider-input"
          min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
        />
      </div>
      <div className="slider-ends"><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>
  )
}

export default function Predict({ onResults, onHome }) {
  const [form, setForm] = useState({
    scheme   : SCHEMES[0],
    state    : 'Maharashtra',
    budget   : 12,
    delay    : 20,
    staff    : 15,
    campaigns: 6,
    utilization: 65,
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const analyse = async () => {
    setLoading(true)
    setError('')
    const payload = buildPayload(form)
    try {
      const [pRes, eRes, rRes] = await Promise.all([
  axios.post('http://localhost:5000/api/predict',   payload),
  axios.post('http://localhost:5000/api/explain',   payload),
  axios.post('http://localhost:5000/api/recommend', payload),
])
      onResults({
        predict  : pRes.data,
        explain  : eRes.data,
        recommend: rRes.data,
        payload,
      }, form)
    } catch (e) {
      setError('Could not connect. Make sure Flask (port 5001) and Express (port 5000) are both running.')
      console.error(e)
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '36px 24px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0F2444', marginBottom: 4 }}>Scheme Analysis</h1>
        <p style={{ fontSize: 14, color: '#6B7A8D' }}>
          Fill in 7 inputs below. Everything else is handled automatically.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F2444', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #EEF2F7' }}>
          Which scheme?
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 8 }}>
          <div>
            <div className="field-label">Scheme Name</div>
            <select className="field-select" value={form.scheme} onChange={e => set('scheme', e.target.value)}>
              {SCHEMES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <div className="field-label">State</div>
            <select className="field-select" value={form.state} onChange={e => set('state', e.target.value)}>
              {STATES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F2444', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #EEF2F7' }}>
          Key indicators
        </h3>

        <Slider label="Total Budget" hint="How much money is allocated for this scheme"
          value={form.budget} min={1} max={100} unit=" Cr" color="#1A5FB4"
          onChange={v => set('budget', v)} />

        <Slider label="Fund Utilization" hint="What % of allocated funds are being spent"
          value={form.utilization} min={0} max={100} unit="%" color="#059669"
          onChange={v => set('utilization', v)} />

        <Slider label="Fund Release Delay" hint="Days taken to release funds — lower is better"
          value={form.delay} min={0} max={90} unit=" days" color="#DC2626"
          onChange={v => set('delay', v)} />

        <Slider label="Staff Assigned" hint="Number of staff working on this scheme"
          value={form.staff} min={1} max={80} color="#7C3AED"
          onChange={v => set('staff', v)} />

        <Slider label="Awareness Campaigns" hint="Public outreach events held to promote the scheme"
          value={form.campaigns} min={0} max={30} color="#D97706"
          onChange={v => set('campaigns', v)} />
      </div>

      {error && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '12px 16px', marginTop: 16, fontSize: 13, color: '#DC2626', lineHeight: 1.5 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <button className="btn-outline" onClick={onHome}>← Home</button>
        <button className="btn-primary" onClick={analyse} disabled={loading} style={{ flex: 1, justifyContent: 'center' }}>
          {loading ? 'Analysing…' : 'Analyse Scheme →'}
        </button>
      </div>
    </div>
  )
}