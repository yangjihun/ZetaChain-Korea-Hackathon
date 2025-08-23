'use client'

import { useState, useEffect } from 'react'
import { RefreshCw, ExternalLink, Clock, ArrowUpRight, ArrowDownLeft, AlertTriangle } from 'lucide-react'
import { apiClient } from '../utils/api'

interface Transaction {
  hash: string
  from: string
  to: string
  value: number | string
  block_number: string | number
  timestamp: number
  type: 'in' | 'out'
  network: string
  status: string
}

interface TransactionHistoryProps {
  walletAddress: string
}

export default function TransactionHistory({ walletAddress }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const loadTransactions = async () => {
    if (!walletAddress) return
    
    try {
      setLoading(true)
      setError(null)
      
      const txData = await apiClient.getRecentTransactions(walletAddress, 50)
      setTransactions(txData)
      setLastUpdate(new Date())
      
    } catch (err: any) {
      setError(err.message || '트랜잭션 로딩 실패')
      console.error('Transaction loading failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (walletAddress) {
      loadTransactions()
    }
  }, [walletAddress])

  const formatAddress = (address: string) => {
    if (!address) return 'Unknown'
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatValue = (value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value
    if (isNaN(numValue)) return '0'
    
    if (numValue < 0.001) return numValue.toFixed(6)
    if (numValue < 1) return numValue.toFixed(4)
    if (numValue < 1000) return numValue.toFixed(2)
    return numValue.toFixed(2)
  }

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return '방금 전'
    if (diffMins < 60) return `${diffMins}분 전`
    if (diffHours < 24) return `${diffHours}시간 전`
    if (diffDays < 7) return `${diffDays}일 전`
    return date.toLocaleDateString()
  }

  const getNetworkColor = (network: string) => {
    switch (network.toLowerCase()) {
      case 'zetachain':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'ethereum':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (!walletAddress) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <AlertTriangle className="h-8 w-8 mx-auto text-yellow-400 mb-2" />
          <p className="text-gray-600">지갑을 연결해주세요</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Clock className="h-5 w-5 mr-2 text-blue-600" />
            거래 기록
          </h2>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              지갑: {formatAddress(walletAddress)}
            </div>
            
            <button
              onClick={loadTransactions}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? '로딩 중...' : '새로고침'}
            </button>
          </div>
        </div>

        <div className="text-xs text-gray-500">
          마지막 업데이트: {lastUpdate.toLocaleTimeString()}
        </div>
      </div>

      {/* 트랜잭션 목록 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          최근 트랜잭션 ({transactions.length}개)
        </h3>
        
        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">트랜잭션 로딩 중...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-8 w-8 mx-auto text-red-400 mb-2" />
            <p className="text-red-600">{error}</p>
            <button 
              onClick={loadTransactions}
              className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200"
            >
              다시 시도
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-8 w-8 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">아직 트랜잭션이 없습니다</p>
            <p className="text-sm text-gray-500">첫 거래를 시작해보세요!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx, index) => (
              <div 
                key={`${tx.hash}-${index}`}
                className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${
                      tx.type === 'in' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {tx.type === 'in' ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    
                    <div>
                      <div className="font-medium text-gray-900">
                        {tx.type === 'in' ? '입금' : '출금'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatTimestamp(tx.timestamp)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-gray-900">
                      {formatValue(tx.value)} {tx.network === 'ZetaChain' ? 'ZETA' : 'ETH'}
                    </div>
                    <div className="text-sm text-gray-500">
                      블록 #{tx.block_number}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">From:</span>
                    <div className="font-mono text-gray-900">
                      {formatAddress(tx.from)}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">To:</span>
                    <div className="font-mono text-gray-900">
                      {formatAddress(tx.to)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getNetworkColor(tx.network)}`}>
                      {tx.network}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(tx.status)}`}>
                      {tx.status === 'confirmed' ? '확인됨' : tx.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500 font-mono">
                      {tx.hash.slice(0, 8)}...{tx.hash.slice(-6)}
                    </span>
                    <button className="text-blue-600 hover:text-blue-800">
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 통계 정보 */}
      {transactions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">거래 통계</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="text-green-600 text-sm font-medium">총 입금</div>
              <div className="text-lg font-bold text-green-700">
                {formatValue(
                  transactions
                    .filter(tx => tx.type === 'in')
                    .reduce((sum, tx) => sum + (typeof tx.value === 'string' ? parseFloat(tx.value) : tx.value), 0)
                )}
              </div>
            </div>
            
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="text-red-600 text-sm font-medium">총 출금</div>
              <div className="text-lg font-bold text-red-700">
                {formatValue(
                  transactions
                    .filter(tx => tx.type === 'out')
                    .reduce((sum, tx) => sum + (typeof tx.value === 'string' ? parseFloat(tx.value) : tx.value), 0)
                )}
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="text-blue-600 text-sm font-medium">ZetaChain 거래</div>
              <div className="text-lg font-bold text-blue-700">
                {transactions.filter(tx => tx.network === 'ZetaChain').length}
              </div>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <div className="text-purple-600 text-sm font-medium">이더리움 거래</div>
              <div className="text-lg font-bold text-purple-700">
                {transactions.filter(tx => tx.network === 'Ethereum').length}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
