'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Coins } from 'lucide-react'
import MonteCarloChart from './MonteCarloChart'
import BalanceCard from './BalanceCard'

export default function Dashboard() {
  const [balances, setBalances] = useState([
    { token: 'ETH', symbol: 'ETH', balance: '2.456', value: '4,912.00', change: '+5.2%', isPositive: true },
    { token: 'USDC', symbol: 'USDC', balance: '5,000.00', value: '5,000.00', change: '0.0%', isPositive: true },
    { token: 'WBTC', symbol: 'WBTC', balance: '0.125', value: '3,750.00', change: '-2.1%', isPositive: false },
    { token: 'LINK', symbol: 'LINK', balance: '150.00', value: '1,800.00', change: '+12.3%', isPositive: true },
  ])

  const [totalValue, setTotalValue] = useState('15,462.00')
  const [totalChange, setTotalChange] = useState('+3.8%')
  const [isTotalPositive, setIsTotalPositive] = useState(true)

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">대시보드</h1>
        <p className="text-gray-600">포트폴리오 현황과 시장 분석</p>
      </div>

      {/* 총 자산 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 자산</p>
              <p className="text-2xl font-bold text-gray-900">${totalValue}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center">
            {isTotalPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={`ml-2 text-sm font-medium ${
              isTotalPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {totalChange}
            </span>
            <span className="ml-2 text-sm text-gray-500">24시간</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Coins className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">활성 주문</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-500">자동 헤징 활성화</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">이번 달 수익</p>
              <p className="text-2xl font-bold text-gray-900">+$892</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-500">헤징 전략 성과</p>
        </div>
      </div>

      {/* 토큰 잔액 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">토큰 잔액</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {balances.map((balance) => (
            <BalanceCard key={balance.token} {...balance} />
          ))}
        </div>
      </div>

      {/* Monte Carlo 시뮬레이션 차트 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">ETH/USD 가격 예측 (Monte Carlo)</h2>
        <p className="text-sm text-gray-600 mb-6">
          500+ 시뮬레이션을 통한 향후 30일 가격 예측
        </p>
        <MonteCarloChart />
      </div>

      {/* 최근 활동 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">최근 활동</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">ETH 자동 매수 주문 실행</span>
            </div>
            <span className="text-sm text-gray-500">2시간 전</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">USDC 헤징 주문 설정</span>
            </div>
            <span className="text-sm text-gray-500">5시간 전</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-700">포트폴리오 리밸런싱 완료</span>
            </div>
            <span className="text-sm text-gray-500">1일 전</span>
          </div>
        </div>
      </div>
    </div>
  )
}
