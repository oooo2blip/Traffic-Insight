import { create } from 'zustand'
import { eventsApi } from '../services/eventsApi'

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
  }
}))
