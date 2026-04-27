import React, { useEffect, useState, useMemo } from 'react'
import { useEventsStore } from '../stores/eventsStore'
import Layout from '../components/Layout'
import EventTypeChart from '../components/charts/EventTypeChart'
import EventTrendChart from '../components/charts/EventTrendChart'
import HourlyChart from '../components/charts/HourlyChart'
import SeverityChart from '../components/charts/SeverityChart'
import MonthlyChart from '../components/charts/MonthlyChart'
import TimePeriodChart from '../components/charts/TimePeriodChart'
import RegionChart from '../components/charts/RegionChart'
import { exportToCSV, exportStatsToCSV } from '../utils/exportUtils'

const AnalyticsPage = () => {
  const {
    events,
    loading,
    fetchEvents,
    fetchAllStats,
    monthlyStats,
    timePeriodStats,
    regionStats,
    hourlyStats,
    statsLoading,
    filters,
    setFilters,
    chartFilters,
    setChartFilters,
    clearChartFilters
  } = useEventsStore()

  const [localFilters, setLocalFilters] = useState({
    city: '',
    start_time: '',
    end_time: '',
    type: '',
    severity: ''
  })

  const [selectedType, setSelectedType] = useState(null)
  const [selectedSeverity, setSelectedSeverity] = useState(null)
  const [selectedHour, setSelectedHour] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState(null)
  const [selectedRegion, setSelectedRegion] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(null)

  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchEvents()
    fetchAllStats()
  }, [fetchEvents, fetchAllStats])

  const filteredEvents = useMemo(() => {
    let result = [...events]

    if (selectedType) {
      result = result.filter(e => e.type === selectedType)
    }
    if (selectedSeverity) {
      result = result.filter(e => e.severity === selectedSeverity)
    }
    if (selectedHour !== null) {
      result = result.filter(e => {
        const hour = new Date(e.time).getHours()
        return hour === selectedHour
      })
    }
    if (selectedDate) {
      result = result.filter(e => {
        const date = new Date(e.time).toLocaleDateString('zh-CN')
        return date === selectedDate
      })
    }
    if (selectedPeriod) {
      result = result.filter(e => {
        const hour = new Date(e.time).getHours()
        if (selectedPeriod === 'morning_peak') {
          return hour >= 7 && hour < 9
        } else if (selectedPeriod === 'evening_peak') {
          return hour >= 17 && hour < 19
        } else {
          return !(hour >= 7 && hour < 9) && !(hour >= 17 && hour < 19)
        }
      })
    }
    if (selectedRegion) {
      result = result.filter(e => e.city === selectedRegion)
    }
    if (selectedMonth) {
      result = result.filter(e => {
        const date = new Date(e.time)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        return `${year}-${month}` === selectedMonth
      })
    }

    return result
  }, [events, selectedType, selectedSeverity, selectedHour, selectedDate, selectedPeriod, selectedRegion, selectedMonth])

  const hasChartFilters = selectedType || selectedSeverity || selectedHour !== null || selectedDate || selectedPeriod || selectedRegion || selectedMonth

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
    
    setFilters(params)
    fetchEvents(params)
    fetchAllStats(params)
  }

  const handleClearFilters = () => {
    setLocalFilters({
      city: '',
      start_time: '',
      end_time: '',
      type: '',
      severity: ''
    })
    setFilters({})
    fetchEvents()
    fetchAllStats()
  }

  const handleClearChartFilters = () => {
    setSelectedType(null)
    setSelectedSeverity(null)
    setSelectedHour(null)
    setSelectedDate(null)
    setSelectedPeriod(null)
    setSelectedRegion(null)
    setSelectedMonth(null)
    clearChartFilters()
  }

  const handleTypeClick = (type) => {
    setSelectedType(type)
    if (type) {
      setChartFilters({ type })
    }
  }

  const handleSeverityClick = (severity) => {
    setSelectedSeverity(severity)
    if (severity) {
      setChartFilters({ severity })
    }
  }

  const handleHourClick = (hour) => {
    setSelectedHour(hour)
    if (hour !== null) {
      setChartFilters({ hour })
    }
  }

  const handleDateClick = (date) => {
    setSelectedDate(date)
  }

  const handlePeriodClick = (periodKey) => {
    setSelectedPeriod(periodKey)
    if (periodKey) {
      setChartFilters({ timePeriod: periodKey })
    }
  }

  const handleRegionClick = (region) => {
    setSelectedRegion(region)
    if (region) {
      setChartFilters({ city: region })
    }
  }

  const handleMonthClick = (month) => {
    setSelectedMonth(month)
  }

  const handleExportEvents = () => {
    const dataToExport = hasChartFilters ? filteredEvents : events
    exportToCSV(dataToExport, `traffic-events-${new Date().toISOString().split('T')[0]}.csv`)
  }

  const handleExportMonthlyStats = () => {
    exportStatsToCSV(monthlyStats, 'monthly', `monthly-stats-${new Date().toISOString().split('T')[0]}.csv`)
  }

  const handleExportRegionStats = () => {
    exportStatsToCSV(regionStats, 'region', `region-stats-${new Date().toISOString().split('T')[0]}.csv`)
  }

  const stats = {
    total: filteredEvents.length,
    accidents: filteredEvents.filter(e => e.type === '事故').length,
    congestions: filteredEvents.filter(e => e.type === '拥堵').length,
    high: filteredEvents.filter(e => e.severity === '高').length,
    medium: filteredEvents.filter(e => e.severity === '中').length,
    low: filteredEvents.filter(e => e.severity === '低').length
  }

  const cities = [...new Set(events.map(e => e.city).filter(Boolean))]
  const cityStats = cities.map(city => ({
    name: city,
    count: filteredEvents.filter(e => e.city === city).length,
    accidents: filteredEvents.filter(e => e.city === city && e.type === '事故').length,
    congestions: filteredEvents.filter(e => e.city === city && e.type === '拥堵').length
  })).sort((a, b) => b.count - a.count)

  const tabOptions = [
    { key: 'overview', label: '总览' },
    { key: 'monthly', label: '月度统计' },
    { key: 'timeperiod', label: '时段统计' },
    { key: 'regional', label: '区域统计' }
  ]

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">数据分析</h1>
              <p className="mt-1 text-sm text-gray-500">深入分析交通事件数据，洞察交通状况</p>
            </div>
            <div className="flex items-center space-x-3">
              {hasChartFilters && (
                <button
                  onClick={handleClearChartFilters}
                  className="inline-flex items-center px-3 py-2 border border-amber-300 text-sm font-medium rounded-md text-amber-700 bg-amber-50 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  清除图表筛选
                </button>
              )}
              <div className="relative group">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  导出数据
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 hidden group-hover:block">
                  <div className="py-1">
                    <button
                      onClick={handleExportEvents}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      导出事件列表 (CSV)
                    </button>
                    <button
                      onClick={handleExportMonthlyStats}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      导出月度统计 (CSV)
                    </button>
                    <button
                      onClick={handleExportRegionStats}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      导出区域统计 (CSV)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {hasChartFilters && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-sm font-medium text-amber-800">当前图表筛选：</span>
              {selectedType && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                  类型: {selectedType}
                </span>
              )}
              {selectedSeverity && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                  严重程度: {selectedSeverity}
                </span>
              )}
              {selectedHour !== null && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  小时: {selectedHour}:00
                </span>
              )}
              {selectedDate && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                  日期: {selectedDate}
                </span>
              )}
              {selectedPeriod && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
                  时段: {selectedPeriod === 'morning_peak' ? '早高峰' : selectedPeriod === 'evening_peak' ? '晚高峰' : '非高峰'}
                </span>
              )}
              {selectedRegion && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-teal-100 text-teal-800">
                  区域: {selectedRegion}
                </span>
              )}
              {selectedMonth && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-pink-100 text-pink-800">
                  月份: {selectedMonth}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-3">高级筛选</h3>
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
              清除筛选
            </button>
            <button
              onClick={handleApplyFilters}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              应用筛选
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">总事件数</p>
            <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">事故数量</p>
            <p className="text-2xl font-bold text-red-600">{loading ? '...' : stats.accidents}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">拥堵数量</p>
            <p className="text-2xl font-bold text-amber-600">{loading ? '...' : stats.congestions}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">高严重程度</p>
            <p className="text-2xl font-bold text-red-600">{loading ? '...' : stats.high}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">中严重程度</p>
            <p className="text-2xl font-bold text-amber-600">{loading ? '...' : stats.medium}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-500">低严重程度</p>
            <p className="text-2xl font-bold text-green-600">{loading ? '...' : stats.low}</p>
          </div>
        </div>

        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabOptions.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.key ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">事件类型分布</h3>
                  <span className="text-xs text-gray-500">点击图表筛选</span>
                </div>
                <div className="p-4">
                  <EventTypeChart 
                    events={filteredEvents} 
                    onTypeClick={handleTypeClick}
                    selectedType={selectedType}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">严重程度分布</h3>
                  <span className="text-xs text-gray-500">点击图表筛选</span>
                </div>
                <div className="p-4">
                  <SeverityChart 
                    events={filteredEvents} 
                    onSeverityClick={handleSeverityClick}
                    selectedSeverity={selectedSeverity}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">事件趋势</h3>
                  <span className="text-xs text-gray-500">点击图表筛选</span>
                </div>
                <div className="p-4">
                  <EventTrendChart 
                    events={filteredEvents} 
                    onDateClick={handleDateClick}
                    selectedDate={selectedDate}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">24小时分布</h3>
                  <span className="text-xs text-gray-500">点击图表筛选</span>
                </div>
                <div className="p-4">
                  <HourlyChart 
                    events={filteredEvents} 
                    onHourClick={handleHourClick}
                    selectedHour={selectedHour}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'monthly' && (
          <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">月度统计</h3>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-500">点击图表筛选</span>
                <button
                  onClick={handleExportMonthlyStats}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  导出
                </button>
              </div>
            </div>
            <div className="p-4">
              <MonthlyChart 
                data={monthlyStats} 
                onMonthClick={handleMonthClick}
                selectedMonth={selectedMonth}
              />
            </div>
            {monthlyStats.length > 0 && (
              <div className="border-t border-gray-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          月份
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          总事件数
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          事故数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          拥堵数量
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {monthlyStats.map((stat, index) => (
                        <tr 
                          key={stat.month} 
                          className={`cursor-pointer transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${selectedMonth === stat.month ? 'bg-primary-50' : 'hover:bg-gray-100'}`}
                          onClick={() => handleMonthClick(stat.month)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{stat.month}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-semibold">{stat.total}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              {stat.accidents}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                              {stat.congestions}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeperiod' && (
          <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">时段统计（早高峰/晚高峰）</h3>
              <span className="text-xs text-gray-500">点击图表筛选</span>
            </div>
            <div className="p-4">
              <TimePeriodChart 
                data={timePeriodStats} 
                onPeriodClick={handlePeriodClick}
                selectedPeriod={selectedPeriod}
              />
            </div>
            {timePeriodStats.length > 0 && (
              <div className="border-t border-gray-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          时间段
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          总事件数
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          事故数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          拥堵数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          事故占比
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {timePeriodStats.map((stat, index) => (
                        <tr 
                          key={stat.period_key} 
                          className={`cursor-pointer transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${selectedPeriod === stat.period_key ? 'bg-primary-50' : 'hover:bg-gray-100'}`}
                          onClick={() => handlePeriodClick(stat.period_key)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{stat.period}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-semibold">{stat.total}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              {stat.accidents}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                              {stat.congestions}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {stat.total > 0 ? `${((stat.accidents / stat.total) * 100).toFixed(1)}%` : '-'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'regional' && (
          <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">区域统计</h3>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-500">点击图表筛选</span>
                <button
                  onClick={handleExportRegionStats}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  导出
                </button>
              </div>
            </div>
            <div className="p-4">
              <RegionChart 
                data={regionStats} 
                onRegionClick={handleRegionClick}
                selectedRegion={selectedRegion}
              />
            </div>
            {regionStats.length > 0 && (
              <div className="border-t border-gray-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          区域
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          总事件数
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          事故数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          拥堵数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          高严重
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          事故占比
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {regionStats.map((stat, index) => (
                        <tr 
                          key={stat.region} 
                          className={`cursor-pointer transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${selectedRegion === stat.region ? 'bg-primary-50' : 'hover:bg-gray-100'}`}
                          onClick={() => handleRegionClick(stat.region)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{stat.region}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-semibold">{stat.total}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              {stat.accidents}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                              {stat.congestions}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              {stat.high_severity}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {stat.accident_rate}%
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {cityStats.length > 0 && activeTab === 'overview' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">各城市事件统计</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      城市
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      总事件数
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      事故数量
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      拥堵数量
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      事故占比
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cityStats.map((city, index) => (
                    <tr 
                      key={city.name} 
                      className={`cursor-pointer transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${selectedRegion === city.name ? 'bg-primary-50' : 'hover:bg-gray-100'}`}
                      onClick={() => handleRegionClick(city.name)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{city.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-semibold">{city.count}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          {city.accidents}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                          {city.congestions}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {city.count > 0 ? `${((city.accidents / city.count) * 100).toFixed(1)}%` : '-'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default AnalyticsPage
