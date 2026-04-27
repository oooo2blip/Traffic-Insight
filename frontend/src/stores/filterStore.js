import { create } from 'zustand'
import { filterEventsByTimeRange, getTimeRangeFromFilters } from '../utils/filterPipeline'

export const MAP_MODES = {
  NORMAL: 'normal',
  HEATMAP: 'heatmap',
  CLUSTER: 'cluster'
}

export const HEATMAP_MODES = {
  DENSITY: 'density',
  SEVERITY: 'severity'
}

const initialFilters = {
  type: null,
  severity: null,
  city: null,
  start_time: null,
  end_time: null,
  date: null,
  hour: null,
  timePeriod: null,
  month: null,
  locationBounds: null
}

export const useFilterStore = create((set, get) => ({
  mapMode: MAP_MODES.NORMAL,
  heatmapMode: HEATMAP_MODES.DENSITY,
  
  filters: { ...initialFilters },
  filteredEvents: [],
  activeFilterCount: 0,
  
  timelineEnabled: false,
  timelineCurrentTime: null,
  timelineRange: { start: null, end: null },
  timelinePlaying: false,
  timelineSpeed: 1,
  
  setMapMode: (mode) => set({ mapMode: mode }),
  setHeatmapMode: (mode) => set({ heatmapMode: mode }),
  
  setFilters: (newFilters) => {
    const updatedFilters = { ...get().filters, ...newFilters }
    set({ filters: updatedFilters })
    get().updateActiveFilterCount()
  },
  
  setFilter: (key, value) => {
    const newFilters = { ...get().filters, [key]: value }
    set({ filters: newFilters })
    get().updateActiveFilterCount()
  },
  
  clearFilter: (key) => {
    const newFilters = { ...get().filters, [key]: null }
    set({ filters: newFilters })
    get().updateActiveFilterCount()
  },
  
  clearAllFilters: () => {
    set({ 
      filters: { ...initialFilters },
      activeFilterCount: 0,
      timelineEnabled: false,
      timelineCurrentTime: null
    })
  },
  
  updateActiveFilterCount: () => {
    const { filters } = get()
    let count = 0
    Object.values(filters).forEach(v => {
      if (v !== null && v !== undefined && v !== '') count++
    })
    set({ activeFilterCount: count })
  },
  
  applyFilterPipeline: (events) => {
    if (!events || events.length === 0) {
      set({ filteredEvents: [] })
      return []
    }
    
    const { filters, timelineEnabled, timelineCurrentTime } = get()
    let result = [...events]
    
    if (timelineEnabled && timelineCurrentTime) {
      const timeRange = getTimeRangeFromFilters(timelineCurrentTime, filters)
      if (timeRange) {
        result = filterEventsByTimeRange(result, timeRange.start, timeRange.end)
      }
    } else {
      if (filters.start_time && filters.end_time) {
        result = filterEventsByTimeRange(result, filters.start_time, filters.end_time)
      }
    }
    
    if (filters.type) {
      result = result.filter(e => e.type === filters.type)
    }
    
    if (filters.severity) {
      result = result.filter(e => e.severity === filters.severity)
    }
    
    if (filters.city) {
      result = result.filter(e => e.city === filters.city)
    }
    
    if (filters.date) {
      result = result.filter(e => {
        const eventDate = new Date(e.time).toLocaleDateString('zh-CN')
        return eventDate === filters.date
      })
    }
    
    if (filters.hour !== null && filters.hour !== undefined) {
      result = result.filter(e => {
        const hour = new Date(e.time).getHours()
        return hour === filters.hour
      })
    }
    
    if (filters.timePeriod) {
      result = result.filter(e => {
        const hour = new Date(e.time).getHours()
        if (filters.timePeriod === 'morning_peak') {
          return hour >= 7 && hour < 9
        } else if (filters.timePeriod === 'evening_peak') {
          return hour >= 17 && hour < 19
        } else {
          return !(hour >= 7 && hour < 9) && !(hour >= 17 && hour < 19)
        }
      })
    }
    
    if (filters.month) {
      result = result.filter(e => {
        const date = new Date(e.time)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        return `${year}-${month}` === filters.month
      })
    }
    
    set({ filteredEvents: result })
    return result
  },
  
  setTimelineEnabled: (enabled) => set({ timelineEnabled: enabled }),
  
  setTimelineCurrentTime: (time) => set({ timelineCurrentTime: time }),
  
  setTimelineRange: (range) => set({ timelineRange: range }),
  
  setTimelinePlaying: (playing) => set({ timelinePlaying: playing }),
  
  setTimelineSpeed: (speed) => set({ timelineSpeed: speed }),
  
  initTimelineFromEvents: (events) => {
    if (!events || events.length === 0) return
    
    const times = events.map(e => new Date(e.time).getTime()).filter(t => !isNaN(t))
    if (times.length === 0) return
    
    const minTime = Math.min(...times)
    const maxTime = Math.max(...times)
    
    set({
      timelineRange: {
        start: new Date(minTime),
        end: new Date(maxTime)
      },
      timelineCurrentTime: new Date(minTime)
    })
  },
  
  toggleFilter: (key, value) => {
    const { filters } = get()
    const currentValue = filters[key]
    
    if (currentValue === value) {
      get().clearFilter(key)
    } else {
      get().setFilter(key, value)
    }
  }
}))
