'use client'

import { useState } from 'react'
import { Plus, AlertCircle } from 'lucide-react'

interface OrderFormData {
  token: string
  action: 'buy' | 'sell'
  amount: string
  triggerPrice: string
  stopLoss: string
  takeProfit: string
  strategy: string
}

export default function OrderForm() {
  const [formData, setFormData] = useState<OrderFormData>({
    token: 'ETH',
    action: 'buy',
    amount: '',
    triggerPrice: '',
    stopLoss: '',
    takeProfit: '',
    strategy: 'auto-hedge'
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const tokens = [
    { symbol: 'ETH', name: 'Ethereum' },
    { symbol: 'USDC', name: 'USD Coin' },
    { symbol: 'WBTC', name: 'Wrapped Bitcoin' },
    { symbol: 'LINK', name: 'Chainlink' },
  ]

  const strategies = [
    { id: 'auto-hedge', name: '자동 헤징', description: '가격 변동에 따른 자동 포트폴리오 조정' },
    { id: 'dca', name: 'DCA (Dollar Cost Averaging)', description: '정기적인 분할 매수' },
    { id: 'momentum', name: '모멘텀 트레이딩', description: '가격 모멘텀을 활용한 거래' },
  ]

  const handleInputChange = (field: keyof OrderFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setIsSubmitting(false)
    alert('주문이 성공적으로 설정되었습니다!')
    
    // Reset form
    setFormData({
      token: 'ETH',
      action: 'buy',
      amount: '',
      triggerPrice: '',
      stopLoss: '',
      takeProfit: '',
      strategy: 'auto-hedge'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">새로운 조건부 주문</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 기본 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              토큰 선택
            </label>
            <select
              value={formData.token}
              onChange={(e) => handleInputChange('token', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {tokens.map((token) => (
                <option key={token.symbol} value={token.symbol}>
                  {token.symbol} - {token.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              거래 유형
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="action"
                  value="buy"
                  checked={formData.action === 'buy'}
                  onChange={(e) => handleInputChange('action', e.target.value)}
                  className="mr-2 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">매수</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="action"
                  value="sell"
                  checked={formData.action === 'sell'}
                  onChange={(e) => handleInputChange('action', e.target.value)}
                  className="mr-2 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">매도</span>
              </label>
            </div>
          </div>
        </div>

        {/* 거래량 및 가격 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              거래량
            </label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              트리거 가격
            </label>
            <input
              type="number"
              value={formData.triggerPrice}
              onChange={(e) => handleInputChange('triggerPrice', e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              전략
            </label>
            <select
              value={formData.strategy}
              onChange={(e) => handleInputChange('strategy', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {strategies.map((strategy) => (
                <option key={strategy.id} value={strategy.id}>
                  {strategy.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 손절 및 익절 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              손절가 (선택사항)
            </label>
            <input
              type="number"
              value={formData.stopLoss}
              onChange={(e) => handleInputChange('stopLoss', e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              익절가 (선택사항)
            </label>
            <input
              type="number"
              value={formData.takeProfit}
              onChange={(e) => handleInputChange('takeProfit', e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* 전략 설명 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">
                {strategies.find(s => s.id === formData.strategy)?.name}
              </h3>
              <p className="text-sm text-blue-700 mt-1">
                {strategies.find(s => s.id === formData.strategy)?.description}
              </p>
            </div>
          </div>
        </div>

        {/* 제출 버튼 */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-6 rounded-md transition-colors duration-200 flex items-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>처리 중...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>주문 설정</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
