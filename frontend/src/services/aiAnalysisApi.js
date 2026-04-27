import api from './api'

export const aiAnalysisApi = {
  analyze: (params = {}) => api.post('/ai-analysis/', null, { params })
}
