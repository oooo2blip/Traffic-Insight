import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { useEventsStore } from '../stores/eventsStore'
import { useFilterStore } from '../stores/filterStore'
import { calculateEventStats } from '../utils/filterPipeline'
import EventMap from '../components/EventMap'
import EventTypeChart from '../components/charts/EventTypeChart'
import EventTrendChart from '../components/charts/EventTrendChart'
import HourlyChart from '../components/charts/HourlyChart'
import MapModeSelector from '../components/MapModeSelector'
import TimelineSlider from '../components/TimelineSlider'
import VirtualList from '../components/VirtualList'
import Layout from '../components/Layout'

const DashboardPage = () => {
  const {
    events,
    loading,
    fetchEvents,
    filters: apiFilters,
    setFilters: setApiFilters
  } = useEventsStore()
  
  const {
    filters,
    filteredEvents,
    activeFilterCount,
    setFilter,
    clearFilter,
    clearAllFilters,
    applyFilterPipeline
  } = useFilterStore()
  
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [localFilters, setLocalFilters] = useState({
    city: '',
    start_time: '',
    end_time: '',
    type: '',
    severity: ''
  })
  
  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])
  
  useEffect(() => {
    applyFilterPipeline(events)
  }, [events, filters, applyFilterPipeline])
  
  const hasFilters = activeFilterCount > 0
  
  const stats = useMemo(() => {
    return calculateEventStats(filteredEvents)
  }, [filteredEvents])
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setLocalFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }
  
  const handleApplyFilters = () => {
    const params = {}
    if (localFilters.city) params.city = localFilters.city
    if (localFilters.start_time) params.start_time = localFilters.start_time
    if (localFilters.end_time) params.end_time = localFilters.end_time
    if (localFilters.type) params.type = localFilters.type
    if (localFilters.severity) params.severity = localFilters.severity
    
    setApiFilters(params)
    fetchEvents(params)
    setShowFilters(false)
  }
  
  const handleClearFilters = () => {
    setLocalFilters({
      city: '',
      start_time: '',
      end_time: '',
      type: '',
      severity: ''
    })
    setApiFilters({})
    clearAllFilters()
    fetchEvents()
    setShowFilters(false)
  }
  
  const handleClearChartFilters = useCallback(() => {
    clearAllFilters()
  }, [clearAllFilters])
  
  const handleTypeClick = useCallback((type) => {
    if (type === null || type === undefined) {
      clearFilter('type')
    } else if (filters.type === type) {
      clearFilter('type')
    } else {
      setFilter('type', type)
    }
  }, [filters.type, setFilter, clearFilter])
  
  const handleDateClick = useCallback((date) => {
    if (date === null || date === undefined) {
      clearFilter('date')
    } else if (filters.date === date) {
      clearFilter('date')
    } else {
      setFilter('date', date)
    }
  }, [filters.date, setFilter, clearFilter])
  
  const handleHourClick = useCallback((hour) => {
    if (hour === null || hour === undefined) {
      clearFilter('hour')
    } else if (filters.hour === hour) {
      clearFilter('hour')
    } else {
      setFilter('hour', hour)
    }
  }, [filters.hour, setFilter, clearFilter])
  
  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString('zh-CN')
  }
  
  const getSeverityColor = (severity) => {
    switch (severity) {
      case '高':
        return 'bg-red-100 text-red-800'
      case '中':
        return 'bg-amber-100 text-amber-800'
      case '低':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }
  
  const getTypeColor = (type) => {
    return type === '事故' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
  }
  
  const renderEventItem = (event) => (
    <div
      className="p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100"
      onClick={() => setSelectedEvent(event)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getTypeColor(event.type)}`}>
              {event.type}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getSeverityColor(event.severity)}`}>
              {event.severity}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-900 truncate">
            {event.location_name || `${event.location_lat.toFixed(4)}, ${event.location_lng.toFixed(4)}`}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {formatDateTime(event.time)}
          </p>
        </div>
      </div>
    </div>
  )
  
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>
              <p className="mt-1 text-sm text-gray-500">城市交通事件实时监控与分析</p>
            </div>
            <div className="flex items-center space-x-3">
              {hasFilters && (
                <button
                  onClick={handleClearChartFilters}
                  className="inline-flex items-center px-3 py-2 border border-amber-300 text-sm font-medium rounded-md text-amber-700 bg-amber-50 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  清除筛选
                </button>
              )}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                筛选
              </button>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm font-medium text-amber-800">当前筛选：</span>
                {filters.type && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 cursor-pointer hover:bg-red-200"
                    onClick={() => clearFilter('type')}
                  >
                    类型: {filters.type} ×
                  </span>
                )}
                {filters.severity && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 cursor-pointer hover:bg-amber-200"
                    onClick={() => clearFilter('severity')}
                  >
                    严重程度: {filters.severity} ×
                  </span>
                )}
                {filters.date && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 cursor-pointer hover:bg-purple-200"
                    onClick={() => clearFilter('date')}
                  >
                    日期: {filters.date} ×
                  </span>
                )}
                {filters.hour !== null && filters.hour !== undefined && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 cursor-pointer hover:bg-blue-200"
                    onClick={() => clearFilter('hour')}
                  >
                    小时: {filters.hour}:00 ×
                  </span>
                )}
                {filters.timePeriod && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 cursor-pointer hover:bg-indigo-200"
                    onClick={() => clearFilter('timePeriod')}
                  >
                    时段: {filters.timePeriod === 'morning_peak' ? '早高峰' : filters.timePeriod === 'evening_peak' ? '晚高峰' : '非高峰'} ×
                  </span>
                )}
                {filters.city && (
                  <span 
                    className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-teal-100 text-teal-800 cursor-pointer hover:bg-teal-200"
                    onClick={() => clearFilter('city')}
                  >
                    城市: {filters.city} ×
                  </span>
                )}
              </div>
            </div>
          )}

          {showFilters && (
            <div className="mt-4 p-4 bg-white rounded-lg shadow">
              <h3 className="text-sm font-medium text-gray-900 mb-3">API 筛选条件（从服务器获取数据）</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">城市</label>
                  <input
                    type="text"
                    name="city"
                    value={localFilters.city}
                    onChange={handleFilterChange}
                    placeholder="输入城市名称"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="datetime-local"
                    name="start_time"
                    value={localFilters.start_time}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input
                    type="datetime-local"
                    name="end_time"
                    value={localFilters.end_time}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">事件类型</label>
                  <select
                    name="type"
                    value={localFilters.type}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    <option value="">全部</option>
                    <option value="事故">事故</option>
                    <option value="拥堵">拥堵</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">严重程度</label>
                  <select
                    name="severity"
                    value={localFilters.severity}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    <option value="">全部</option>
                    <option value="低">低</option>
                    <option value="中">中</option>
                    <option value="高">高</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-end space-x-3">
                <button
                  onClick={handleClearFilters}
                  className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  清除
                </button>
                <button
                  onClick={handleApplyFilters}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  应用筛选
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mb-6">
          <TimelineSlider events={events} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">总事件数</p>
                <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.total}</p>
                {hasFilters && (
                  <p className="text-xs text-amber-600 mt-1">（已筛选）</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">事故数量</p>
                <p className="text-2xl font-bold text-red-600">{loading ? '...' : stats.accidents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">拥堵数量</p>
                <p className="text-2xl font-bold text-amber-600">{loading ? '...' : stats.congestions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">高严重程度</p>
                <p className="text-2xl font-bold text-red-600">{loading ? '...' : stats.highSeverity}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">地图视图</h3>
                {hasFilters && (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                    显示 {filteredEvents.length} 个筛选后的事件
                  </span>
                )}
              </div>
              <div className="p-4" style={{ height: '500px' }}>
                <EventMap 
                  events={filteredEvents} 
                  onEventClick={setSelectedEvent}
                />
              </div>
            </div>
            
            <MapModeSelector />
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">事件类型分布</h3>
                <span className="text-xs text-gray-500">点击筛选</span>
              </div>
              <div className="p-4">
                <EventTypeChart 
                  events={filteredEvents} 
                  onTypeClick={handleTypeClick}
                  selectedType={filters.type}
                />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">最新事件</h3>
                {hasFilters && (
                  <p className="text-xs text-amber-600 mt-1">（已筛选）</p>
                )}
              </div>
              <div className="divide-y divide-gray-200 max-h-80">
                {loading ? (
                  <div className="p-4 text-center text-gray-500">加载中...</div>
                ) : filteredEvents.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">暂无事件数据</div>
                ) : (
                  <VirtualList
                    items={filteredEvents.slice(0, 50)}
                    itemHeight={72}
                    containerHeight={320}
                    renderItem={renderEventItem}
                    keyExtractor={(item) => item.id}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">事件趋势</h3>
              <span className="text-xs text-gray-500">点击筛选</span>
            </div>
            <div className="p-4">
              <EventTrendChart 
                events={filteredEvents} 
                onDateClick={handleDateClick}
                selectedDate={filters.date}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">24小时分布</h3>
              <span className="text-xs text-gray-500">点击筛选</span>
            </div>
            <div className="p-4">
              <HourlyChart 
                events={filteredEvents} 
                onHourClick={handleHourClick}
                selectedHour={filters.hour}
              />
            </div>
          </div>
        </div>

        {selectedEvent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">事件详情</h3>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${getTypeColor(selectedEvent.type)}`}>
                    {selectedEvent.type}
                  </span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${getSeverityColor(selectedEvent.severity)}`}>
                    {selectedEvent.severity}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">位置</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedEvent.location_name || `${selectedEvent.location_lat.toFixed(4)}, ${selectedEvent.location_lng.toFixed(4)}`}
                  </p>
                  {selectedEvent.city && (
                    <p className="text-sm text-gray-500">{selectedEvent.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500">发生时间</label>
                  <p className="mt-1 text-sm text-gray-900">{formatDateTime(selectedEvent.time)}</p>
                </div>

                {selectedEvent.description && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">描述</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedEvent.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default DashboardPage
