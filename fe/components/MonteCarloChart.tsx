'use client'

import { useState, useEffect, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface PriceData {
  date: string
  price: number
}

interface SimulationPath {
  date: string
  price: number
}

export default function MonteCarloChart() {
  const [historicalData, setHistoricalData] = useState<PriceData[]>([])
  const [simulationPaths, setSimulationPaths] = useState<SimulationPath[][]>([])
  const [averagePath, setAveragePath] = useState<PriceData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Mock historical ETH/USD data (last 30 days)
  const generateHistoricalData = (): PriceData[] => {
    const data: PriceData[] = []
    const startPrice = 2000 // Starting price
    const volatility = 0.03 // Daily volatility
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      const randomChange = (Math.random() - 0.5) * 2 * volatility
      const price = startPrice * Math.exp(randomChange * i)
      
      data.push({
        date: date.toISOString().split('T')[0],
        price: Math.round(price * 100) / 100
      })
    }
    
    return data
  }

  // Monte Carlo simulation for future 30 days
  const runMonteCarloSimulation = (currentPrice: number, numSimulations: number = 500): SimulationPath[][] => {
    const paths: SimulationPath[][] = []
    const volatility = 0.03 // Daily volatility
    const drift = 0.0001 // Slight upward drift
    
    for (let sim = 0; sim < numSimulations; sim++) {
      const path: SimulationPath[] = []
      let price = currentPrice
      
      for (let day = 1; day <= 30; day++) {
        const date = new Date()
        date.setDate(date.getDate() + day)
        
        // Random walk with volatility
        const randomChange = (Math.random() - 0.5) * 2 * volatility + drift
        price = price * Math.exp(randomChange)
        
        path.push({
          date: date.toISOString().split('T')[0],
          price: Math.round(price * 100) / 100
        })
      }
      
      paths.push(path)
    }
    
    return paths
  }

  // Calculate average prediction path
  const calculateAveragePath = (paths: SimulationPath[][]): PriceData[] => {
    const averagePath: PriceData[] = []
    
    for (let day = 0; day < 30; day++) {
      const sum = paths.reduce((acc, path) => acc + path[day].price, 0)
      const average = sum / paths.length
      
      averagePath.push({
        date: paths[0][day].date,
        price: Math.round(average * 100) / 100
      })
    }
    
    return averagePath
  }

  useEffect(() => {
    const initializeData = () => {
      setIsLoading(true)
      
      // Generate historical data
      const histData = generateHistoricalData()
      setHistoricalData(histData)
      
      // Get current price for simulation
      const currentPrice = histData[histData.length - 1].price
      
      // Run Monte Carlo simulation
      const simPaths = runMonteCarloSimulation(currentPrice, 500)
      setSimulationPaths(simPaths)
      
      // Calculate average path
      const avgPath = calculateAveragePath(simPaths)
      setAveragePath(avgPath)
      
      setIsLoading(false)
    }

    initializeData()
  }, [])

  // Combine historical and future data for chart
  const chartData = useMemo(() => {
    if (historicalData.length === 0 || averagePath.length === 0) return []
    
    const combined = [
      ...historicalData.map(item => ({
        ...item,
        type: 'historical',
        historical: item.price,
        average: null,
        simulations: null
      })),
      ...averagePath.map(item => ({
        ...item,
        type: 'future',
        historical: null,
        average: item.price,
        simulations: null
      }))
    ]
    
    return combined
  }, [historicalData, averagePath])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">시뮬레이션 계산 중...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Chart Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
            <span className="text-sm text-gray-600">과거 가격</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-600">평균 예측</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
            <span className="text-sm text-gray-600">시뮬레이션 경로</span>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          {simulationPaths.length}개 시뮬레이션 • 30일 예측
        </div>
      </div>

      {/* Chart */}
      <div className="h-96 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(value) => {
                const date = new Date(value)
                return `${date.getMonth() + 1}/${date.getDate()}`
              }}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                      <p className="font-medium text-gray-900">{label}</p>
                      {payload.map((entry: any, index: number) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                          {entry.name}: ${entry.value}
                        </p>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
            
            {/* Historical prices */}
            <Line
              type="monotone"
              dataKey="historical"
              stroke="#2563eb"
              strokeWidth={3}
              dot={false}
              name="과거 가격"
            />
            
            {/* Average prediction */}
            <Line
              type="monotone"
              dataKey="average"
              stroke="#ef4444"
              strokeWidth={3}
              dot={false}
              name="평균 예측"
            />
            
            {/* Individual simulation paths (light lines) */}
            {simulationPaths.slice(0, 50).map((path, index) => (
              <Line
                key={index}
                type="monotone"
                data={path}
                dataKey="price"
                stroke="#d1d5db"
                strokeWidth={0.5}
                dot={false}
                name={`시뮬레이션 ${index + 1}`}
                hide={true}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900">현재 가격</h3>
          <p className="text-2xl font-bold text-blue-900">
            ${historicalData[historicalData.length - 1]?.price}
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-green-900">30일 후 예상 가격</h3>
          <p className="text-2xl font-bold text-green-900">
            ${averagePath[averagePath.length - 1]?.price}
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-purple-900">예상 변동성</h3>
          <p className="text-2xl font-bold text-purple-900">
            ±{Math.round((0.03 * Math.sqrt(30) * 100))}%
          </p>
        </div>
      </div>
    </div>
  )
}
