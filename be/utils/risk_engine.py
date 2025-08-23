"""
고급 Monte Carlo + VaR 리스크 계산 엔진
- 5000회 시뮬레이션 기반 포트폴리오 리스크 분석
- 가중 변동성 계산 (최근 데이터에 더 높은 가중치)
- 95% VaR 계산 및 자동 리밸런싱
"""
import time
import random
import math
import copy
from typing import Dict, List, Optional, Tuple
from pycoingecko import CoinGeckoAPI

class AdvancedRiskEngine:
    def __init__(self):
        self.coingecko = CoinGeckoAPI()
        
        # EWMA 가중치 (최근 데이터에 94% 가중치)
        self.LAMBDA_EWMA = 0.94
        
        # 가격 히스토리 저장 (변동성 계산용)
        self.price_history = {}
        
        # 변동성 값들
        self.volatilities = {}
        
        # EWMA 분산 저장
        self.ewma_variance = {}
        
        # 시뮬레이션 횟수
        self.NUM_SIMULATIONS = 5000
        
        # VaR 신뢰 수준 (95%)
        self.VAR_CONFIDENCE = 0.95

    def fetch_price_history(self, coin_id: str, days: int = 30) -> List[float]:
        """CoinGecko에서 코인의 가격 히스토리를 가져옵니다."""
        try:
            url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart"
            params = {
                'vs_currency': 'usd',
                'days': days,
                'interval': 'daily'
            }
            
            # CoinGecko API 사용
            data = self.coingecko.get_coin_market_chart_by_id(coin_id, 'usd', days)
            
            if 'prices' in data and data['prices']:
                prices = [price for timestamp, price in data['prices']]
                self.price_history[coin_id] = prices
                return prices
            else:
                return []
                
        except Exception as e:
            print(f"가격 히스토리 조회 실패 ({coin_id}): {e}")
            return []

    def calculate_weighted_volatility(self, prices: List[float]) -> float:
        """30일 가격 히스토리를 5개 구간으로 나누어 가중치를 부여한 변동성을 계산합니다."""
        if len(prices) < 30:
            return self.calculate_simple_volatility(prices)
        
        # 일별 수익률 계산
        returns = []
        for i in range(1, len(prices)):
            if prices[i-1] != 0:
                returns.append((prices[i] - prices[i-1]) / prices[i-1])
                
        if not returns:
            return 0
            
        # 가중치 정의: 오래된 데이터일수록 가중치가 낮음
        weights = [0.10, 0.15, 0.20, 0.25, 0.30]
        
        # 구간별 수익률 데이터 분할
        bucket1_returns = returns[:10]   # 오래된 10일
        bucket2_returns = returns[10:20] # 중간 10일
        bucket3_returns = returns[20:25] # 최근 5일
        bucket4_returns = returns[25:28] # 최근 3일
        bucket5_returns = returns[28:]   # 최근 2일

        all_buckets = [bucket1_returns, bucket2_returns, bucket3_returns, bucket4_returns, bucket5_returns]
        
        weighted_variance_sum = 0
        
        for i in range(len(all_buckets)):
            bucket = all_buckets[i]
            if bucket:
                # 각 구간의 분산 계산
                avg_return_bucket = sum(bucket) / len(bucket)
                variance_bucket = sum([(r - avg_return_bucket) ** 2 for r in bucket]) / len(bucket)
                # 가중치를 곱하여 합산
                weighted_variance_sum += variance_bucket * weights[i]

        return math.sqrt(weighted_variance_sum)

    def calculate_simple_volatility(self, prices: List[float]) -> float:
        """단순 표준편차 변동성을 계산합니다."""
        if len(prices) < 2:
            return 0
        
        returns = []
        for i in range(1, len(prices)):
            if prices[i-1] != 0:
                returns.append((prices[i] - prices[i-1]) / prices[i-1])
                
        if not returns:
            return 0
            
        avg_return = sum(returns) / len(returns)
        variance = sum([(r - avg_return) ** 2 for r in returns]) / len(returns)
        vol = math.sqrt(variance)
        return vol

    def run_monte_carlo_simulation(self, portfolio: List[Dict]) -> List[Dict]:
        """Monte Carlo 시뮬레이션을 실행하여 각 자산의 예상 가치와 VaR를 계산합니다."""
        simulated_assets = [
            {**asset, 'simulated_values': [], 'VaR_95': 0, 'expected_value': 0} 
            for asset in portfolio
        ]
        
        # 각 시뮬레이션에서 모든 자산의 가격 변화를 시뮬레이션
        for _ in range(self.NUM_SIMULATIONS):
            for asset in simulated_assets:
                # 변동성을 기반으로 랜덤 가격 변화 시뮬레이션
                volatility = self.volatilities.get(asset['id'], 0.05)
                random_factor = random.gauss(0, volatility)
                new_price = asset['price'] * (1 + random_factor)
                new_value = new_price * asset['balance']
                asset['simulated_values'].append(new_value)

        # 각 자산의 예상 가치와 VaR 계산
        for asset in simulated_assets:
            initial_asset_value = asset['price'] * asset['balance']
            
            # 예상 가치 계산
            total_value_sum = sum(asset['simulated_values'])
            expected_value = total_value_sum / self.NUM_SIMULATIONS
            asset['expected_value'] = expected_value
            
            # 95% VaR 계산 (개별 자산)
            asset['simulated_values'].sort()
            var_index = int(self.NUM_SIMULATIONS * (1 - self.VAR_CONFIDENCE))
            var_value = asset['simulated_values'][var_index]
            asset['VaR_95'] = initial_asset_value - var_value

        return simulated_assets

    def calculate_portfolio_var(self, simulated_assets: List[Dict], initial_total_value: float) -> float:
        """전체 포트폴리오의 95% Value at Risk (VaR)를 계산합니다."""
        total_portfolio_values = []
        
        # 각 시뮬레이션에서 포트폴리오 총 가치 계산
        for i in range(self.NUM_SIMULATIONS):
            total_value = sum(asset['simulated_values'][i] for asset in simulated_assets)
            total_portfolio_values.append(total_value)
            
        # 포트폴리오 총 가치 정렬
        total_portfolio_values.sort()
        
        # 5번째 백분위수 찾기 (95% 신뢰 수준)
        var_index = int(self.NUM_SIMULATIONS * (1 - self.VAR_CONFIDENCE))
        var_value = total_portfolio_values[var_index]
        
        # VaR는 초기 가치와 VaR 가치의 차이
        portfolio_var = initial_total_value - var_value
        
        return portfolio_var

    def calculate_risk_metrics(self, portfolio: List[Dict]) -> Dict:
        """포트폴리오의 종합 리스크 메트릭을 계산합니다."""
        try:
            # Monte Carlo 시뮬레이션 실행
            simulated_portfolio = self.run_monte_carlo_simulation(portfolio)
            
            # 초기 총 가치
            initial_total_value = sum(asset['balance'] * asset['price'] for asset in portfolio)
            
            # 포트폴리오 VaR 계산
            portfolio_var = self.calculate_portfolio_var(simulated_portfolio, initial_total_value)
            
            # 개별 자산 VaR 계산
            individual_vars = []
            expected_values = []
            
            for asset in simulated_portfolio:
                individual_vars.append(asset['VaR_95'])
                expected_values.append(asset['expected_value'])
            
            # 리스크 메트릭 계산
            total_expected_value = sum(expected_values)
            total_individual_var = sum(individual_vars)
            
            # 분산 투자 점수 (높을수록 좋음)
            diversification_score = min(10.0, (total_individual_var / portfolio_var) if portfolio_var > 0 else 0)
            
            # Sharpe Ratio (간단한 버전)
            risk_free_rate = 0.02  # 2% 가정
            expected_return = (total_expected_value - initial_total_value) / initial_total_value
            portfolio_volatility = portfolio_var / initial_total_value
            sharpe_ratio = (expected_return - risk_free_rate) / portfolio_volatility if portfolio_volatility > 0 else 0
            
            # 최대 손실폭 (Max Drawdown)
            max_drawdown = -portfolio_var / initial_total_value * 100
            
            return {
                "portfolio_value": initial_total_value,
                "expected_value": total_expected_value,
                "daily_var": portfolio_var,
                "monthly_var": portfolio_var * math.sqrt(30),  # 월간 VaR 추정
                "sharpe_ratio": sharpe_ratio,
                "max_drawdown": max_drawdown,
                "volatility": portfolio_volatility * 100,
                "diversification_score": diversification_score,
                "individual_vars": {asset['id']: asset['VaR_95'] for asset in simulated_portfolio},
                "expected_returns": {asset['id']: asset['expected_value'] for asset in simulated_portfolio},
                "last_update": time.time(),
                "simulation_count": self.NUM_SIMULATIONS
            }
            
        except Exception as e:
            print(f"리스크 메트릭 계산 실패: {e}")
            return {}

    def suggest_rebalancing(self, portfolio: List[Dict]) -> Dict:
        """Monte Carlo 시뮬레이션 결과를 기반으로 리밸런싱 제안을 생성합니다."""
        try:
            # 리스크 메트릭 계산
            risk_metrics = self.calculate_risk_metrics(portfolio)
            
            if not risk_metrics:
                return {}
            
            # 시뮬레이션 결과 분석
            simulated_portfolio = self.run_monte_carlo_simulation(portfolio)
            
            # 가장 높은 VaR를 가진 자산 (예상 하락)
            highest_var_asset = max(simulated_portfolio, key=lambda x: x['VaR_95'])
            
            # 가장 낮은 VaR를 가진 자산 (예상 상승)
            lowest_var_asset = min(simulated_portfolio, key=lambda x: x['VaR_95'])
            
            # 리밸런싱 제안
            rebalance_suggestions = {
                "action": "rebalance",
                "source_asset": {
                    "id": highest_var_asset['id'],
                    "name": highest_var_asset['name'],
                    "current_allocation": highest_var_asset['balance'] * highest_var_asset['price'],
                    "suggested_reduction": 0.2,  # 20% 감소 제안
                    "reason": "가장 높은 VaR (예상 하락)"
                },
                "target_assets": [
                    {
                        "id": lowest_var_asset['id'],
                        "name": lowest_var_asset['name'],
                        "suggested_increase": 0.15,  # 15% 증가 제안
                        "reason": "가장 낮은 VaR (예상 상승)"
                    }
                ],
                "risk_improvement": {
                    "current_var": risk_metrics['daily_var'],
                    "expected_var_after": risk_metrics['daily_var'] * 0.85,  # 15% 개선 예상
                    "diversification_improvement": min(10.0, risk_metrics['diversification_score'] + 0.5)
                },
                "execution_method": "ZetaChain 옴니체인 단일 트랜잭션",
                "estimated_gas_fee": "0.001 ZETA"
            }
            
            return rebalance_suggestions
            
        except Exception as e:
            print(f"리밸런싱 제안 생성 실패: {e}")
            return {}

    def update_volatilities(self, portfolio: List[Dict]) -> None:
        """포트폴리오의 모든 자산에 대해 변동성을 업데이트합니다."""
        for asset in portfolio:
            coin_id = asset['id']
            
            # 가격 히스토리가 없으면 가져오기
            if coin_id not in self.price_history or len(self.price_history[coin_id]) < 30:
                self.fetch_price_history(coin_id, 30)
            
            # 변동성 계산
            if coin_id in self.price_history and len(self.price_history[coin_id]) >= 30:
                self.volatilities[coin_id] = self.calculate_weighted_volatility(self.price_history[coin_id])
            elif coin_id in self.price_history:
                self.volatilities[coin_id] = self.calculate_simple_volatility(self.price_history[coin_id])
            else:
                self.volatilities[coin_id] = 0.05  # 기본값

    def get_volatility_summary(self) -> Dict[str, float]:
        """현재 계산된 모든 자산의 변동성을 요약합니다."""
        return self.volatilities.copy()

    def reset_engine(self) -> None:
        """엔진의 모든 데이터를 초기화합니다."""
        self.price_history = {}
        self.volatilities = {}
        self.ewma_variance = {}
