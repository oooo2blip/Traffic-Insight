import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useFilterStore } from '../stores/filterStore'
import { useDebouncedCallback } from '../hooks/performanceHooks'

const TimelineSlider = ({ 
  events, 
  windowMinutes = 60,
  className = ''
}) => {
  const {
    timelineEnabled,
    timelineCurrentTime,
    timelineRange,
    timelinePlaying,
    timelineSpeed,
    setTimelineEnabled,
    setTimelineCurrentTime,
    setTimelineRange,
    setTimelinePlaying,
    setTimelineSpeed,
    initTimelineFromEvents,
    applyFilterPipeline
  } = useFilterStore()
  
  const [localCurrentTime, setLocalCurrentTime] = useState(timelineCurrentTime)
  const animationRef = useRef(null)
  const lastUpdateRef = useRef(Date.now())
  
  useEffect(() => {
    if (events && events.length > 0) {
      initTimelineFromEvents(events)
    }
  }, [events, initTimelineFromEvents])
  
  useEffect(() => {
    setLocalCurrentTime(timelineCurrentTime)
  }, [timelineCurrentTime])
  
  const debouncedApplyFilter = useDebouncedCallback((time) => {
    if (timelineEnabled) {
      setTimelineCurrentTime(time)
      applyFilterPipeline(events)
    }
  }, 100, [timelineEnabled, events])
  
  useEffect(() => {
    if (!timelinePlaying || !timelineRange || !timelineRange.start || !timelineRange.end) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
      return
    }
    
    const animate = () => {
      const now = Date.now()
      const delta = (now - lastUpdateRef.current) * timelineSpeed
      lastUpdateRef.current = now
      
      setLocalCurrentTime(prev => {
        const current = prev || timelineRange.start
        const currentMs = new Date(current).getTime()
        const endMs = new Date(timelineRange.end).getTime()
        const startMs = new Date(timelineRange.start).getTime()
        
        const step = delta * 100
        let newMs = currentMs + step
        
        if (newMs > endMs) {
          newMs = startMs
        }
        
        const newTime = new Date(newMs)
        debouncedApplyFilter(newTime)
        return newTime
      })
      
      animationRef.current = requestAnimationFrame(animate)
    }
    
    lastUpdateRef.current = Date.now()
    animationRef.current = requestAnimationFrame(animate)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [timelinePlaying, timelineRange, timelineSpeed, debouncedApplyFilter])
  
  const handleSliderChange = useCallback((e) => {
    if (!timelineRange || !timelineRange.start || !timelineRange.end) return
    
    const value = parseFloat(e.target.value)
    const startMs = new Date(timelineRange.start).getTime()
    const endMs = new Date(timelineRange.end).getTime()
    const totalDuration = endMs - startMs
    
    const newMs = startMs + (value * totalDuration / 100)
    const newTime = new Date(newMs)
    
    setLocalCurrentTime(newTime)
    setTimelineCurrentTime(newTime)
    applyFilterPipeline(events)
  }, [timelineRange, setTimelineCurrentTime, applyFilterPipeline, events])
  
  const togglePlay = useCallback(() => {
    setTimelinePlaying(!timelinePlaying)
  }, [timelinePlaying, setTimelinePlaying])
  
  const handleSpeedChange = useCallback((speed) => {
    setTimelineSpeed(speed)
  }, [setTimelineSpeed])
  
  const handleEnabledToggle = useCallback(() => {
    const newEnabled = !timelineEnabled
    setTimelineEnabled(newEnabled)
    if (newEnabled && timelineCurrentTime) {
      applyFilterPipeline(events)
    }
  }, [timelineEnabled, setTimelineEnabled, timelineCurrentTime, applyFilterPipeline, events])
  
  const formatTime = (date) => {
    if (!date) return '--:--:--'
    const d = new Date(date)
    if (isNaN(d.getTime())) return '--:--:--'
    return d.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }
  
  const getSliderValue = () => {
    if (!timelineRange || !timelineRange.start || !timelineRange.end || !localCurrentTime) return 0
    
    const startMs = new Date(timelineRange.start).getTime()
    const endMs = new Date(timelineRange.end).getTime()
    const currentMs = new Date(localCurrentTime).getTime()
    
    const totalDuration = endMs - startMs
    if (totalDuration <= 0) return 0
    
    const value = ((currentMs - startMs) / totalDuration) * 100
    return Math.max(0, Math.min(100, value))
  }
  
  const speedOptions = [0.5, 1, 2, 5, 10]
  
  return (
    <div className={`bg-white rounded-lg shadow p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <h3 className="text-sm font-medium text-gray-700">时间轴回放</h3>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={timelineEnabled}
              onChange={handleEnabledToggle}
              className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
            />
            <span className="ml-2 text-sm text-gray-600">启用</span>
          </label>
        </div>
        
        {timelineEnabled && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">速度:</span>
            <div className="flex space-x-1">
              {speedOptions.map(speed => (
                <button
                  key={speed}
                  onClick={() => handleSpeedChange(speed)}
                  className={`px-2 py-1 text-xs rounded ${
                    timelineSpeed === speed
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {timelineEnabled && timelineRange && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{formatTime(timelineRange.start)}</span>
            <span className="font-medium text-primary-600">
              {formatTime(localCurrentTime)}
            </span>
            <span>{formatTime(timelineRange.end)}</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={togglePlay}
              className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-primary-600 text-white hover:bg-primary-700 transition-colors"
            >
              {timelinePlaying ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            
            <div className="flex-1">
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={getSliderValue()}
                onChange={handleSliderChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-1 text-xs text-gray-500">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>时间窗口: ±{windowMinutes} 分钟</span>
          </div>
        </div>
      )}
      
      {!timelineEnabled && (
        <p className="text-xs text-gray-400 text-center py-2">
          启用时间轴后可通过拖拽滑块或播放按钮查看不同时间点的事件分布
        </p>
      )}
    </div>
  )
}

export default TimelineSlider
