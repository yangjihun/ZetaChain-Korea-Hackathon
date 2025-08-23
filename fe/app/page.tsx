'use client'

import { useState } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { InjectedConnector } from 'wagmi/connectors/injected'
import AutoAllocation from '@/components/AutoAllocation'
import Navigation from '@/components/Navigation'
import RealTimeData from '@/components/RealTimeData'
import TransactionHistory from '@/components/TransactionHistory'
import WalletConnect from '@/components/WalletConnect'

export default function Home() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect({
    connector: new InjectedConnector(),
  })
  const { disconnect } = useDisconnect()
  const [currentView, setCurrentView] = useState<'allocation' | 'dashboard' | 'realtime' | 'transactions'>('allocation')

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🌐 멀티 체인 자산별 리스크 관리 시스템
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Monte Carlo + VaR 기반 리스크 관리 시스템
            </p>
            <div className="max-w-2xl mx-auto mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-purple-600 text-2xl mb-2">⚡</div>
                  <div className="font-medium">자동 배분</div>
                  <div className="text-gray-600">Monte Carlo + VaR</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-blue-600 text-2xl mb-2">🌐</div>
                  <div className="font-medium">멀티체인</div>
                  <div className="text-gray-600">ZetaChain 기반</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-green-600 text-2xl mb-2">📈</div>
                  <div className="font-medium">리스크 관리</div>
                  <div className="text-gray-600">실시간 모니터링</div>
                </div>
              </div>
            </div>
            <WalletConnect onConnect={() => connect()} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        address={address} 
        onDisconnect={() => disconnect()}
        currentView={currentView}
        onViewChange={setCurrentView}
      />
      <main className="container mx-auto px-4 py-8">
        {currentView === 'allocation' ? (
          <AutoAllocation />
        ) : currentView === 'realtime' ? (
          <RealTimeData />
        ) : (
          <TransactionHistory walletAddress={address || ''} />
        )}
      </main>
    </div>
  )
}
