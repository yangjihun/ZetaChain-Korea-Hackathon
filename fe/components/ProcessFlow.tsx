'use client'

import { ArrowRight, DollarSign, BarChart3, Shield, RefreshCw, TrendingUp } from 'lucide-react'

export default function ProcessFlow() {
  const steps = [
    {
      id: 1,
      title: "지갑 연결",
      description: "ZetaChain 네트워크에 지갑 연결",
      icon: DollarSign,
      color: "bg-green-100 text-green-600"
    },
    {
      id: 2,
      title: "리스크 분석",
      description: "Monte Carlo + VaR 기반 리스크 계산",
      icon: BarChart3,
      color: "bg-blue-100 text-blue-600"
    },
    {
      id: 3,
      title: "실시간 모니터링",
      description: "포트폴리오 리스크 지속 감시",
      icon: TrendingUp,
      color: "bg-orange-100 text-orange-600"
    },
    {
      id: 4,
      title: "리스크 관리",
      description: "보유 체인에 자동 리스크 관리 실행",
      icon: Shield,
      color: "bg-purple-100 text-purple-600"
    }
  ]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
        🔄 리스크 관리 프로세스
      </h3>
      
      <div className="flex flex-wrap justify-center items-center gap-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            {/* 단계 카드 */}
            <div className="flex flex-col items-center text-center max-w-xs">
              <div className={`w-16 h-16 rounded-full ${step.color} flex items-center justify-center mb-3`}>
                <step.icon className="h-8 w-8" />
              </div>
              
              <div className="mb-2">
                <h4 className="font-medium text-gray-900 text-sm">{step.title}</h4>
                <p className="text-xs text-gray-600 mt-1 px-2">{step.description}</p>
              </div>
            </div>
            
            {/* 화살표 (마지막 단계 제외) */}
            {index < steps.length - 1 && (
              <ArrowRight className="h-6 w-6 text-gray-400 mx-4 hidden md:block" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
