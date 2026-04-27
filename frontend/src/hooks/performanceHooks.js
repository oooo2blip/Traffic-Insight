import { useState, useEffect, useCallback, useRef, useMemo } from 'react'

export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    
    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])
  
  return debouncedValue
}

export function useDebouncedCallback(callback, delay = 300, dependencies = []) {
  const callbackRef = useRef(callback)
  const timeoutRef = useRef(null)
  
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])
  
  const debounced = useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      callbackRef.current.apply(null, args)
    }, delay)
  }, [delay])
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  return debounced
}

export function useThrottle(callback, limit = 100, dependencies = []) {
  const callbackRef = useRef(callback)
  const inThrottleRef = useRef(false)
  
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])
  
  const throttled = useCallback((...args) => {
    if (!inThrottleRef.current) {
      callbackRef.current.apply(null, args)
      inThrottleRef.current = true
      setTimeout(() => {
        inThrottleRef.current = false
      }, limit)
    }
  }, [limit])
  
  return throttled
}

export function useThrottledValue(value, limit = 100) {
  const [throttledValue, setThrottledValue] = useState(value)
  const inThrottle = useRef(false)
  const lastValue = useRef(value)
  
  useEffect(() => {
    if (!inThrottle.current) {
      setThrottledValue(value)
      lastValue.current = value
      inThrottle.current = true
      
      const timeout = setTimeout(() => {
        inThrottle.current = false
        if (lastValue.current !== value) {
          setThrottledValue(lastValue.current)
        }
      }, limit)
      
      return () => clearTimeout(timeout)
    } else {
      lastValue.current = value
    }
  }, [value, limit])
  
  return throttledValue
}

export function useMemoize(fn) {
  const cacheRef = useRef(new Map())
  
  return useCallback((...args) => {
    const key = JSON.stringify(args)
    if (cacheRef.current.has(key)) {
      return cacheRef.current.get(key)
    }
    const result = fn(...args)
    cacheRef.current.set(key, result)
    return result
  }, [fn])
}

export function useVirtualList({ items, itemHeight, containerHeight, overscan = 5 }) {
  const containerRef = useRef(null)
  const [scrollTop, setScrollTop] = useState(0)
  
  const totalHeight = useMemo(() => {
    return items.length * itemHeight
  }, [items.length, itemHeight])
  
  const { startIndex, endIndex, visibleItems, offsetY } = useMemo(() => {
    if (!containerHeight || itemHeight <= 0) {
      return {
        startIndex: 0,
        endIndex: items.length - 1,
        visibleItems: items,
        offsetY: 0
      }
    }
    
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const visibleCount = Math.ceil(containerHeight / itemHeight) + 2 * overscan
    const endIndex = Math.min(items.length - 1, startIndex + visibleCount)
    const visibleItems = items.slice(startIndex, endIndex + 1)
    const offsetY = startIndex * itemHeight
    
    return { startIndex, endIndex, visibleItems, offsetY }
  }, [items, itemHeight, containerHeight, scrollTop, overscan])
  
  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop)
  }, [])
  
  const scrollToIndex = useCallback((index, behavior = 'smooth') => {
    if (containerRef.current) {
      const targetScrollTop = index * itemHeight
      containerRef.current.scrollTo({
        top: targetScrollTop,
        behavior
      })
    }
  }, [itemHeight])
  
  return {
    containerRef,
    handleScroll,
    scrollToIndex,
    totalHeight,
    visibleItems,
    offsetY,
    startIndex,
    endIndex
  }
}

export function useEventListener(elementRef, eventName, handler, options = {}) {
  const savedHandler = useRef()
  
  useEffect(() => {
    savedHandler.current = handler
  }, [handler])
  
  useEffect(() => {
    const element = elementRef?.current || elementRef
    if (!element || !element.addEventListener) return
    
    const eventListener = (event) => savedHandler.current?.(event)
    element.addEventListener(eventName, eventListener, options)
    
    return () => {
      element.removeEventListener(eventName, eventListener, options)
    }
  }, [elementRef, eventName, options])
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error('Error reading localStorage:', error)
      return initialValue
    }
  })
  
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error('Error setting localStorage:', error)
    }
  }, [key, storedValue])
  
  return [storedValue, setValue]
}

export function usePrevious(value) {
  const ref = useRef()
  
  useEffect(() => {
    ref.current = value
  }, [value])
  
  return ref.current
}

export function useDeepCompareMemo(value) {
  const ref = useRef()
  const previous = ref.current
  
  if (JSON.stringify(previous) !== JSON.stringify(value)) {
    ref.current = value
  }
  
  return ref.current
}
