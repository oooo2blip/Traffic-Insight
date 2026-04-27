import React, { useState } from 'react'
import { useAIAnalysisStore } from '../stores/aiAnalysisStore'
import Layout from '../components/Layout'

const AIAnalysisPage = () => {
  const { analysisResult, loading, error, analyze, clearResult } = useAIAnalysisStore()
  const [params, setParams] = useState({
    city: '',
    start_time: '',
    end_time: '',
    type: ''
  })

  const handleParamChange = (e) => {
    const { name, value } = e.target
    setParams(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAnalyze = async () => {
    const queryParams = {}
    if (params.city) queryParams.city = params.city
    if (params.start_time) queryParams.start_time = params.start_time
    if (params.end_time) queryParams.end_time = params.end_time
    if (params.type) queryParams.type = params.type

    await analyze(queryParams)
  }

  const handleClear = () => {
    setParams({
      city: '',
      start_time: '',
      end_time: '',
      type: ''
    })
    clearResult()
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">AI 分析</h1>
          <p className="mt-1 text-sm text-gray-500">智能分析交通事件数据，生成专业分析报告</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">分析配置</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">城市</label>
              <input
                type="text"
                name="city"
                value={params.city}
                onChange={handleParamChange}
                placeholder="输入城市名称（可选）"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
              <input
                type="datetime-local"
                name="start_time"
                value={params.start_time}
                onChange={handleParamChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
              <input
                type="datetime-local"
                name="end_time"
                value={params.end_time}
                onChange={handleParamChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">事件类型</label>
              <select
                name="type"
                value={params.type}
                onChange={handleParamChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
              >
                <option value="">全部</option>
                <option value="事故">事故</option>
                <option value="拥堵">拥堵</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleClear}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              清除
            </button>
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  分析中...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  开始分析
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        )}

        {analysisResult && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-blue-50">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <h2 className="text-xl font-bold text-gray-900">AI 分析报告</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="prose max-w-none">
                  <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                    {analysisResult.summary}
                  </div>
                </div>
              </div>
            </div>

            {analysisResult.statistics && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">统计数据</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500">总事件数</p>
                      <p className="text-2xl font-bold text-gray-900">{analysisResult.statistics.total_events}</p>
                    </div>
                    {analysisResult.statistics.by_type && Object.entries(analysisResult.statistics.by_type).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500">{key}</p>
                        <p className={`text-2xl font-bold ${key === '事故' ? 'text-red-600' : 'text-amber-600'}`}>
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  {analysisResult.statistics.by_severity && Object.keys(analysisResult.statistics.by_severity).length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">严重程度分布</h4>
                      <div className="grid grid-cols-3 gap-4">
                        {Object.entries(analysisResult.statistics.by_severity).map(([key, value]) => (
                          <div key={key} className="flex items-center">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              key === '高' ? 'bg-red-100 text-red-800' : 
                              key === '中' ? 'bg-amber-100 text-amber-800' : 
                              'bg-green-100 text-green-800'
                            }`}>
                              {key}: {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {analysisResult.peak_hours && analysisResult.peak_hours.length > 0 && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">高峰时段分析</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {analysisResult.peak_hours.map((hour, index) => (
                      <div key={index} className="flex items-center justify-between bg-amber-50 rounded-lg p-4">
                        <div className="flex items-center">
                          <svg className="w-5 h-5 text-amber-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div>
                            <p className="font-medium text-gray-900">{hour.hour_range}</p>
                            <p className="text-sm text-gray-500">时段: {hour.hour}:00</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-amber-600">{hour.count} 起</p>
                          <p className="text-sm text-gray-500">占比 {hour.percentage}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {analysisResult.high_risk_areas && analysisResult.high_risk_areas.length > 0 && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">高风险区域分析</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {analysisResult.high_risk_areas.map((area, index) => (
                      <div key={index} className="flex items-center justify-between bg-red-50 rounded-lg p-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 w-8 h-8 bg-red-200 rounded-full flex items-center justify-center mr-3">
                            <span className="text-red-700 font-bold text-sm">{index + 1}</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{area.area}</p>
                            <p className="text-sm text-gray-500">高风险区域</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-red-600">{area.count} 起</p>
                          <p className="text-sm text-gray-500">占比 {area.percentage}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-emerald-50">
                  <div className="flex items-center">
                    <svg className="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-900">智能建议</h3>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {analysisResult.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start bg-green-50 rounded-lg p-4">
                        <div className="flex-shrink-0 w-6 h-6 bg-green-200 rounded-full flex items-center justify-center mr-3 mt-0.5">
                          <svg className="w-4 h-4 text-green-700" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {!analysisResult && !loading && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">等待分析</h3>
            <p className="text-gray-500 mb-4">配置分析参数后，点击"开始分析"按钮</p>
            <p className="text-sm text-gray-400">AI 将自动分析交通事件数据，生成高峰时段、高风险区域和专业建议</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default AIAnalysisPage
