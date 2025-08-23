'use client'

import { useState } from 'react'
import { ExternalLink, FileText, Coins, TrendingUp, TrendingDown } from 'lucide-react'

interface Transaction {
  id: string
  type: 'swap' | 'hedge' | 'rebalance'
  fromToken: string
  toToken: string
  fromAmount: string
  toAmount: string
  price: string
  timestamp: string
  status: 'completed' | 'failed' | 'pending'
  gasFee: string
  nftReceipt?: string
  strategy: string
}

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'swap',
      fromToken: 'ETH',
      toToken: 'USDC',
      fromAmount: '0.5',
      toAmount: '1000',
      price: '2000',
      timestamp: '2024-01-15 14:30:00',
      status: 'completed',
      gasFee: '0.002',
      nftReceipt: 'ipfs://QmX...abc123',
      strategy: '자동 헤징'
    },
    {
      id: '2',
      type: 'hedge',
      fromToken: 'WBTC',
      toToken: 'USDC',
      fromAmount: '0.01',
      toAmount: '300',
      timestamp: '2024-01-14 16:45:00',
      status: 'completed',
      gasFee: '0.0015',
      nftReceipt: 'ipfs://QmY...def456',
      strategy: '리스크 관리'
    },
    {
      id: '3',
      type: 'rebalance',
      fromToken: 'LINK',
      toToken: 'ETH',
      fromAmount: '50',
      toAmount: '0.25',
      timestamp: '2024-01-13 11:20:00',
      status: 'completed',
      gasFee: '0.003',
      nftReceipt: 'ipfs://QmZ...ghi789',
      strategy: '포트폴리오 리밸런싱'
    },
    {
      id: '4',
      type: 'swap',
      fromToken: 'USDC',
      toToken: 'ETH',
      fromAmount: '500',
      toAmount: '0.25',
      timestamp: '2024-01-12 09:15:00',
      status: 'failed',
      gasFee: '0.001',
      strategy: 'DCA'
    }
  ])

  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'swap':
        return <Coins className="h-5 w-5 text-blue-500" />
      case 'hedge':
        return <TrendingUp className="h-5 w-5 text-green-500" />
      case 'rebalance':
        return <TrendingDown className="h-5 w-5 text-purple-500" />
      default:
        return <Coins className="h-5 w-5 text-gray-500" />
    }
  }

  const getTypeText = (type: Transaction['type']) => {
    switch (type) {
      case 'swap':
        return '스왑'
      case 'hedge':
        return '헤징'
      case 'rebalance':
        return '리밸런싱'
      default:
        return '알 수 없음'
    }
  }

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return '완료'
      case 'failed':
        return '실패'
      case 'pending':
        return '처리 중'
      default:
        return '알 수 없음'
    }
  }

  const filteredTransactions = transactions.filter(transaction => {
    if (filterType !== 'all' && transaction.type !== filterType) return false
    if (filterStatus !== 'all' && transaction.status !== filterStatus) return false
    return true
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('ko-KR')
  }

  const openNFTReceipt = (nftReceipt: string) => {
    // In a real app, this would open the NFT receipt
    window.open(`https://ipfs.io/ipfs/${nftReceipt.split('ipfs://')[1]}`, '_blank')
  }

  return (
    <div className="space-y-6">
      {/* 필터 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">필터</h3>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">거래 유형</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">모든 유형</option>
              <option value="swap">스왑</option>
              <option value="hedge">헤징</option>
              <option value="rebalance">리밸런싱</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">상태</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">모든 상태</option>
              <option value="completed">완료</option>
              <option value="failed">실패</option>
              <option value="pending">처리 중</option>
            </select>
          </div>
        </div>
      </div>

      {/* 거래 목록 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">거래 내역</h3>
        
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">해당 조건의 거래 내역이 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getTypeIcon(transaction.type)}
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {getTypeText(transaction.type)}
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(transaction.status)}`}>
                          {getStatusText(transaction.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{transaction.strategy}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm text-gray-500">{formatDate(transaction.timestamp)}</p>
                    <p className="text-xs text-gray-400">가스비: {transaction.gasFee} ETH</p>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">From</p>
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.fromAmount} {transaction.fromToken}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">To</p>
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.toAmount} {transaction.toToken}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">가격</p>
                    <p className="text-sm font-medium text-gray-900">
                      ${transaction.price || 'N/A'}
                    </p>
                  </div>
                </div>
                
                {transaction.nftReceipt && (
                  <div className="mt-4 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-900">NFT 영수증</span>
                    </div>
                    <button
                      onClick={() => openNFTReceipt(transaction.nftReceipt!)}
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      <span>보기</span>
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Coins className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 거래 수</p>
              <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">성공률</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round((transactions.filter(t => t.status === 'completed').length / transactions.length) * 100)}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">NFT 영수증</p>
              <p className="text-2xl font-bold text-gray-900">
                {transactions.filter(t => t.nftReceipt).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Coins className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">총 가스비</p>
              <p className="text-2xl font-bold text-gray-900">
                {transactions.reduce((sum, t) => sum + parseFloat(t.gasFee), 0).toFixed(3)} ETH
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
