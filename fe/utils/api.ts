// API 기본 설정
const API_BASE_URL = 'http://localhost:5000/api'

// API 응답 타입 정의
export interface BalanceData {
  token: string
  symbol: string
  balance: string
  value: string
  change: string
  isPositive: boolean
  source?: string  // 데이터 소스 (Mock/Real/Demo)
}

export interface PortfolioSummary {
  totalValue: string
  totalChange: string
  isTotalPositive: boolean
  activeOrders: number
  monthlyProfit: string
}

export interface ActiveOrder {
  id: string
  type: string
  token: string
  amount: string
  price: string
  status: string
  created_at: string
}

export interface RecentActivity {
  id: number
  type: string
  description: string
  timestamp: string
  status: string
}

export interface AllocationRequest {
  amount: number
  chainConfigs: any[]
}

export interface AllocationResult {
  status: string
  steps: any[]
  allocation_result: {
    total_amount: number
    allocations: any[]
    risk_metrics: any
  }
}

export interface RiskMetrics {
  portfolio_value: number
  daily_var: number
  monthly_var: number
  sharpe_ratio: number
  max_drawdown: number
  volatility: number
  diversification_score: number
  simulation_count: number
  last_update: string
}

export interface ChainPerformance {
  chain_id: string
  name: string
  allocation: number
  current_value: number
  daily_return: number
  volatility: number
  risk_score: number
  needs_rebalancing: boolean
  var_95: number
  expected_value: number
}

// API 호출 함수들
export const apiClient = {
  // 포트폴리오 토큰 잔액 조회
  async getPortfolioBalances(walletAddress?: string): Promise<BalanceData[]> {
    try {
      const url = walletAddress 
        ? `${API_BASE_URL}/portfolio/balances?wallet_address=${walletAddress}`
        : `${API_BASE_URL}/portfolio/balances`
      
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch portfolio balances:', error)
      throw error
    }
  },

  // 포트폴리오 요약 정보 조회
  async getPortfolioSummary(walletAddress?: string): Promise<PortfolioSummary> {
    try {
      const url = walletAddress 
        ? `${API_BASE_URL}/portfolio/summary?wallet_address=${walletAddress}`
        : `${API_BASE_URL}/portfolio/summary`
      
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch portfolio summary:', error)
      throw error
    }
  },

  // 활성 주문 조회
  async getActiveOrders(): Promise<ActiveOrder[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/active`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch active orders:', error)
      throw error
    }
  },

  // 최근 활동 조회
  async getRecentActivities(): Promise<RecentActivity[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/activities/recent`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch recent activities:', error)
      throw error
    }
  },

  // API 연결 테스트
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/test`)
      return response.ok
    } catch (error) {
      console.error('API connection test failed:', error)
      return false
    }
  },

  // ZetaChain 실제 데이터 API
  async getZetaChainStatus(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/zetachain/status`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch ZetaChain status:', error)
      throw error
    }
  },

  async getZetaChainWallet(walletAddress: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/zetachain/wallet/${walletAddress}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch ZetaChain wallet:', error)
      throw error
    }
  },

  async getZetaChainTransactions(walletAddress: string, limit: number = 10): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/zetachain/transactions/${walletAddress}?limit=${limit}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch ZetaChain transactions:', error)
      throw error
    }
  },

  // 실제 가격 데이터 API
  async getTokenPrice(tokenSymbol: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/prices/token/${tokenSymbol}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch token price:', error)
      throw error
    }
  },

  async getMultipleTokenPrices(tokenSymbols: string[]): Promise<any> {
    try {
      const tokens = tokenSymbols.join(',')
      const response = await fetch(`${API_BASE_URL}/prices/multiple?tokens=${tokens}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch multiple token prices:', error)
      throw error
    }
  },

  async getMarketOverview(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/prices/market-overview`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch market overview:', error)
      throw error
    }
  },

  async getHistoricalPrices(tokenSymbol: string, days: number = 30): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/prices/historical/${tokenSymbol}?days=${days}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch historical prices:', error)
      throw error
    }
  },

  // 실제 포트폴리오 데이터
  async getRealPortfolioBalances(walletAddress: string): Promise<BalanceData[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio/real-balances?wallet_address=${walletAddress}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch real portfolio balances:', error)
      throw error
    }
  },

  // 자동 배분 실행
  async executeAllocation(request: AllocationRequest): Promise<AllocationResult> {
    try {
      const response = await fetch(`${API_BASE_URL}/allocation/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Failed to execute allocation:', error)
      throw error
    }
  },

  // 리스크 메트릭 조회
  async getRiskMetrics(): Promise<RiskMetrics> {
    try {
      const response = await fetch(`${API_BASE_URL}/risk/metrics`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch risk metrics:', error)
      throw error
    }
  },

  // 체인별 성과 조회
  async getChainPerformance(): Promise<ChainPerformance[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/risk/chains`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Failed to fetch chain performance:', error)
      throw error
    }
  },

  // 리밸런싱 실행
  async executeRebalancing(): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/risk/rebalance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Failed to execute rebalancing:', error)
      throw error
    }
  },

      // 변동성 분석 조회
    async getVolatilityAnalysis(): Promise<any> {
      try {
        const response = await fetch(`${API_BASE_URL}/risk/volatility`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        return await response.json()
      } catch (error) {
        console.error('Failed to fetch volatility analysis:', error)
        throw error
      }
    },

    // 최근 트랜잭션 조회
    async getRecentTransactions(walletAddress: string, limit: number = 20): Promise<any[]> {
      try {
        const response = await fetch(`${API_BASE_URL}/transactions/recent?wallet_address=${walletAddress}&limit=${limit}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        return await response.json()
      } catch (error) {
        console.error('Failed to fetch recent transactions:', error)
        throw error
      }
    },

    // 지갑 전체 트랜잭션 정보
    async getWalletTransactions(walletAddress: string): Promise<any> {
      try {
        const response = await fetch(`${API_BASE_URL}/transactions/wallet/${walletAddress}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        return await response.json()
      } catch (error) {
        console.error('Failed to fetch wallet transactions:', error)
        throw error
      }
    }
  }

// 에러 핸들링 유틸리티
export const handleApiError = (error: any) => {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return '서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해주세요.'
  }
  
  if (error.message.includes('HTTP error')) {
    return `서버 오류가 발생했습니다: ${error.message}`
  }
  
  return '알 수 없는 오류가 발생했습니다.'
}
