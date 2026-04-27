import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const EventTrendChart = ({ events = [], onDateClick, selectedDate }) => {
  const { dates, accidentData, congestionData } = useMemo(() => {
    const dateMap = {}
    
    events.forEach(event => {
      const date = new Date(event.time).toLocaleDateString('zh-CN')
      if (!dateMap[date]) {
        dateMap[date] = { accidents: 0, congestions: 0 }
      }
      if (event.type === '事故') {
        dateMap[date].accidents++
      } else {
        dateMap[date].congestions++
      }
    })

    const sortedDates = Object.keys(dateMap).sort((a, b) => 
      new Date(a.split('/').join('-')) - new Date(b.split('/').join('-'))
    )

    return {
      dates: sortedDates,
      accidentData: sortedDates.map(date => dateMap[date].accidents),
      congestionData: sortedDates.map(date => dateMap[date].congestions)
    }
  }, [events])

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>{a0}: {c0}<br/>{a1}: {c1}'
    },
    legend: {
      data: ['事故', '拥堵'],
      bottom: 0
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
      boundaryGap: false,
      data: dates,
      axisLabel: {
        rotate: 45,
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      name: '事件数'
    },
    series: [
      {
        name: '事故',
        type: 'line',
        smooth: true,
        data: accidentData.map((value, index) => ({
          value,
          itemStyle: {
            color: dates[index] === selectedDate ? '#ef4444' : '#ef4444',
            shadowBlur: dates[index] === selectedDate ? 15 : 0,
            shadowColor: dates[index] === selectedDate ? 'rgba(239, 68, 68, 0.5)' : 'transparent'
          }
        })),
        itemStyle: { color: '#ef4444' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(239, 68, 68, 0.3)' },
              { offset: 1, color: 'rgba(239, 68, 68, 0.05)' }
            ]
          }
        }
      },
      {
        name: '拥堵',
        type: 'line',
        smooth: true,
        data: congestionData.map((value, index) => ({
          value,
          itemStyle: {
            color: dates[index] === selectedDate ? '#f59e0b' : '#f59e0b',
            shadowBlur: dates[index] === selectedDate ? 15 : 0,
            shadowColor: dates[index] === selectedDate ? 'rgba(245, 158, 11, 0.5)' : 'transparent'
          }
        })),
        itemStyle: { color: '#f59e0b' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.05)' }
            ]
          }
        }
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onDateClick) {
        const date = params.name
        if (selectedDate === date) {
          onDateClick(null)
        } else {
          onDateClick(date)
        }
      }
    }
  }

  if (dates.length === 0) {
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

export default EventTrendChart
