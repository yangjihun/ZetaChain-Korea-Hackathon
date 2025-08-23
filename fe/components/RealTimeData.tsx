'use client'

import { useState, useEffect } from 'react'
import { RefreshCw, ExternalLink, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { apiClient } from '../utils/api'

interface ZetaChainStatus {
  connected: boolean
  latest_block: number
  chain_id: number
  rpc_url: string
  network: string
  status: string
  error?: string
}

interface TokenPrice {
  symbol: string
  name: string
  current_price_usd: number
  price_change_24h: number
  market_cap: number
  volume_24h: number
  last_updated: string
}

interface MarketOverview {
  market_stats: {
    total_market_cap_usd: number
    total_volume_24h_usd: number
    market_cap_change_percentage_24h_usd: number
    active_cryptocurrencies: number
  }
  top_coins: Array<{
    rank: number
    symbol: string
    name: string
    current_price: number
    market_cap: number
    price_change_24h: number
  }>
}

export default function RealTimeData() {
  const [zetaChainStatus, setZetaChainStatus] = useState<ZetaChainStatus | null>(null)
  const [tokenPrices, setTokenPrices] = useState<Record<string, TokenPrice>>({})
  const [marketOverview, setMarketOverview] = useState<MarketOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  // 지원하는 토큰들
  const supportedTokens = ['ZETA', 'BTC', 'ETH', 'USDC', 'WBTC', 'LINK']

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)

      // 병렬로 데이터 로딩
      const [statusData, pricesData, marketData] = await Promise.all([
        apiClient.getZetaChainStatus(),
        apiClient.getMultipleTokenPrices(supportedTokens),
        apiClient.getMarketOverview()
      ])

      setZetaChainStatus(statusData)
      setTokenPrices(pricesData)
      setMarketOverview(marketData)
      setLastUpdate(new Date())

    } catch (err: any) {
      setError(err.message || '데이터 로딩 실패')
      console.error('Real-time data loading failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    
    // 30초마다 자동 업데이트
    const interval = setInterval(loadData, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const formatNumber = (num: number, decimals: number = 2) => {
    if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B'
    if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M'
    if (num >= 1e3) return (num / 1e3).toFixed(decimals) + 'K'
    return num.toFixed(decimals)
  }

  const formatPrice = (price: number) => {
    if (price < 0.01) return price.toFixed(6)
    if (price < 1) return price.toFixed(4)
    if (price < 100) return price.toFixed(2)
    return price.toFixed(2)
  }

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600'
    if (change < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return '↗️'
    if (change < 0) return '↘️'
    return '→'
  }

  if (loading && !zetaChainStatus) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-2" />
          <p className="text-gray-600">실시간 데이터 로딩 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 실시간 토큰 가격 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <span className="mr-2">💰</span>
          실시간 토큰 가격
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {supportedTokens.map(symbol => {
            const token = tokenPrices[symbol]
            if (!token) return null
            
            return (
              <div key={symbol} className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{token.name}</h4>
                  <span className="text-sm text-gray-500">{symbol}</span>
                </div>
                
                <div className="text-2xl font-bold text-gray-900 mb-2">
                  ${formatPrice(token.current_price_usd)}
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-medium ${getPriceChangeColor(token.price_change_24h)}`}>
                    {getPriceChangeIcon(token.price_change_24h)} {token.price_change_24h.toFixed(2)}%
                  </span>
                  <span className="text-gray-500">24h</span>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                  <div className="flex justify-between">
                    <span>시가총액:</span>
                    <span>${formatNumber(token.market_cap)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>거래량:</span>
                    <span>${formatNumber(token.volume_24h)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 시장 개요 */}
      {marketOverview && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <span className="mr-2">📊</span>
            상위 10개 코인
          </h3>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">순위</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">코인</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가격</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">24h 변화</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">시가총액</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {marketOverview.top_coins.map((coin, index) => (
                  <tr key={coin.symbol} className="hover:bg-gray-50">
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">#{coin.rank}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900">{coin.name}</span>
                        <span className="ml-2 text-sm text-gray-500">({coin.symbol})</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${formatPrice(coin.current_price)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className={`text-sm font-medium ${getPriceChangeColor(coin.price_change_24h)}`}>
                        {getPriceChangeIcon(coin.price_change_24h)} {coin.price_change_24h.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                      ${formatNumber(coin.market_cap)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 데이터 상태 및 업데이트 */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="h-4 w-4 mr-2" />
            마지막 업데이트: {lastUpdate.toLocaleTimeString()}
          </div>
          
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? '업데이트 중...' : '새로고침'}
          </button>
        </div>
        
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-red-800 text-sm">
              <strong>오류:</strong> {error}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
