import React from 'react'
import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'

const RegionChart = ({ data = [], onRegionClick, selectedRegion, showLimit = 10 }) => {
  const { regions, accidentData, congestionData, totalData } = useMemo(() => {
    const displayData = data.slice(0, showLimit)
    const regions = displayData.map(item => item.region)
    const accidentData = displayData.map(item => item.accidents)
    const congestionData = displayData.map(item => item.congestions)
    const totalData = displayData.map(item => item.total)
    return { regions, accidentData, congestionData, totalData }
  }, [data, showLimit])

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        const region = params[0].name
        const total = totalData[params[0].dataIndex]
        const accidents = accidentData[params[0].dataIndex]
        const congestions = congestionData[params[0].dataIndex]
        return `${region}<br/>总事件数: ${total}<br/>事故: ${accidents}<br/>拥堵: ${congestions}`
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
      type: 'value',
      name: '事件数'
    },
    yAxis: {
      type: 'category',
      data: regions,
      axisLabel: {
        fontSize: 10
      }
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
      }
    ]
  }

  const onEvents = {
    click: (params) => {
      if (onRegionClick) {
        const regionData = data.find(item => item.region === params.name)
        if (regionData) {
          onRegionClick(regionData.region, params.dataIndex)
        }
      }
    }
  }

  if (regions.length === 0) {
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

export default RegionChart
