import React, { useEffect, useState } from 'react'
import { useEventsStore } from '../stores/eventsStore'
import Layout from '../components/Layout'
import EventTypeChart from '../components/charts/EventTypeChart'
import EventTrendChart from '../components/charts/EventTrendChart'
import HourlyChart from '../components/charts/HourlyChart'
import SeverityChart from '../components/charts/SeverityChart'

const AnalyticsPage = () => {
  const { events, loading, fetchEvents, filters, setFilters } = useEventsStore()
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
  }

  const stats = {
    total: events.length,
    accidents: events.filter(e => e.type === '事故').length,
    congestions: events.filter(e => e.type === '拥堵').length,
    high: events.filter(e => e.severity === '高').length,
    medium: events.filter(e => e.severity === '中').length,
    low: events.filter(e => e.severity === '低').length
  }

  const cities = [...new Set(events.map(e => e.city).filter(Boolean))]
  const cityStats = cities.map(city => ({
    name: city,
    count: events.filter(e => e.city === city).length,
    accidents: events.filter(e => e.city === city && e.type === '事故').length,
    congestions: events.filter(e => e.city === city && e.type === '拥堵').length
  })).sort((a, b) => b.count - a.count)

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">数据分析</h1>
          <p className="mt-1 text-sm text-gray-500">深入分析交通事件数据，洞察交通状况</p>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-3">筛选条件</h3>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">事件类型分布</h3>
            </div>
            <div className="p-4">
              <EventTypeChart events={events} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">严重程度分布</h3>
            </div>
            <div className="p-4">
              <SeverityChart events={events} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">事件趋势</h3>
            </div>
            <div className="p-4">
              <EventTrendChart events={events} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">24小时分布</h3>
            </div>
            <div className="p-4">
              <HourlyChart events={events} />
            </div>
          </div>
        </div>

        {cityStats.length > 0 && (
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
                    <tr key={city.name} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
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
