import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const TimePeriodChart = ({ data = [], onPeriodClick, selectedPeriod }) => {
  const { periods, accidentData, congestionData, totalData } = useMemo(() => {
    const periods = data.map(item => item.period.split(' ')[0])
    const accidentData = data.map(item => item.accidents)
    const congestionData = data.map(item => item.congestions)
    const totalData = data.map(item => item.total)
    return { periods, accidentData, congestionData, totalData }
  }, [data])

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const period = data[params[0].dataIndex]?.period || params[0].name
        const total = totalData[params[0].dataIndex]
        const accidents = accidentData[params[0].dataIndex]
        const congestions = congestionData[params[0].dataIndex]
        return `${period}<br/>总事件数: ${total}<br/>事故: ${accidents}<br/>拥堵: ${congestions}`
      }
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
      data: periods,
      axisLabel: {
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      name: '事件数'
    },
    series: [
      {
        name: '事故',
        type: 'bar',
        data: accidentData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#ef4444' },
              { offset: 1, color: '#dc2626' }
            ]
          },
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '拥堵',
        type: 'bar',
        data: congestionData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#f59e0b' },
              { offset: 1, color: '#d97706' }
            ]
          },
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onPeriodClick) {
        const periodData = data[params.dataIndex]
        onPeriodClick(periodData.period_key, params.dataIndex)
      }
    }
  }

  if (periods.length === 0) {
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

export default TimePeriodChart
