'use client'

import { useState } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { InjectedConnector } from 'wagmi/connectors/injected'
import Dashboard from '@/components/Dashboard'
import Navigation from '@/components/Navigation'
import WalletConnect from '@/components/WalletConnect'

export default function Home() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect({
    connector: new InjectedConnector(),
  })
  const { disconnect } = useDisconnect()

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Universal Auto-Hedge App
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              자동 헤징을 위한 범용 dApp
            </p>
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
      />
      <main className="container mx-auto px-4 py-8">
        <Dashboard />
      </main>
    </div>
  )
}
