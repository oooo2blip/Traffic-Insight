export function filterEventsByTimeRange(events, startTime, endTime) {
  if (!events || !startTime || !endTime) return events || []
  
  const start = new Date(startTime).getTime()
  const end = new Date(endTime).getTime()
  
  if (isNaN(start) || isNaN(end)) return events
  
  return events.filter(event => {
    const eventTime = new Date(event.time).getTime()
    return eventTime >= start && eventTime <= end
  })
}

export function getTimeRangeFromFilters(currentTime, filters = {}, windowMinutes = 30) {
  if (!currentTime) return null
  
  const baseTime = new Date(currentTime).getTime()
  const windowMs = windowMinutes * 60 * 1000
  
  return {
    start: new Date(baseTime - windowMs),
    end: new Date(baseTime + windowMs)
  }
}

export function groupEventsByDate(events) {
  if (!events || events.length === 0) return {}
  
  const groups = {}
  events.forEach(event => {
    const date = new Date(event.time).toLocaleDateString('zh-CN')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(event)
  })
  
  return groups
}

export function groupEventsByHour(events) {
  if (!events || events.length === 0) return {}
  
  const groups = {}
  events.forEach(event => {
    const hour = new Date(event.time).getHours()
    if (!groups[hour]) {
      groups[hour] = []
    }
    groups[hour].push(event)
  })
  
  return groups
}

export function calculateEventStats(events) {
  if (!events || events.length === 0) {
    return {
      total: 0,
      accidents: 0,
      congestions: 0,
      highSeverity: 0,
      mediumSeverity: 0,
      lowSeverity: 0
    }
  }
  
  return events.reduce((stats, event) => {
    stats.total++
    if (event.type === '事故') stats.accidents++
    if (event.type === '拥堵') stats.congestions++
    if (event.severity === '高') stats.highSeverity++
    if (event.severity === '中') stats.mediumSeverity++
    if (event.severity === '低') stats.lowSeverity++
    return stats
  }, {
    total: 0,
    accidents: 0,
    congestions: 0,
    highSeverity: 0,
    mediumSeverity: 0,
    lowSeverity: 0
  })
}

export const HAVERSINE_RADIUS = 6371

export function haversineDistance(lat1, lng1, lat2, lng2) {
  const toRad = (degree) => degree * Math.PI / 180
  
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
  return HAVERSINE_RADIUS * c
}

export function clusterEvents(events, radiusKm = 0.5) {
  if (!events || events.length === 0) return []
  
  const clusters = []
  const visited = new Set()
  
  for (let i = 0; i < events.length; i++) {
    if (visited.has(i)) continue
    
    const event = events[i]
    const cluster = {
      id: `cluster_${clusters.length}`,
      center: { lat: event.location_lat, lng: event.location_lng },
      events: [event],
      severity: event.severity,
      totalSeverity: getSeverityWeight(event.severity)
    }
    
    visited.add(i)
    
    for (let j = i + 1; j < events.length; j++) {
      if (visited.has(j)) continue
      
      const other = events[j]
      const distance = haversineDistance(
        event.location_lat, event.location_lng,
        other.location_lat, other.location_lng
      )
      
      if (distance <= radiusKm) {
        cluster.events.push(other)
        cluster.totalSeverity += getSeverityWeight(other.severity)
        visited.add(j)
      }
    }
    
    if (cluster.events.length > 1) {
      const totalLat = cluster.events.reduce((sum, e) => sum + e.location_lat, 0)
      const totalLng = cluster.events.reduce((sum, e) => sum + e.location_lng, 0)
      cluster.center = {
        lat: totalLat / cluster.events.length,
        lng: totalLng / cluster.events.length
      }
      cluster.severity = calculateAggregatedSeverity(cluster.events)
    }
    
    clusters.push(cluster)
  }
  
  return clusters
}

function getSeverityWeight(severity) {
  switch (severity) {
    case '高': return 3
    case '中': return 2
    case '低': return 1
    default: return 1
  }
}

function calculateAggregatedSeverity(events) {
  if (!events || events.length === 0) return '低'
  
  const weights = events.map(e => getSeverityWeight(e.severity))
  const avgWeight = weights.reduce((a, b) => a + b, 0) / weights.length
  
  if (avgWeight >= 2.5) return '高'
  if (avgWeight >= 1.5) return '中'
  return '低'
}

export function prepareHeatmapData(events, mode = 'density') {
  if (!events || events.length === 0) return []
  
  if (mode === 'density') {
    return events.map(event => ({
      lat: event.location_lat,
      lng: event.location_lng,
      weight: 1
    }))
  } else {
    return events.map(event => ({
      lat: event.location_lat,
      lng: event.location_lng,
      weight: getSeverityWeight(event.severity)
    }))
  }
}

export function groupEventsByGrid(events, gridSize = 100) {
  if (!events || events.length === 0) return {}
  
  const grid = {}
  const toGridKey = (lat, lng) => {
    const gridLat = Math.floor(lat * gridSize)
    const gridLng = Math.floor(lng * gridSize)
    return `${gridLat}_${gridLng}`
  }
  
  events.forEach(event => {
    const key = toGridKey(event.location_lat, event.location_lng)
    if (!grid[key]) {
      grid[key] = {
        events: [],
        center: { lat: event.location_lat, lng: event.location_lng }
      }
    }
    grid[key].events.push(event)
  })
  
  Object.values(grid).forEach(cell => {
    if (cell.events.length > 1) {
      const totalLat = cell.events.reduce((sum, e) => sum + e.location_lat, 0)
      const totalLng = cell.events.reduce((sum, e) => sum + e.location_lng, 0)
      cell.center = {
        lat: totalLat / cell.events.length,
        lng: totalLng / cell.events.length
      }
    }
  })
  
  return grid
}

export function getTimeRangeBounds(events) {
  if (!events || events.length === 0) return null
  
  const times = events.map(e => new Date(e.time).getTime()).filter(t => !isNaN(t))
  if (times.length === 0) return null
  
  return {
    min: new Date(Math.min(...times)),
    max: new Date(Math.max(...times))
  }
}

export function debounce(fn, delay = 300) {
  let timer = null
  
  return function (...args) {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

export function throttle(fn, limit = 100) {
  let inThrottle = false
  
  return function (...args) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

export function memoize(fn, keyFn = JSON.stringify) {
  const cache = new Map()
  
  return function (...args) {
    const key = keyFn(args)
    if (cache.has(key)) {
      return cache.get(key)
    }
    const result = fn.apply(this, args)
    cache.set(key, result)
    return result
  }
}

export function groupEventsByCity(events) {
  if (!events || events.length === 0) return []
  
  const cityMap = {}
  
  events.forEach(event => {
    const city = event.city || '未知'
    if (!cityMap[city]) {
      cityMap[city] = {
        name: city,
        count: 0,
        accidents: 0,
        congestions: 0,
        highSeverity: 0
      }
    }
    cityMap[city].count++
    if (event.type === '事故') cityMap[city].accidents++
    if (event.type === '拥堵') cityMap[city].congestions++
    if (event.severity === '高') cityMap[city].highSeverity++
  })
  
  return Object.values(cityMap).sort((a, b) => b.count - a.count)
}
