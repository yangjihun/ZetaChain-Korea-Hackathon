'use client'

import { useState, useEffect } from 'react'
import { Settings, TrendingUp, Zap, Shield, DollarSign, Play, Activity } from 'lucide-react'
import DemoScenario from './DemoScenario'
import RiskManagement from './RiskManagement'
import ProcessFlow from './ProcessFlow'
import { apiClient, AllocationRequest, AllocationResult, handleApiError } from '../utils/api'

interface ChainConfig {
  id: string
  name: string
  symbol: string
  icon: string
  percentage: number
  minAllocation: number
  maxAllocation: number
  riskLevel: 'low' | 'medium' | 'high'
  apy: number
}

export default function AutoAllocation() {
  const [isConfiguring, setIsConfiguring] = useState(false)
  const [totalDeposit, setTotalDeposit] = useState('')
  const [isDepositing, setIsDepositing] = useState(false)
  const [depositProgress, setDepositProgress] = useState(0)
  const [showDemo, setShowDemo] = useState(false)
  const [activeTab, setActiveTab] = useState<'monitoring'>('monitoring')
  const [chainConfigs, setChainConfigs] = useState<ChainConfig[]>([
    {
      id: 'zetachain',
      name: 'ZetaChain',
      symbol: 'ZETA',
      icon: '🟣',
      percentage: 30,
      minAllocation: 10,
      maxAllocation: 50,
      riskLevel: 'medium',
      apy: 8.5
    },
    {
      id: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      icon: '⟠',
      percentage: 25,
      minAllocation: 15,
      maxAllocation: 40,
      riskLevel: 'low',
      apy: 5.2
    },
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      icon: '₿',
      percentage: 20,
      minAllocation: 10,
      maxAllocation: 35,
      riskLevel: 'low',
      apy: 4.8
    },
    {
      id: 'binance',
      name: 'BSC',
      symbol: 'BNB',
      icon: '🟡',
      percentage: 15,
      minAllocation: 5,
      maxAllocation: 30,
      riskLevel: 'medium',
      apy: 7.1
    },
    {
      id: 'polygon',
      name: 'Polygon',
      symbol: 'MATIC',
      icon: '🟣',
      percentage: 10,
      minAllocation: 5,
      maxAllocation: 25,
      riskLevel: 'high',
      apy: 12.3
    }
  ])

  const calculateAllocation = (percentage: number, total: number) => {
    return (percentage / 100) * total
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">🌐 멀티체인 리스크 관리</h1>
            <p className="text-purple-100">ZetaChain을 활용한 Monte Carlo + VaR 기반 리스크 관리</p>
          </div>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('monitoring')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'monitoring'
                  ? 'border-purple-500 text-purple-600 bg-purple-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Activity className="h-4 w-4 mr-2 inline" />
              실시간 리스크 관리
            </button>
          </nav>
        </div>
      </div>

      {/* 프로세스 플로우 */}
      <ProcessFlow />
      <RiskManagement />
    </div>
  )
}
