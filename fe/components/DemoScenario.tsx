'use client'

import { useState } from 'react'
import { Play, RefreshCw, DollarSign, TrendingUp } from 'lucide-react'

interface DemoStep {
  id: number
  title: string
  description: string
  duration: number
  action: string
}

export default function DemoScenario() {
  const [isRunning, setIsRunning] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [demoResults, setDemoResults] = useState<any>(null)

  const demoSteps: DemoStep[] = [
    {
      id: 1,
      title: "자금 입금",
      description: "ZetaChain 네트워크에 $10,000 입금",
      duration: 2000,
      action: "입금 트랜잭션 처리 중..."
    },
    {
      id: 2,
      title: "리스크 분석",
      description: "몬테카를로 시뮬레이션으로 포트폴리오 리스크 계산",
      duration: 3000,
      action: "10,000회 시뮬레이션 실행 중..."
    },
    {
      id: 3,
      title: "VaR 계산",
      description: "Value at Risk 기반 최적 배분 비율 도출",
      duration: 2500,
      action: "95% 신뢰구간 VaR 계산 중..."
    },
    {
      id: 4,
      title: "체인 분석",
      description: "각 블록체인의 수익률과 변동성 분석",
      duration: 2000,
      action: "멀티체인 데이터 수집 중..."
    },
    {
      id: 5,
      title: "자동 배분",
      description: "최적화된 비율로 5개 체인에 자동 배분",
      duration: 4000,
      action: "ZetaChain을 통한 크로스체인 배분 실행 중..."
    },
    {
      id: 6,
      title: "완료",
      description: "포트폴리오 배분 완료 및 모니터링 시작",
      duration: 1000,
      action: "배분 완료!"
    }
  ]

  const runDemo = async () => {
    setIsRunning(true)
    setCurrentStep(0)
    setProgress(0)
    setDemoResults(null)

    for (let i = 0; i < demoSteps.length; i++) {
      setCurrentStep(i)
      
      // 단계별 진행률 애니메이션
      const step = demoSteps[i]
      const startTime = Date.now()
      
      while (Date.now() - startTime < step.duration) {
        const elapsed = Date.now() - startTime
        const stepProgress = Math.min((elapsed / step.duration) * 100, 100)
        const totalProgress = ((i * 100) + stepProgress) / demoSteps.length
        setProgress(totalProgress)
        
        await new Promise(resolve => setTimeout(resolve, 50))
      }
    }

    // 데모 결과 생성
    const results = {
      totalDeposit: 10000,
      allocations: [
        { chain: 'ZetaChain', amount: 3000, percentage: 30, apy: 8.5 },
        { chain: 'Ethereum', amount: 2500, percentage: 25, apy: 5.2 },
        { chain: 'Bitcoin', amount: 2000, percentage: 20, apy: 4.8 },
        { chain: 'BSC', amount: 1500, percentage: 15, apy: 7.1 },
        { chain: 'Polygon', amount: 1000, percentage: 10, apy: 12.3 }
      ],
      expectedReturn: 6.8,
      riskScore: 7.2,
      diversificationScore: 9.1
    }

    setDemoResults(results)
    setIsRunning(false)
    setProgress(100)
  }

  const resetDemo = () => {
    setIsRunning(false)
    setCurrentStep(0)
    setProgress(0)
    setDemoResults(null)
  }

  return (
    <div className="space-y-6">
      {/* 데모 컨트롤 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">🎬 데모 시나리오</h2>
        <p className="text-blue-100 mb-6">
          실제 동작하는 ZetaChain 멀티체인 자동 배분 시스템을 체험해보세요
        </p>
        
        <div className="flex space-x-4">
          <button
            onClick={runDemo}
            disabled={isRunning}
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed flex items-center"
          >
            <Play className="h-5 w-5 mr-2" />
            {isRunning ? '실행 중...' : '데모 시작'}
          </button>
          
          <button
            onClick={resetDemo}
            disabled={isRunning}
            className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-blue-600 disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            초기화
          </button>
        </div>
      </div>

      {/* 진행 상황 */}
      {(isRunning || progress > 0) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">진행 상황</h3>
          
          {/* 전체 진행률 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">전체 진행률</span>
              <span className="text-sm font-medium text-gray-700">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* 단계별 상태 */}
          <div className="space-y-3">
            {demoSteps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center p-3 rounded-lg transition-all duration-300 ${
                  index < currentStep 
                    ? 'bg-green-50 border border-green-200' 
                    : index === currentStep 
                    ? 'bg-blue-50 border border-blue-200' 
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-4 ${
                  index < currentStep 
                    ? 'bg-green-500 text-white' 
                    : index === currentStep 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-300 text-gray-600'
                }`}>
                  {index < currentStep ? '✓' : step.id}
                </div>
                
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{step.title}</div>
                  <div className="text-sm text-gray-600">{step.description}</div>
                  {index === currentStep && isRunning && (
                    <div className="text-sm text-blue-600 mt-1">{step.action}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 데모 결과 */}
      {demoResults && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
            배분 결과
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-green-600 text-sm font-medium">예상 연수익률</div>
              <div className="text-2xl font-bold text-green-700">{demoResults.expectedReturn}%</div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-blue-600 text-sm font-medium">리스크 점수</div>
              <div className="text-2xl font-bold text-blue-700">{demoResults.riskScore}/10</div>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-purple-600 text-sm font-medium">분산 점수</div>
              <div className="text-2xl font-bold text-purple-700">{demoResults.diversificationScore}/10</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">체인별 배분 내역</h4>
            {demoResults.allocations.map((allocation: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mr-3"></div>
                  <div>
                    <div className="font-medium text-gray-900">{allocation.chain}</div>
                    <div className="text-sm text-gray-600">APY {allocation.apy}%</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">${allocation.amount.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">{allocation.percentage}%</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-blue-800 font-medium">
                총 ${demoResults.totalDeposit.toLocaleString()}가 성공적으로 5개 체인에 배분되었습니다!
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
