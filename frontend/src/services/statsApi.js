import api from './api'

export const statsApi = {
  getMonthlyStats: (params = {}) => api.get('/stats/monthly/', { params }),
  
  getTimePeriodStats: (params = {}) => api.get('/stats/time-periods/', { params }),
  
  getRegionStats: (params = {}) => api.get('/stats/regions/', { params }),
  
  getHourlyDistribution: (params = {}) => api.get('/stats/hourly-distribution/', { params })
}
