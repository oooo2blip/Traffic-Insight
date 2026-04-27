import React from 'react'
import { useFilterStore, MAP_MODES, HEATMAP_MODES } from '../stores/filterStore'

const MapModeSelector = ({ className = '' }) => {
  const {
    mapMode,
    heatmapMode,
    setMapMode,
    setHeatmapMode
  } = useFilterStore()
  
  const modes = [
    { value: MAP_MODES.NORMAL, label: '标准', icon: 'map', description: '显示单个事件标记' },
    { value: MAP_MODES.HEATMAP, label: '热力图', icon: 'heat', description: '按密度或严重程度显示热力分布' },
    { value: MAP_MODES.CLUSTER, label: '聚类', icon: 'cluster', description: '自动聚合并显示高风险区块' }
  ]
  
  const heatmapModes = [
    { value: HEATMAP_MODES.DENSITY, label: '密度' },
    { value: HEATMAP_MODES.SEVERITY, label: '严重程度' }
  ]
  
  const getIcon = (iconType) => {
    switch (iconType) {
      case 'map':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        )
      case 'heat':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
          </svg>
        )
      case 'cluster':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        )
      default:
        return null
    }
  }
  
  return (
    <div className={`bg-white rounded-lg shadow p-3 ${className}`}>
      <h4 className="text-xs font-medium text-gray-500 mb-2">地图模式</h4>
      <div className="flex space-x-1">
        {modes.map(mode => (
          <button
            key={mode.value}
            onClick={() => setMapMode(mode.value)}
            className={`flex flex-col items-center px-3 py-2 rounded-md text-xs transition-colors ${
              mapMode === mode.value
                ? 'bg-primary-100 text-primary-700 shadow-inner'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title={mode.description}
          >
            {getIcon(mode.icon)}
            <span className="mt-1">{mode.label}</span>
          </button>
        ))}
      </div>
      
      {mapMode === MAP_MODES.HEATMAP && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <h5 className="text-xs text-gray-500 mb-2">热力图类型</h5>
          <div className="flex space-x-2">
            {heatmapModes.map(hm => (
              <button
                key={hm.value}
                onClick={() => setHeatmapMode(hm.value)}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  heatmapMode === hm.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {hm.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MapModeSelector
