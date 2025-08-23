'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import Navigation from '@/components/Navigation'
import TransactionHistory from '@/components/TransactionHistory'

export default function HistoryPage() {
  const { address, isConnected } = useAccount()

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">지갑을 연결해주세요</h1>
          <p className="text-gray-600">거래 기록을 보려면 MetaMask 지갑을 연결해야 합니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation address={address} onDisconnect={() => {}} currentView="history" onViewChange={() => {}} />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* 헤더 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">거래 기록</h1>
            <p className="text-gray-600">실행된 스왑과 NFT 영수증을 확인하세요</p>
          </div>

          {/* 거래 기록 */}
          <TransactionHistory />
        </div>
      </main>
    </div>
  )
}
