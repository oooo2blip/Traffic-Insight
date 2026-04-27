import React, { useMemo, useCallback } from 'react'
import { useVirtualList } from '../hooks/performanceHooks'

const VirtualList = ({ 
  items, 
  itemHeight = 64, 
  containerHeight = 400,
  overscan = 5,
  renderItem,
  keyExtractor = (item, index) => index,
  onScroll,
  className = '',
  itemClassName = ''
}) => {
  const {
    containerRef,
    handleScroll,
    totalHeight,
    visibleItems,
    offsetY,
    startIndex
  } = useVirtualList({
    items,
    itemHeight,
    containerHeight,
    overscan
  })
  
  const handleContainerScroll = useCallback((e) => {
    handleScroll(e)
    onScroll?.(e)
  }, [handleScroll, onScroll])
  
  const innerStyle = useMemo(() => ({
    height: totalHeight,
    position: 'relative'
  }), [totalHeight])
  
  const itemsStyle = useMemo(() => ({
    transform: `translateY(${offsetY}px)`,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0
  }), [offsetY])
  
  if (!items || items.length === 0) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-50 rounded ${className}`}
        style={{ height: containerHeight }}
      >
        <p className="text-gray-500 text-sm">暂无数据</p>
      </div>
    )
  }
  
  return (
    <div
      ref={containerRef}
      className={`overflow-y-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleContainerScroll}
    >
      <div style={innerStyle}>
        <div style={itemsStyle}>
          {visibleItems.map((item, visibleIndex) => {
            const actualIndex = startIndex + visibleIndex
            const key = keyExtractor(item, actualIndex)
            
            return (
              <div
                key={key}
                className={itemClassName}
                style={{ height: itemHeight }}
              >
                {renderItem(item, actualIndex)}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default VirtualList
