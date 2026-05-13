import axios from 'axios'

const BASE = 'http://localhost:5000/api'

export const predictRisk     = (data)         => axios.post(`${BASE}/predict`, data)
export const explainShap     = (data)         => axios.post(`${BASE}/predict/explain`, data)
export const whatIfSim       = (base, changes)=> axios.post(`${BASE}/predict/whatif`, { base_input: base, changes })
export const getRecommend    = (data)         => axios.post(`${BASE}/predict/recommend`, data)
export const getSchemes      = ()             => axios.get(`${BASE}/schemes`)
export const getHistory      = (params)       => axios.get(`${BASE}/schemes/history`, { params })
export const getPredictLog   = ()             => axios.get(`${BASE}/predict/log`)