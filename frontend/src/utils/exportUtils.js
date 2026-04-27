export const exportToCSV = (events, filename = 'traffic-events.csv') => {
  if (!events || events.length === 0) {
    alert('没有可导出的数据')
    return
  }

  const headers = [
    'ID',
    '事件类型',
    '严重程度',
    '城市',
    '位置名称',
    '纬度',
    '经度',
    '发生时间',
    '描述'
  ]

  const rows = events.map(event => [
    event.id,
    event.type,
    event.severity,
    event.city || '',
    event.location_name || '',
    event.location_lat,
    event.location_lng,
    new Date(event.time).toLocaleString('zh-CN'),
    event.description || ''
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => {
      const cellStr = String(cell)
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"
      }
      return cellStr
    }).join(','))
  ].join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const exportStatsToCSV = (statsData, type, filename) => {
  if (!statsData || statsData.length === 0) {
    alert('没有可导出的数据')
    return
  }

  let headers = []
  let rows = []

  switch (type) {
    case 'monthly':
      headers = ['月份', '总事件数', '事故数', '拥堵数']
      rows = statsData.map(item => [
        item.month,
        item.total,
        item.accidents,
        item.congestions
      ])
      break
    case 'timePeriod':
      headers = ['时间段', '总事件数', '事故数', '拥堵数']
      rows = statsData.map(item => [
        item.period,
        item.total,
        item.accidents,
        item.congestions
      ])
      break
    case 'region':
      headers = ['区域', '总事件数', '事故数', '拥堵数', '低严重', '中严重', '高严重', '事故占比%']
      rows = statsData.map(item => [
        item.region,
        item.total,
        item.accidents,
        item.congestions,
        item.low_severity,
        item.medium_severity,
        item.high_severity,
        item.accident_rate
      ])
      break
    case 'hourly':
      headers = ['小时', '总事件数', '事故数', '拥堵数']
      rows = statsData.map(item => [
        item.hour_label,
        item.total,
        item.accidents,
        item.congestions
      ])
      break
    default:
      return
  }

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => {
      const cellStr = String(cell)
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`
      }
      return cellStr
    }).join(','))
  ].join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename || `${type}-stats.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
