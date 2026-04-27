import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const SeverityChart = ({ events = [], onSeverityClick, selectedSeverity }) => {
  const { counts } = useMemo(() => {
    const severityMap = { '低': 0, '中': 0, '高': 0 }
    
    events.forEach(event => {
      if (severityMap.hasOwnProperty(event.severity)) {
        severityMap[event.severity]++
      }
    })

    return {
      counts: severityMap
    }
  }, [events])

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 0
    },
    series: [
      {
        name: '严重程度',
        type: 'pie',
        radius: '60%',
        center: ['50%', '40%'],
        data: [
          { 
            value: counts['低'], 
            name: '低',
            itemStyle: { 
              color: '#10b981',
              shadowBlur: selectedSeverity === '低' ? 20 : 0,
              shadowColor: 'rgba(16, 185, 129, 0.5)'
            }
          },
          { 
            value: counts['中'], 
            name: '中',
            itemStyle: { 
              color: '#f59e0b',
              shadowBlur: selectedSeverity === '中' ? 20 : 0,
              shadowColor: 'rgba(245, 158, 11, 0.5)'
            }
          },
          { 
            value: counts['高'], 
            name: '高',
            itemStyle: { 
              color: '#ef4444',
              shadowBlur: selectedSeverity === '高' ? 20 : 0,
              shadowColor: 'rgba(239, 68, 68, 0.5)'
            }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          show: true,
          formatter: '{b}: {c}'
        }
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onSeverityClick) {
        const severity = params.name
        if (selectedSeverity === severity) {
          onSeverityClick(null)
        } else {
          onSeverityClick(severity)
        }
      }
    }
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">暂无数据</p>
      </div>
    )
  }

  return (
    <div className="h-64">
      <ReactECharts 
        option={option} 
        style={{ height: '100%', width: '100%' }}
        onEvents={onEvents}
      />
    </div>
  )
}

export default SeverityChart
