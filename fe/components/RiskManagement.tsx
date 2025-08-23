'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, AlertTriangle, Shield, RefreshCw, Clock } from 'lucide-react'
import { apiClient, RiskMetrics, ChainPerformance, handleApiError } from '../utils/api'

// 인터페이스는 api.ts에서 import

export default function RiskManagement() {
  const [isMonitoring, setIsMonitoring] = useState(true)
  const [riskMetrics, setRiskMetrics] = useState<RiskMetrics>({
    portfolio_value: 10000,
    daily_var: -285,
    monthly_var: -1240,
    sharpe_ratio: 1.34,
    max_drawdown: -8.2,
    volatility: 12.5,
    diversification_score: 9.1,
    simulation_count: 5000,
    last_update: new Date().toISOString()
  })

  // 포트폴리오 요약 정보 (리밸런싱 시에만 업데이트)
  const [portfolioSummary, setPortfolioSummary] = useState({
    totalAssets: 10000,
    activeOrders: 5,
    monthlyProfit: 680
  })

  const [chainPerformances, setChainPerformances] = useState<ChainPerformance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [rebalanceInterval, setRebalanceInterval] = useState(5) // 5분
  const [nextRebalance, setNextRebalance] = useState(300) // 5분 = 300초
  const [isRebalancing, setIsRebalancing] = useState(false)

  // 실제 API에서 데이터 로딩 (1분마다 - 포트폴리오 가치만 업데이트)
  const loadRiskData = async () => {
    if (!isMonitoring) return

    try {
      setLoading(true)
      setError(null)

      // 병렬로 데이터 로딩
      const [metricsData, chainsData] = await Promise.all([
        apiClient.getRiskMetrics(),
        apiClient.getChainPerformance()
      ])

      // 포트폴리오 가치만 업데이트 (총 자산, 활성 주문, 이번 달 수익은 유지)
      setRiskMetrics(metricsData)
      setChainPerformances(chainsData)
    } catch (err) {
      setError(handleApiError(err))
      console.error('Risk data loading failed:', err)
    } finally {
      setLoading(false)
    }
  }

  // 리밸런싱 시 포트폴리오 요약 정보 업데이트
  const updatePortfolioSummary = () => {
    const newTotalAssets = riskMetrics.portfolio_value
    const newMonthlyProfit = Math.round(newTotalAssets * 0.068)
    
    setPortfolioSummary({
      totalAssets: newTotalAssets,
      activeOrders: 5, // 고정값
      monthlyProfit: newMonthlyProfit
    })
  }

  // 실시간 리스크 업데이트 (실제 API 호출)
  useEffect(() => {
    if (!isMonitoring) return

    // 초기 로딩
    loadRiskData()

    // 1분(60초)마다 업데이트
    const interval = setInterval(loadRiskData, 60000)

    return () => clearInterval(interval)
  }, [isMonitoring])

  // 리밸런싱 카운트다운
  useEffect(() => {
    if (!isMonitoring) return

    const countdown = setInterval(() => {
      setNextRebalance(prev => {
        if (prev <= 1) {
          triggerRebalancing()
          return rebalanceInterval * 60 // 분을 초로 변환
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(countdown)
  }, [isMonitoring, rebalanceInterval])

  const triggerRebalancing = async () => {
    setIsRebalancing(true)
    
    try {
      // 실제 API 호출
      const result = await apiClient.executeRebalancing()
      console.log('리밸런싱 완료:', result)
      
      // 리밸런싱 후 데이터 다시 로딩
      await loadRiskData()
      
      // 리밸런싱 완료 후 포트폴리오 요약 정보 업데이트
      updatePortfolioSummary()
      
    } catch (err) {
      console.error('리밸런싱 실패:', err)
      setError(handleApiError(err))
    } finally {
      setIsRebalancing(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getRiskColor = (score: number) => {
    if (score <= 4) return 'text-green-600 bg-green-100'
    if (score <= 7) return 'text-yellow-600 bg-yellow-100' 
    return 'text-red-600 bg-red-100'
  }

  return (
    <div className="space-y-6">
      {/* 헤더 및 컨트롤 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Shield className="h-5 w-5 mr-2 text-blue-600" />
            실시간 리스크 관리
          </h2>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">리밸런싱 주기:</label>
              <select 
                value={rebalanceInterval}
                onChange={(e) => setRebalanceInterval(parseInt(e.target.value))}
                className="border border-gray-300 text-black bg-white rounded px-2 py-1 text-sm"
              >
                <option value={1}>1분</option>
                <option value={3}>3분</option>
                <option value={5}>5분</option>
                <option value={15}>15분</option>
                <option value={30}>30분</option>
              </select>
            </div>
            
            <button
              onClick={() => setIsMonitoring(!isMonitoring)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center ${
                isMonitoring 
                  ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {isMonitoring ? '리밸런싱 중지' : '리밸런싱 시작'}
            </button>
          </div>
        </div>

        {/* 다음 리밸런싱 카운트다운 */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-blue-800 font-medium">
                다음 자동 리밸런싱까지
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {formatTime(nextRebalance)}
            </div>
          </div>
          {isRebalancing && (
            <div className="mt-2 text-sm text-blue-700">
              ⚡ 리밸런싱 실행 중... 몬테카를로 재계산 및 포지션 조정
            </div>
          )}
        </div>
      </div>

             {/* 포트폴리오 요약 및 리스크 메트릭 */}
       <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
         <h3 className="text-lg font-semibold text-gray-900 mb-4">포트폴리오 요약 및 리스크 지표</h3>
         
         {/* 리스크 메트릭 */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
           <div className="bg-gray-50 p-4 rounded-lg">
             <div className="text-gray-600 text-sm font-medium">포트폴리오 가치</div>
             <div className="text-2xl font-bold text-gray-900">
               ${riskMetrics.portfolio_value.toLocaleString()}
             </div>
           </div>
           
           <div className="bg-red-50 p-4 rounded-lg">
             <div className="text-red-600 text-sm font-medium">일일 VaR (95%)</div>
             <div className="text-2xl font-bold text-red-700">
               ${Math.abs(riskMetrics.daily_var).toLocaleString()}
             </div>
             <div className="text-xs text-red-600">최대 예상 손실</div>
           </div>
           
           <div className="bg-orange-50 p-4 rounded-lg">
             <div className="text-orange-600 text-sm font-medium">월간 VaR (95%)</div>
             <div className="text-2xl font-bold text-orange-700">
               ${Math.abs(riskMetrics.monthly_var).toLocaleString()}
             </div>
           </div>
           
           <div className="bg-green-50 p-4 rounded-lg">
             <div className="text-green-600 text-sm font-medium">샤프 비율</div>
             <div className="text-2xl font-bold text-green-700">
               {riskMetrics.sharpe_ratio.toFixed(2)}
             </div>
           </div>
           
           <div className="bg-purple-50 p-4 rounded-lg">
             <div className="text-purple-600 text-sm font-medium">변동성</div>
             <div className="text-2xl font-bold text-purple-700">
               {riskMetrics.volatility.toFixed(1)}%
             </div>
           </div>
           
           <div className="bg-blue-50 p-4 rounded-lg">
             <div className="text-blue-600 text-sm font-medium">최대 낙폭</div>
             <div className="text-2xl font-bold text-blue-700">
               {riskMetrics.max_drawdown.toFixed(1)}%
             </div>
           </div>
         </div>

                 <div className="text-xs text-gray-500 flex items-center">
           <RefreshCw className="h-3 w-3 mr-1" />
           마지막 업데이트: {new Date(riskMetrics.last_update).toLocaleTimeString()} (1분마다 자동 업데이트)
           <span className="ml-2 text-blue-600">• 포트폴리오 가치만 업데이트</span>
         </div>
      </div>

      {/* 체인별 성과 및 리스크 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">체인별 리스크 분석</h3>
        
        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">체인별 리스크 데이터 로딩 중... (1분마다 자동 업데이트)</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-8 w-8 mx-auto text-red-400 mb-2" />
            <p className="text-red-600">{error}</p>
            <button 
              onClick={loadRiskData}
              className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200"
            >
              다시 시도
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {chainPerformances.map((chain) => (
              <div 
                key={chain.chain_id}
                className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                  chain.needs_rebalancing 
                    ? 'border-yellow-300 bg-yellow-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <h4 className="font-medium text-gray-900">{chain.name}</h4>
                    {chain.needs_rebalancing && (
                      <AlertTriangle className="h-4 w-4 ml-2 text-yellow-600" />
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(chain.risk_score)}`}>
                      리스크: {chain.risk_score.toFixed(1)}
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        ${chain.current_value.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600">
                        {chain.allocation}% 배분
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">일일 수익률:</span>
                    <div className={`font-medium ${
                      chain.daily_return >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {chain.daily_return >= 0 ? '+' : ''}{chain.daily_return.toFixed(2)}%
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">변동성:</span>
                    <div className="font-medium text-gray-900">
                      {chain.volatility.toFixed(1)}%
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-gray-600">상태:</span>
                    <div className={`font-medium ${
                      chain.needs_rebalancing ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {chain.needs_rebalancing ? '리밸런싱 필요' : '정상'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 리밸런싱 알고리즘 설명 */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📊 자동 리스크 관리 알고리즘</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">🎯 몬테카를로 시뮬레이션</h4>
            <ul className="space-y-1 text-blue-700">
              <li>• 10,000회 시나리오 시뮬레이션</li>
              <li>• 각 체인별 가격 경로 예측</li>
              <li>• 상관관계 및 변동성 고려</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">⚠️ VaR 기반 리스크 관리</h4>
            <ul className="space-y-1 text-blue-700">
              <li>• 95% 신뢰구간 VaR 계산</li>
              <li>• 일일/월간 손실 한도 모니터링</li>
              <li>• 임계치 초과시 자동 리밸런싱</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-100 rounded">
          <div className="text-blue-900 font-medium mb-2">
            ⚡ 실시간 동작: {rebalanceInterval}분마다 포트폴리오 재평가 → 리스크 임계치 확인 → 필요시 자동 리밸런싱
          </div>
                     <div className="text-blue-800 text-sm">
             💡 <strong>리밸런싱:</strong> 시장 변화에 따라 필요시 자동으로 리밸런싱됩니다.
             <br />
             📊 <strong>데이터 업데이트:</strong> 체인별 리스크 분석은 1분마다, 리밸런싱은 설정된 주기({rebalanceInterval}분)마다 실행됩니다.
             <br />
             🔄 <strong>업데이트 구분:</strong> 1분마다는 포트폴리오 가치만, 리밸런싱 시에만 총 자산과 이번 달 수익이 업데이트됩니다.
           </div>
        </div>
      </div>
    </div>
  )
}
