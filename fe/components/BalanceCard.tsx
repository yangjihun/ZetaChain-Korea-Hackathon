'use client'

import { TrendingUp, TrendingDown } from 'lucide-react'

interface BalanceCardProps {
  token: string
  symbol: string
  balance: string
  value: string
  change: string
  isPositive: boolean
  source?: string  // 데이터 소스 (Mock/Real/Demo)
}

export default function BalanceCard({ 
  token, 
  symbol, 
  balance, 
  value, 
  change, 
  isPositive,
  source 
}: BalanceCardProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-blue-600">{symbol}</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{token}</p>
            <p className="text-xs text-gray-500">{symbol}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">${value}</p>
          <div className="flex items-center">
            {isPositive ? (
              <TrendingUp className="h-3 w-3 text-green-500" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-500" />
            )}
            <span className={`ml-1 text-xs font-medium ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {change}
            </span>
          </div>
        </div>
      </div>
      
      <div className="border-t border-gray-200 pt-3">
        <p className="text-sm text-gray-600">
          잔액: <span className="font-medium text-gray-900">{balance}</span>
        </p>
        {source && (
          <div className="mt-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              source.includes('Mock') 
                ? 'bg-purple-100 text-purple-800' 
                : source.includes('Real') 
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {source}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
