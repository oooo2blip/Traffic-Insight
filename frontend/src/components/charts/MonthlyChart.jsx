import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const MonthlyChart = ({ data = [], onMonthClick, selectedMonth }) => {
  const { months, accidentData, congestionData, totalData } = useMemo(() => {
    const months = data.map(item => item.month)
    const accidentData = data.map(item => item.accidents)
    const congestionData = data.map(item => item.congestions)
    const totalData = data.map(item => item.total)
    return { months, accidentData, congestionData, totalData }
  }, [data])

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const month = params[0].name
        const total = totalData[params[0].dataIndex]
        const accidents = accidentData[params[0].dataIndex]
        const congestions = congestionData[params[0].dataIndex]
        return `${month}<br/>总事件数: ${total}<br/>事故: ${accidents}<br/>拥堵: ${congestions}`
      }
    },
    legend: {
      data: ['事故', '拥堵', '总计'],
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
      data: months,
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
        type: 'bar',
        stack: 'total',
        data: accidentData,
        itemStyle: { color: '#ef4444' }
      },
      {
        name: '拥堵',
        type: 'bar',
        stack: 'total',
        data: congestionData,
        itemStyle: { color: '#f59e0b' }
      },
      {
        name: '总计',
        type: 'line',
        data: totalData,
        itemStyle: { color: '#3b82f6' },
        lineStyle: { width: 2 },
        symbol: 'circle',
        symbolSize: 6
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onMonthClick) {
        onMonthClick(params.name, params.dataIndex)
      }
    }
  }

  if (months.length === 0) {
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

export default MonthlyChart
