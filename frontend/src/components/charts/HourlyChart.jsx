import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const HourlyChart = ({ events = [], onHourClick, selectedHour }) => {
  const { hours, data } = useMemo(() => {
    const hourCounts = Array(24).fill(0)
    
    events.forEach(event => {
      const hour = new Date(event.time).getHours()
      hourCounts[hour]++
    })

    return {
      hours: Array.from({ length: 24 }, (_, i) => `${i}:00`),
      data: hourCounts
    }
  }, [events])

  const maxValue = Math.max(...data, 1)

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>事件数: {c}'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: hours,
      axisLabel: {
        rotate: 45,
        fontSize: 10,
        interval: 2
      }
    },
    yAxis: {
      type: 'value',
      name: '事件数',
      max: maxValue + 1
    },
    series: [
      {
        name: '事件数',
        type: 'bar',
        data: data.map((value, index) => ({
          value,
          itemStyle: {
            color: selectedHour === index ? '#ef4444' : {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#60a5fa' }
              ]
            },
            shadowBlur: selectedHour === index ? 15 : 0,
            shadowColor: selectedHour === index ? 'rgba(239, 68, 68, 0.5)' : 'transparent'
          }
        })),
        itemStyle: {
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onHourClick) {
        const hour = params.dataIndex
        if (selectedHour === hour) {
          onHourClick(null)
        } else {
          onHourClick(hour)
        }
      }
    }
  }

  const total = data.reduce((a, b) => a + b, 0)
  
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

export default HourlyChart
