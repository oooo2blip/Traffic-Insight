import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { clusterEvents, prepareHeatmapData } from '../utils/filterPipeline'
import { MAP_MODES, HEATMAP_MODES, useFilterStore } from '../stores/filterStore'

const EventMap = ({ 
  events, 
  onEventClick, 
  center = [116.4074, 39.9042], 
  zoom = 10,
  mapMode,
  heatmapMode,
  onClusterClick,
  clusterRadius = 0.5
}) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const markersRef = useRef([])
  const heatmapLayerRef = useRef(null)
  const [mapError, setMapError] = useState(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  
  const filterStoreMapMode = useFilterStore(state => state.mapMode)
  const filterStoreHeatmapMode = useFilterStore(state => state.heatmapMode)
  
  const currentMapMode = mapMode || filterStoreMapMode || MAP_MODES.NORMAL
  const currentHeatmapMode = heatmapMode || filterStoreHeatmapMode || HEATMAP_MODES.DENSITY
  
  const clusters = useMemo(() => {
    if (currentMapMode === MAP_MODES.CLUSTER) {
      return clusterEvents(events, clusterRadius)
    }
    return []
  }, [events, currentMapMode, clusterRadius])
  
  const heatmapData = useMemo(() => {
    if (currentMapMode === MAP_MODES.HEATMAP) {
      return prepareHeatmapData(events, currentHeatmapMode)
    }
    return []
  }, [events, currentMapMode, currentHeatmapMode])
  
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []
  }, [])
  
  const clearHeatmapLayer = useCallback(() => {
    if (heatmapLayerRef.current && map.current) {
      if (map.current.getLayer('heatmap-layer')) {
        map.current.removeLayer('heatmap-layer')
      }
      if (map.current.getSource('heatmap-source')) {
        map.current.removeSource('heatmap-source')
      }
      heatmapLayerRef.current = null
    }
  }, [])
  
  const addNormalMarkers = useCallback((mapboxgl) => {
    if (!events || events.length === 0) return
    
    events.forEach((event) => {
      const isAccident = event.type === '事故'
      const color = isAccident ? '#ef4444' : '#f59e0b'
      
      const el = document.createElement('div')
      el.className = 'event-marker'
      el.style.width = '24px'
      el.style.height = '24px'
      el.style.borderRadius = '50%'
      el.style.backgroundColor = color
      el.style.border = '3px solid white'
      el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)'
      el.style.cursor = 'pointer'
      el.style.display = 'flex'
      el.style.alignItems = 'center'
      el.style.justifyContent = 'center'
      el.style.transition = 'transform 0.2s'
      el.style.zIndex = '1'
      
      el.innerHTML = isAccident 
        ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 22h20L12 2zm0 3.84L19.13 20H4.87L12 5.84zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'

      const popup = new mapboxgl.Popup({ offset: 25, closeButton: true })
        .setHTML(`
          <div style="padding: 12px; min-width: 200px;">
            <h3 style="font-weight: 600; margin-bottom: 8px; font-size: 14px;">${event.type}</h3>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>位置:</strong> ${event.location_name || `${event.location_lat.toFixed(4)}, ${event.location_lng.toFixed(4)}`}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>时间:</strong> ${new Date(event.time).toLocaleString('zh-CN')}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>严重程度:</strong> 
              <span style="color: ${event.severity === '高' ? '#ef4444' : event.severity === '中' ? '#f59e0b' : '#10b981'}">
                ${event.severity}
              </span>
            </p>
            ${event.description ? `<p style="margin: 4px 0; font-size: 12px; color: #666;"><strong>描述:</strong> ${event.description}</p>` : ''}
          </div>
        `)

      const marker = new mapboxgl.Marker(el)
        .setLngLat([event.location_lng, event.location_lat])
        .setPopup(popup)
        .addTo(map.current)

      el.addEventListener('click', () => {
        if (onEventClick) {
          onEventClick(event)
        }
      })
      
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)'
        el.style.zIndex = '10'
      })
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)'
        el.style.zIndex = '1'
      })

      markersRef.current.push(marker)
    })
  }, [events, onEventClick])
  
  const addClusterMarkers = useCallback((mapboxgl) => {
    if (!clusters || clusters.length === 0) return
    
    clusters.forEach((cluster) => {
      const isSingleEvent = cluster.events.length === 1
      const event = cluster.events[0]
      
      const el = document.createElement('div')
      el.className = 'cluster-marker'
      
      if (isSingleEvent) {
        const isAccident = event.type === '事故'
        const color = isAccident ? '#ef4444' : '#f59e0b'
        
        el.style.width = '24px'
        el.style.height = '24px'
        el.style.borderRadius = '50%'
        el.style.backgroundColor = color
        el.style.border = '3px solid white'
        el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)'
        el.style.cursor = 'pointer'
        el.style.display = 'flex'
        el.style.alignItems = 'center'
        el.style.justifyContent = 'center'
        el.style.transition = 'transform 0.2s'
        el.style.zIndex = '1'
        
        el.innerHTML = isAccident 
          ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L2 22h20L12 2zm0 3.84L19.13 20H4.87L12 5.84zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"/></svg>'
          : '<svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'
      } else {
        const severityColor = cluster.severity === '高' ? '#ef4444' : 
                             cluster.severity === '中' ? '#f59e0b' : '#10b981'
        const size = Math.min(48, 30 + cluster.events.length * 2)
        
        el.style.width = `${size}px`
        el.style.height = `${size}px`
        el.style.borderRadius = '50%'
        el.style.backgroundColor = severityColor
        el.style.border = '4px solid white'
        el.style.boxShadow = '0 4px 8px rgba(0,0,0,0.3)'
        el.style.cursor = 'pointer'
        el.style.display = 'flex'
        el.style.flexDirection = 'column'
        el.style.alignItems = 'center'
        el.style.justifyContent = 'center'
        el.style.transition = 'transform 0.2s'
        el.style.zIndex = '1'
        el.style.opacity = '0.9'
        
        el.innerHTML = `
          <span style="color: white; font-weight: bold; font-size: ${cluster.events.length > 99 ? '12px' : '14px'};">${cluster.events.length}</span>
          <span style="color: white; font-size: 9px;">事件</span>
        `
      }
      
      const lngLat = isSingleEvent 
        ? [event.location_lng, event.location_lat]
        : [cluster.center.lng, cluster.center.lat]
      
      const popupContent = isSingleEvent
        ? `
          <div style="padding: 12px; min-width: 200px;">
            <h3 style="font-weight: 600; margin-bottom: 8px; font-size: 14px;">${event.type}</h3>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>位置:</strong> ${event.location_name || `${event.location_lat.toFixed(4)}, ${event.location_lng.toFixed(4)}`}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>时间:</strong> ${new Date(event.time).toLocaleString('zh-CN')}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>严重程度:</strong> 
              <span style="color: ${event.severity === '高' ? '#ef4444' : event.severity === '中' ? '#f59e0b' : '#10b981'}">
                ${event.severity}
              </span>
            </p>
          </div>
        `
        : `
          <div style="padding: 12px; min-width: 200px;">
            <h3 style="font-weight: 600; margin-bottom: 8px; font-size: 14px;">聚类区域</h3>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>事件数量:</strong> ${cluster.events.length}
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>聚集严重程度:</strong> 
              <span style="color: ${cluster.severity === '高' ? '#ef4444' : cluster.severity === '中' ? '#f59e0b' : '#10b981'}">
                ${cluster.severity}
              </span>
            </p>
            <p style="margin: 4px 0; font-size: 12px; color: #666;">
              <strong>中心位置:</strong> ${cluster.center.lat.toFixed(4)}, ${cluster.center.lng.toFixed(4)}
            </p>
          </div>
        `
      
      const popup = new mapboxgl.Popup({ offset: 25, closeButton: true })
        .setHTML(popupContent)
      
      const marker = new mapboxgl.Marker(el)
        .setLngLat(lngLat)
        .setPopup(popup)
        .addTo(map.current)
      
      el.addEventListener('click', () => {
        if (isSingleEvent) {
          if (onEventClick) {
            onEventClick(event)
          }
        } else {
          if (onClusterClick) {
            onClusterClick(cluster)
          }
        }
      })
      
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.1)'
        el.style.zIndex = '10'
      })
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)'
        el.style.zIndex = '1'
      })
      
      markersRef.current.push(marker)
    })
  }, [clusters, onEventClick, onClusterClick])
  
  const addHeatmapLayer = useCallback(() => {
    if (!heatmapData || heatmapData.length === 0 || !map.current) return
    
    const geojson = {
      type: 'FeatureCollection',
      features: heatmapData.map(point => ({
        type: 'Feature',
        properties: {
          weight: point.weight
        },
        geometry: {
          type: 'Point',
          coordinates: [point.lng, point.lat]
        }
      }))
    }
    
    if (map.current.getSource('heatmap-source')) {
      map.current.getSource('heatmap-source').setData(geojson)
      return
    }
    
    map.current.addSource('heatmap-source', {
      type: 'geojson',
      data: geojson
    })
    
    map.current.addLayer({
      id: 'heatmap-layer',
      type: 'heatmap',
      source: 'heatmap-source',
      maxzoom: 15,
      paint: {
        'heatmap-weight': [
          'interpolate',
          ['linear'],
          ['get', 'weight'],
          0, 0,
          3, 1
        ],
        'heatmap-intensity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          0, 1,
          15, 3
        ],
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0, 'rgba(33, 102, 172, 0)',
          0.2, 'rgb(103, 169, 207)',
          0.4, 'rgb(209, 229, 240)',
          0.6, 'rgb(253, 219, 199)',
          0.8, 'rgb(239, 138, 98)',
          1, 'rgb(178, 24, 43)'
        ],
        'heatmap-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          0, 20,
          15, 40
        ],
        'heatmap-opacity': 0.8
      }
    })
    
    heatmapLayerRef.current = true
  }, [heatmapData])
  
  useEffect(() => {
    let mapboxgl = null
    try {
      mapboxgl = require('mapbox-gl')
      mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoibW9ja3Rva2VuIiwiYSI6ImNra2RlcnA5djA2NmUycXE1N3Z4MjN4c3IifQ.mocktoken'
    } catch (err) {
      console.error('Failed to load mapbox-gl:', err)
      setMapError('地图库加载失败')
      return
    }

    if (!mapContainer.current) return

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: center,
        zoom: zoom
      })

      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

      map.current.on('load', () => {
        setMapLoaded(true)
      })

      map.current.on('error', (e) => {
        console.error('Mapbox error:', e)
        setMapError('地图加载失败，请检查 Mapbox token 配置')
      })

      return () => {
        map.current?.remove()
      }
    } catch (err) {
      console.error('Failed to initialize map:', err)
      setMapError('地图初始化失败：' + (err.message || '未知错误'))
    }
  }, [center, zoom])
  
  useEffect(() => {
    if (!map.current || !mapLoaded) return
    
    try {
      const mapboxgl = require('mapbox-gl')
      
      clearMarkers()
      clearHeatmapLayer()
      
      switch (currentMapMode) {
        case MAP_MODES.HEATMAP:
          addHeatmapLayer()
          break
        case MAP_MODES.CLUSTER:
          addClusterMarkers(mapboxgl)
          break
        case MAP_MODES.NORMAL:
        default:
          addNormalMarkers(mapboxgl)
          break
      }
      
      if (events && events.length > 0 && map.current) {
        const bounds = new mapboxgl.LngLatBounds()
        events.forEach(event => {
          bounds.extend([event.location_lng, event.location_lat])
        })
        
        if (bounds.isValid()) {
          map.current.fitBounds(bounds, {
            padding: { top: 50, bottom: 50, left: 50, right: 50 },
            maxZoom: 15
          })
        }
      }
    } catch (err) {
      console.error('Failed to update map layers:', err)
    }
  }, [events, currentMapMode, mapLoaded, clearMarkers, clearHeatmapLayer, addNormalMarkers, addClusterMarkers, addHeatmapLayer])
  
  const getModeLabel = () => {
    switch (currentMapMode) {
      case MAP_MODES.HEATMAP:
        return currentHeatmapMode === HEATMAP_MODES.SEVERITY ? '严重程度热力图' : '密度热力图'
      case MAP_MODES.CLUSTER:
        return '聚类视图'
      case MAP_MODES.NORMAL:
      default:
        return '标准视图'
    }
  }

  if (mapError) {
    return (
      <div className="relative w-full h-full min-h-96 rounded-lg overflow-hidden bg-gray-100 flex flex-col items-center justify-center p-6">
        <div className="text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">地图暂时不可用</h3>
          <p className="text-sm text-gray-500 mb-4 max-w-md">{mapError}</p>
          
          {events && events.length > 0 && (
            <div className="mt-4 w-full max-w-md">
              <h4 className="text-sm font-medium text-gray-700 mb-3">事件列表 ({events.length} 条)</h4>
              <div className="max-h-80 overflow-y-auto space-y-2">
                {events.slice(0, 10).map((event) => (
                  <div 
                    key={event.id}
                    className="bg-white p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors text-left"
                    onClick={() => onEventClick && onEventClick(event)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                          event.type === '事故' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {event.type}
                        </span>
                        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                          event.severity === '高' ? 'bg-red-100 text-red-800' :
                          event.severity === '中' ? 'bg-amber-100 text-amber-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {event.severity}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-900 truncate">
                      {event.location_name || `${event.location_lat.toFixed(4)}, ${event.location_lng.toFixed(4)}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(event.time).toLocaleString('zh-CN')}
                    </p>
                    {event.city && (
                      <p className="text-xs text-gray-500">{event.city}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg text-left">
            <h4 className="text-sm font-medium text-blue-900 mb-2">配置提示：</h4>
            <p className="text-xs text-blue-700 mb-2">
              要启用地图功能，请获取有效的 Mapbox Access Token 并配置到环境变量中：
            </p>
            <code className="block bg-white p-2 rounded text-xs text-blue-800 border border-blue-200">
              VITE_MAPBOX_ACCESS_TOKEN=your-valid-mapbox-token
            </code>
          </div>
        </div>
        
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 z-10">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">当前模式：{getModeLabel()}</h4>
          <div className="space-y-1">
            <div className="flex items-center text-xs">
              <div className="w-4 h-4 rounded-full bg-red-500 mr-2 border border-white shadow"></div>
              <span className="text-gray-600">事故</span>
            </div>
            <div className="flex items-center text-xs">
              <div className="w-4 h-4 rounded-full bg-amber-500 mr-2 border border-white shadow"></div>
              <span className="text-gray-600">拥堵</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full min-h-96 rounded-lg overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
      
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-500">地图加载中...</p>
          </div>
        </div>
      )}
      
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 z-10">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">图例</h4>
        <div className="space-y-1">
          {currentMapMode === MAP_MODES.HEATMAP ? (
            <>
              <div className="flex items-center text-xs">
                <div className="w-16 h-3 rounded" style={{
                  background: 'linear-gradient(to right, rgba(33,102,172,0), rgb(103,169,207), rgb(209,229,240), rgb(253,219,199), rgb(239,138,98), rgb(178,24,43))'
                }}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>低</span>
                <span>高</span>
              </div>
            </>
          ) : currentMapMode === MAP_MODES.CLUSTER ? (
            <>
              <div className="flex items-center text-xs">
                <div className="w-4 h-4 rounded-full bg-red-500 mr-2 border border-white shadow"></div>
                <span className="text-gray-600">事故</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-4 h-4 rounded-full bg-amber-500 mr-2 border border-white shadow"></div>
                <span className="text-gray-600">拥堵</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-6 h-6 rounded-full bg-red-500 mr-2 border-2 border-white shadow opacity-90 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">N</span>
                </div>
                <span className="text-gray-600">聚类区域</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center text-xs">
                <div className="w-4 h-4 rounded-full bg-red-500 mr-2 border border-white shadow"></div>
                <span className="text-gray-600">事故</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-4 h-4 rounded-full bg-amber-500 mr-2 border border-white shadow"></div>
                <span className="text-gray-600">拥堵</span>
              </div>
            </>
          )}
        </div>
      </div>
      
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg px-3 py-2 z-10">
        <span className="text-xs text-gray-500">模式: </span>
        <span className="text-xs font-medium text-gray-700">{getModeLabel()}</span>
      </div>
    </div>
  )
}

export default EventMap
