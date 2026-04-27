import { create } from 'zustand'
import { eventsApi } from '../services/eventsApi'
import { statsApi } from '../services/statsApi'

export const useEventsStore = create((set, get) => ({
  events: [],
  currentEvent: null,
  loading: false,
  error: null,
  filters: {
    city: null,
    start_time: null,
    end_time: null,
    type: null,
    severity: null
  },
  monthlyStats: [],
  timePeriodStats: [],
  regionStats: [],
  hourlyStats: [],
  statsLoading: false,
  chartFilters: {},
  
  fetchEvents: async (params = {}) => {
    set({ loading: true, error: null })
    try {
      const response = await eventsApi.getEvents({ ...get().filters, ...params })
      set({
        events: response.data,
        loading: false
      })
      return response.data
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '获取事件列表失败'
      })
      return []
    }
  },
  
  fetchEvent: async (id) => {
    set({ loading: true, error: null })
    try {
      const response = await eventsApi.getEvent(id)
      set({
        currentEvent: response.data,
        loading: false
      })
      return response.data
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '获取事件详情失败'
      })
      return null
    }
  },
  
  createEvent: async (eventData) => {
    set({ loading: true, error: null })
    try {
      const response = await eventsApi.createEvent(eventData)
      set((state) => ({
        events: [response.data, ...state.events],
        loading: false
      }))
      return { success: true, data: response.data }
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '创建事件失败'
      })
      return { success: false, error: error.response?.data?.detail || '创建事件失败' }
    }
  },
  
  updateEvent: async (id, eventData) => {
    set({ loading: true, error: null })
    try {
      const response = await eventsApi.updateEvent(id, eventData)
      set((state) => ({
        events: state.events.map(e => e.id === id ? response.data : e),
        currentEvent: state.currentEvent?.id === id ? response.data : state.currentEvent,
        loading: false
      }))
      return { success: true, data: response.data }
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '更新事件失败'
      })
      return { success: false, error: error.response?.data?.detail || '更新事件失败' }
    }
  },
  
  deleteEvent: async (id) => {
    set({ loading: true, error: null })
    try {
      await eventsApi.deleteEvent(id)
      set((state) => ({
        events: state.events.filter(e => e.id !== id),
        currentEvent: state.currentEvent?.id === id ? null : state.currentEvent,
        loading: false
      }))
      return { success: true }
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '删除事件失败'
      })
      return { success: false, error: error.response?.data?.detail || '删除事件失败' }
    }
  },
  
  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters }
    }))
  },
  
  clearFilters: () => {
    set({
      filters: {
        city: null,
        start_time: null,
        end_time: null,
        type: null,
        severity: null
      }
    })
  },
  
  fetchMonthlyStats: async (params = {}) => {
    set({ statsLoading: true })
    try {
      const response = await statsApi.getMonthlyStats({ ...get().filters, ...params })
      set({
        monthlyStats: response.data,
        statsLoading: false
      })
      return response.data
    } catch (error) {
      set({
        statsLoading: false,
        error: error.response?.data?.detail || '获取月度统计失败'
      })
      return []
    }
  },
  
  fetchTimePeriodStats: async (params = {}) => {
    set({ statsLoading: true })
    try {
      const response = await statsApi.getTimePeriodStats({ ...get().filters, ...params })
      set({
        timePeriodStats: response.data,
        statsLoading: false
      })
      return response.data
    } catch (error) {
      set({
        statsLoading: false,
        error: error.response?.data?.detail || '获取时间段统计失败'
      })
      return []
    }
  },
  
  fetchRegionStats: async (params = {}) => {
    set({ statsLoading: true })
    try {
      const response = await statsApi.getRegionStats({ ...get().filters, ...params })
      set({
        regionStats: response.data,
        statsLoading: false
      })
      return response.data
    } catch (error) {
      set({
        statsLoading: false,
        error: error.response?.data?.detail || '获取区域统计失败'
      })
      return []
    }
  },
  
  fetchHourlyStats: async (params = {}) => {
    set({ statsLoading: true })
    try {
      const response = await statsApi.getHourlyDistribution({ ...get().filters, ...params })
      set({
        hourlyStats: response.data,
        statsLoading: false
      })
      return response.data
    } catch (error) {
      set({
        statsLoading: false,
        error: error.response?.data?.detail || '获取小时分布失败'
      })
      return []
    }
  },
  
  fetchAllStats: async (params = {}) => {
    set({ statsLoading: true })
    try {
      const [monthly, timePeriod, region, hourly] = await Promise.all([
        statsApi.getMonthlyStats({ ...get().filters, ...params }),
        statsApi.getTimePeriodStats({ ...get().filters, ...params }),
        statsApi.getRegionStats({ ...get().filters, ...params }),
        statsApi.getHourlyDistribution({ ...get().filters, ...params })
      ])
      set({
        monthlyStats: monthly.data,
        timePeriodStats: timePeriod.data,
        regionStats: region.data,
        hourlyStats: hourly.data,
        statsLoading: false
      })
      return { monthly: monthly.data, timePeriod: timePeriod.data, region: region.data, hourly: hourly.data }
    } catch (error) {
      set({
        statsLoading: false,
        error: error.response?.data?.detail || '获取统计数据失败'
      })
      return null
    }
  },
  
  setChartFilters: (filters) => {
    set((state) => ({
      chartFilters: { ...state.chartFilters, ...filters }
    }))
  },
  
  clearChartFilters: () => {
    set({
      chartFilters: {}
    })
  },
  
  applyChartFilter: (filterType, value) => {
    const newFilters = { ...get().chartFilters, [filterType]: value }
    set({ chartFilters: newFilters })
    
    const events = get().events
    let filteredEvents = [...events]
    
    if (newFilters.type) {
      filteredEvents = filteredEvents.filter(e => e.type === newFilters.type)
    }
    if (newFilters.severity) {
      filteredEvents = filteredEvents.filter(e => e.severity === newFilters.severity)
    }
    if (newFilters.city) {
      filteredEvents = filteredEvents.filter(e => e.city === newFilters.city)
    }
    if (newFilters.hour !== undefined) {
      filteredEvents = filteredEvents.filter(e => {
        const hour = new Date(e.time).getHours()
        return hour === newFilters.hour
      })
    }
    if (newFilters.timePeriod) {
      filteredEvents = filteredEvents.filter(e => {
        const hour = new Date(e.time).getHours()
        if (newFilters.timePeriod === 'morning_peak') {
          return hour >= 7 && hour < 9
        } else if (newFilters.timePeriod === 'evening_peak') {
          return hour >= 17 && hour < 19
        } else {
          return !(hour >= 7 && hour < 9) && !(hour >= 17 && hour < 19)
        }
      })
    }
    
    return filteredEvents
  }
}))
