'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BarChart3, FileText, LogOut, Zap, Activity } from 'lucide-react'

interface NavigationProps {
  address: string | undefined
  onDisconnect: () => void
  currentView: 'allocation' | 'dashboard' | 'realtime' | 'transactions'
  onViewChange: (view: 'allocation' | 'dashboard' | 'realtime' | 'transactions') => void
}

export default function Navigation({ address, onDisconnect, currentView, onViewChange }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navItems = [
    { id: 'allocation', label: '리스크 관리', icon: Zap, action: () => onViewChange('allocation') },
    { id: 'realtime', label: '실시간 데이터', icon: Activity, action: () => onViewChange('realtime') },
    { id: 'transactions', label: '거래 기록', icon: FileText, action: () => onViewChange('transactions') },
  ]

  const handlePageChange = (item: any) => {
    if (item.action) {
      item.action()
    }
    setIsMobileMenuOpen(false)
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* 로고 및 메인 네비게이션 */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <span className="ml-2 text-xl font-bold text-gray-900">
                ZeMoVaR
              </span>
            </div>
            
            {/* 데스크톱 네비게이션 */}
            <div className="hidden md:ml-6 md:flex md:space-x-8">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handlePageChange(item)}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    currentView === item.id
                      ? 'border-purple-500 text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  <item.icon className="h-4 w-4 mr-2" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 지갑 정보 및 연결 해제 */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <div className="text-sm text-gray-500">
                <span className="font-medium text-gray-900">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </span>
              </div>
            </div>
            
            <button
              onClick={onDisconnect}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">연결 해제</span>
            </button>

            {/* 모바일 메뉴 버튼 */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handlePageChange(item)}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
                  currentView === item.id
                    ? 'bg-purple-50 text-purple-700 border-l-4 border-purple-500'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center">
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.label}
                </div>
              </button>
            ))}
            <div className="px-3 py-2 text-sm text-gray-500">
              지갑: {address?.slice(0, 6)}...{address?.slice(-4)}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
