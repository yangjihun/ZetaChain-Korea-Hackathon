'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'
import Navigation from '@/components/Navigation'
import OrderForm from '@/components/OrderForm'
import ActiveOrders from '@/components/ActiveOrders'

export default function OrdersPage() {
  const { address, isConnected } = useAccount()

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">지갑을 연결해주세요</h1>
          <p className="text-gray-600">주문 관리를 위해 MetaMask 지갑을 연결해야 합니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation address={address} onDisconnect={() => {}} />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* 헤더 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">주문 관리</h1>
            <p className="text-gray-600">자동 헤징을 위한 조건부 주문을 설정하세요</p>
          </div>

          {/* 주문 폼 */}
          <OrderForm />

          {/* 활성 주문 목록 */}
          <ActiveOrders />
        </div>
      </main>
    </div>
  )
}
