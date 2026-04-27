import React from 'react'
import ReactECharts from 'echarts-for-react'

const EventTypeChart = ({ events = [], onTypeClick, selectedType }) => {
  const accidentCount = events.filter(e => e.type === '事故').length
  const congestionCount = events.filter(e => e.type === '拥堵').length
  const total = accidentCount + congestionCount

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
        name: '事件类型',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}: {c}'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: [
          { 
            value: accidentCount, 
            name: '事故',
            itemStyle: { 
              color: '#ef4444',
              shadowBlur: selectedType === '事故' ? 20 : 0,
              shadowColor: 'rgba(239, 68, 68, 0.5)'
            }
          },
          { 
            value: congestionCount, 
            name: '拥堵',
            itemStyle: { 
              color: '#f59e0b',
              shadowBlur: selectedType === '拥堵' ? 20 : 0,
              shadowColor: 'rgba(245, 158, 11, 0.5)'
            }
          }
        ]
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onTypeClick) {
        const type = params.name
        if (selectedType === type) {
          onTypeClick(null)
        } else {
          onTypeClick(type)
        }
      }
    }
  }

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

export default EventTypeChart
