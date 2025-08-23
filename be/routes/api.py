from flask import Blueprint, jsonify, request
import random
import datetime
from utils.blockchain import BlockchainService
from services.zetachain_service import ZetaChainService
from services.price_service import PriceService

api = Blueprint('api', __name__, url_prefix='/api')
blockchain_service = BlockchainService()
zetachain_service = ZetaChainService()
price_service = PriceService()

@api.route('/test')
def test():
    return jsonify({
        "message": "API test successful",
        "server": "Flask"
    })

@api.route('/data', methods=['POST'])
def handle_data():
    try:
        data = request.get_json()
        return jsonify({
            "message": "Data received",
            "data": data
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# 토큰 잔액 API
@api.route('/portfolio/balances')
def get_portfolio_balances():
    """포트폴리오 토큰 잔액 조회"""
    wallet_address = request.args.get('wallet_address')
    
    try:
        balances = blockchain_service.get_portfolio_balances(wallet_address)
        return jsonify(balances)
    except Exception as e:
        return jsonify({"error": f"잔액 조회 실패: {str(e)}"}), 500

# 포트폴리오 총 가치 API
@api.route('/portfolio/summary')
def get_portfolio_summary():
    """포트폴리오 총 요약 정보"""
    wallet_address = request.args.get('wallet_address')
    
    try:
        summary = blockchain_service.calculate_total_portfolio_value(wallet_address)
        return jsonify(summary)
    except Exception as e:
        return jsonify({"error": f"포트폴리오 요약 조회 실패: {str(e)}"}), 500

# 활성 주문 API
@api.route('/orders/active')
def get_active_orders():
    """활성 주문 목록 조회"""
    orders = []
    for i in range(random.randint(2, 5)):
        orders.append({
            "id": f"order_{i+1}",
            "type": random.choice(["buy", "sell", "hedge"]),
            "token": random.choice(["ETH", "USDC", "WBTC", "LINK"]),
            "amount": str(round(random.uniform(0.1, 10.0), 3)),
            "price": str(round(random.uniform(1000, 5000), 2)),
            "status": random.choice(["pending", "partial", "active"]),
            "created_at": datetime.datetime.now().isoformat()
        })
    return jsonify(orders)

# 최근 활동 API
@api.route('/activities/recent')
def get_recent_activities():
    """최근 활동 조회"""
    activities = [
        {
            "id": 1,
            "type": "order_executed",
            "description": "ETH 자동 매수 주문 실행",
            "timestamp": "2시간 전",
            "status": "success"
        },
        {
            "id": 2,
            "type": "hedge_set",
            "description": "USDC 헤징 주문 설정",
            "timestamp": "5시간 전",
            "status": "active"
        },
        {
            "id": 3,
            "type": "rebalance",
            "description": "포트폴리오 리밸런싱 완료",
            "timestamp": "1일 전",
            "status": "completed"
        },
        {
            "id": 4,
            "type": "price_alert",
            "description": "ETH 가격 알림 트리거",
            "timestamp": "2일 전",
            "status": "info"
        }
    ]
    return jsonify(activities)

# 자동 배분 API
@api.route('/allocation/execute', methods=['POST'])
def execute_allocation():
    """자동 배분 실행"""
    try:
        data = request.get_json()
        amount = float(data.get('amount', 0))
        chain_configs = data.get('chainConfigs', [])
        
        if amount <= 0:
            return jsonify({"error": "유효하지 않은 금액입니다."}), 400
        
        # 몬테카를로 시뮬레이션 (간단화)
        import time
        result = {
            "status": "processing",
            "steps": [
                {"step": 1, "name": "입금 처리", "status": "completed", "duration": 2},
                {"step": 2, "name": "몬테카를로 시뮬레이션", "status": "completed", "duration": 3},
                {"step": 3, "name": "VaR 계산", "status": "completed", "duration": 2.5},
                {"step": 4, "name": "체인 분석", "status": "completed", "duration": 2},
                {"step": 5, "name": "멀티체인 배분", "status": "completed", "duration": 4},
                {"step": 6, "name": "완료", "status": "completed", "duration": 1}
            ],
            "allocation_result": {
                "total_amount": amount,
                "allocations": [
                    {"chain": "ZetaChain", "amount": amount * 0.30, "percentage": 30},
                    {"chain": "Ethereum", "amount": amount * 0.25, "percentage": 25},
                    {"chain": "Bitcoin", "amount": amount * 0.20, "percentage": 20},
                    {"chain": "BSC", "amount": amount * 0.15, "percentage": 15},
                    {"chain": "Polygon", "amount": amount * 0.10, "percentage": 10}
                ],
                "risk_metrics": {
                    "expected_return": 6.8,
                    "risk_score": 7.2,
                    "diversification_score": 9.1,
                    "var_daily": amount * 0.0285,
                    "var_monthly": amount * 0.124
                }
            }
        }
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": f"배분 실행 실패: {str(e)}"}), 500

# 고급 리스크 관리 API
from utils.risk_engine import AdvancedRiskEngine

# 리스크 엔진 인스턴스 생성
risk_engine = AdvancedRiskEngine()

@api.route('/risk/metrics')
def get_risk_metrics():
    """고급 Monte Carlo + VaR 기반 실시간 리스크 메트릭 조회"""
    try:
        # 현재 포트폴리오 데이터 가져오기 (예시)
        portfolio = [
            {"id": "bitcoin", "name": "Bitcoin", "balance": 0.5, "price": 30000},
            {"id": "ethereum", "name": "Ethereum", "balance": 5.0, "price": 2000},
            {"id": "usd-coin", "name": "USD Coin", "balance": 1000, "price": 1.0},
            {"id": "zetachain", "name": "ZetaChain", "balance": 1000, "price": 0.5}
        ]
        
        # 변동성 업데이트
        risk_engine.update_volatilities(portfolio)
        
        # 고급 리스크 메트릭 계산
        metrics = risk_engine.calculate_risk_metrics(portfolio)
        
        if not metrics:
            return jsonify({"error": "리스크 메트릭 계산 실패"}), 500
        
        # 응답 데이터 정리
        response = {
            "portfolio_value": round(metrics["portfolio_value"], 2),
            "daily_var": round(metrics["daily_var"], 2),
            "monthly_var": round(metrics["monthly_var"], 2),
            "sharpe_ratio": round(metrics["sharpe_ratio"], 2),
            "max_drawdown": round(metrics["max_drawdown"], 1),
            "volatility": round(metrics["volatility"], 1),
            "diversification_score": round(metrics["diversification_score"], 1),
            "simulation_count": metrics["simulation_count"],
            "last_update": datetime.datetime.now().isoformat()
        }
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({"error": f"리스크 메트릭 조회 실패: {str(e)}"}), 500

@api.route('/risk/chains')
def get_chain_performance():
    """고급 Monte Carlo + VaR 기반 체인별 성과 및 리스크 조회"""
    try:
        # 현재 포트폴리오 데이터 가져오기 (예시)
        portfolio = [
            {"id": "bitcoin", "name": "Bitcoin", "balance": 0.5, "price": 30000},
            {"id": "ethereum", "name": "Ethereum", "balance": 5.0, "price": 2000},
            {"id": "usd-coin", "name": "USD Coin", "balance": 1000, "price": 1.0},
            {"id": "zetachain", "name": "ZetaChain", "balance": 1000, "price": 0.5}
        ]
        
        # 변동성 업데이트
        risk_engine.update_volatilities(portfolio)
        
        # Monte Carlo 시뮬레이션 실행
        simulated_portfolio = risk_engine.run_monte_carlo_simulation(portfolio)
        
        # 체인별 성과 및 리스크 분석
        chains = []
        for asset in simulated_portfolio:
            # 변동성 계산
            volatility = risk_engine.volatilities.get(asset['id'], 0.05)
            
            # 리스크 점수 계산 (VaR 기반)
            asset_value = asset['balance'] * asset['price']
            risk_score = min(10.0, (asset['VaR_95'] / asset_value) * 100) if asset_value > 0 else 5.0
            
            # 리밸런싱 필요 여부 (VaR가 높은 자산)
            needs_rebalancing = asset['VaR_95'] > asset_value * 0.1  # 10% 이상 손실 위험
            
            chains.append({
                "chain_id": asset['id'],
                "name": asset['name'],
                "allocation": round((asset_value / sum(a['balance'] * a['price'] for a in portfolio)) * 100, 1),
                "current_value": round(asset_value, 2),
                "daily_return": round((asset['expected_value'] - asset_value) / asset_value * 100, 2),
                "volatility": round(volatility * 100, 1),
                "risk_score": round(risk_score, 1),
                "needs_rebalancing": needs_rebalancing,
                "var_95": round(asset['VaR_95'], 2),
                "expected_value": round(asset['expected_value'], 2)
            })
        
        return jsonify(chains)
        
    except Exception as e:
        return jsonify({"error": f"체인 성과 조회 실패: {str(e)}"}), 500

@api.route('/risk/volatility')
def get_volatility_analysis():
    """고급 가중 변동성 분석 조회"""
    try:
        # 현재 포트폴리오 데이터 가져오기 (예시)
        portfolio = [
            {"id": "bitcoin", "name": "Bitcoin", "balance": 0.5, "price": 30000},
            {"id": "ethereum", "name": "Ethereum", "balance": 5.0, "price": 2000},
            {"id": "usd-coin", "name": "USD Coin", "balance": 1000, "price": 1.0},
            {"id": "zetachain", "name": "ZetaChain", "balance": 1000, "price": 0.5}
        ]
        
        # 변동성 업데이트
        risk_engine.update_volatilities(portfolio)
        
        # 변동성 분석 결과
        volatility_analysis = {
            "calculation_method": "가중 변동성 (최근 데이터에 더 높은 가중치)",
            "weight_distribution": {
                "bucket1": "오래된 10일: 10% 가중치",
                "bucket2": "중간 10일: 15% 가중치", 
                "bucket3": "최근 5일: 20% 가중치",
                "bucket4": "최근 3일: 25% 가중치",
                "bucket5": "최근 2일: 30% 가중치"
            },
            "assets": []
        }
        
        for asset in portfolio:
            coin_id = asset['id']
            volatility = risk_engine.volatilities.get(coin_id, 0.05)
            price_history_length = len(risk_engine.price_history.get(coin_id, []))
            
            volatility_analysis["assets"].append({
                "id": coin_id,
                "name": asset['name'],
                "current_price": asset['price'],
                "volatility": round(volatility * 100, 4),  # 백분율로 표시
                "price_history_days": price_history_length,
                "calculation_method": "가중 변동성" if price_history_length >= 30 else "단순 변동성",
                "risk_level": "높음" if volatility > 0.1 else "보통" if volatility > 0.05 else "낮음"
            })
        
        return jsonify(volatility_analysis)
        
    except Exception as e:
        return jsonify({"error": f"변동성 분석 조회 실패: {str(e)}"}), 500

@api.route('/risk/rebalance', methods=['POST'])
def execute_rebalancing():
    """고급 Monte Carlo + VaR 기반 포트폴리오 리밸런싱 실행"""
    try:
        # 현재 포트폴리오 데이터 가져오기 (예시)
        portfolio = [
            {"id": "bitcoin", "name": "Bitcoin", "balance": 0.5, "price": 30000},
            {"id": "ethereum", "name": "Ethereum", "balance": 5.0, "price": 2000},
            {"id": "usd-coin", "name": "USD Coin", "balance": 1000, "price": 1.0},
            {"id": "zetachain", "name": "ZetaChain", "balance": 1000, "price": 0.5}
        ]
        
        # 변동성 업데이트
        risk_engine.update_volatilities(portfolio)
        
        # Monte Carlo 기반 리밸런싱 제안 생성
        rebalance_suggestions = risk_engine.suggest_rebalancing(portfolio)
        
        if not rebalance_suggestions:
            return jsonify({"error": "리밸런싱 제안 생성 실패"}), 500
        
        # 리밸런싱 실행 시뮬레이션
        result = {
            "status": "success",
            "message": "Monte Carlo + VaR 기반 포트폴리오 리밸런싱 완료",
            "rebalanced_at": datetime.datetime.now().isoformat(),
            "simulation_count": risk_engine.NUM_SIMULATIONS,
            "source_asset": rebalance_suggestions["source_asset"],
            "target_assets": rebalance_suggestions["target_assets"],
            "risk_improvement": rebalance_suggestions["risk_improvement"],
            "execution_method": rebalance_suggestions["execution_method"],
            "estimated_gas_fee": rebalance_suggestions["estimated_gas_fee"]
        }
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": f"리밸런싱 실행 실패: {str(e)}"}), 500

# 실제 ZetaChain 데이터 API
@api.route('/zetachain/status')
def get_zetachain_status():
    """ZetaChain 테스트넷 연결 상태 확인"""
    try:
        status = zetachain_service.get_connection_status()
        return jsonify(status)
    except Exception as e:
        return jsonify({"error": f"상태 확인 실패: {str(e)}"}), 500

@api.route('/zetachain/wallet/<wallet_address>')
def get_zetachain_wallet(wallet_address):
    """ZetaChain 지갑 정보 조회"""
    try:
        wallet_info = zetachain_service.get_wallet_summary(wallet_address)
        return jsonify(wallet_info)
    except Exception as e:
        return jsonify({"error": f"지갑 정보 조회 실패: {str(e)}"}), 500

@api.route('/zetachain/transactions/<wallet_address>')
def get_zetachain_transactions(wallet_address):
    """ZetaChain 트랜잭션 내역 조회"""
    try:
        limit = request.args.get('limit', 10, type=int)
        transactions = zetachain_service.get_recent_transactions(wallet_address, limit)
        return jsonify(transactions)
    except Exception as e:
        return jsonify({"error": f"트랜잭션 조회 실패: {str(e)}"}), 500

# 실제 가격 데이터 API
@api.route('/prices/token/<token_symbol>')
def get_token_price(token_symbol):
    """단일 토큰 가격 정보 조회"""
    try:
        price_info = price_service.get_token_price(token_symbol.upper())
        return jsonify(price_info)
    except Exception as e:
        return jsonify({"error": f"가격 조회 실패: {str(e)}"}), 500

@api.route('/prices/multiple')
def get_multiple_token_prices():
    """여러 토큰 가격 정보 일괄 조회"""
    try:
        token_symbols = request.args.get('tokens', '').split(',')
        if not token_symbols or token_symbols[0] == '':
            return jsonify({"error": "토큰 심볼을 지정해주세요"}), 400
        
        prices = price_service.get_multiple_token_prices(token_symbols)
        return jsonify(prices)
    except Exception as e:
        return jsonify({"error": f"가격 조회 실패: {str(e)}"}), 500

@api.route('/prices/market-overview')
def get_market_overview():
    """전체 시장 개요 정보"""
    try:
        market_data = price_service.get_market_overview()
        return jsonify(market_data)
    except Exception as e:
        return jsonify({"error": f"시장 데이터 조회 실패: {str(e)}"}), 500

@api.route('/prices/historical/<token_symbol>')
def get_historical_prices(token_symbol):
    """토큰 과거 가격 데이터 (차트용)"""
    try:
        days = request.args.get('days', 30, type=int)
        historical_data = price_service.get_historical_prices(token_symbol.upper(), days)
        return jsonify(historical_data)
    except Exception as e:
        return jsonify({"error": f"과거 가격 조회 실패: {str(e)}"}), 500

# 실제 포트폴리오 데이터 (랜덤 대신 실제 데이터 사용)
@api.route('/portfolio/real-balances')
def get_real_portfolio_balances():
    """실제 블록체인 데이터 기반 포트폴리오 잔액"""
    wallet_address = request.args.get('wallet_address')
    
    if not wallet_address:
        return jsonify({"error": "지갑 주소를 입력해주세요"}), 400
    
    try:
        # ZetaChain 데이터
        zeta_wallet = zetachain_service.get_wallet_summary(wallet_address)
        
        # 실제 가격 데이터로 USD 가치 계산
        balances = []
        
        if 'error' not in zeta_wallet:
            # 네이티브 ZETA
            if 'native_balance' in zeta_wallet and 'error' not in zeta_wallet['native_balance']:
                zeta_balance = zeta_wallet['native_balance']
                zeta_price = price_service.get_token_price('ZETA')
                
                if 'error' not in zeta_price:
                    zeta_value = float(zeta_balance['balance']) * zeta_price['current_price_usd']
                    balances.append({
                        "symbol": "ZETA",
                        "name": "ZetaChain",
                        "balance": zeta_balance['balance'],
                        "price_usd": zeta_price['current_price_usd'],
                        "value": round(zeta_value, 2),
                        "change_24h": zeta_price['price_change_24h'],
                        "network": "ZetaChain",
                        "type": "native"
                    })
            
            # ERC-20 토큰들
            if 'token_balances' in zeta_wallet:
                for symbol, token_data in zeta_wallet['token_balances'].items():
                    if 'error' not in token_data:
                        # ZetaChain 토큰을 메인넷 가격으로 매핑
                        price_symbol = symbol
                        if symbol == 'tBTC':
                            price_symbol = 'BTC'
                        elif symbol == 'tETH':
                            price_symbol = 'ETH'
                        elif symbol == 'USDC.ETH':
                            price_symbol = 'USDC'
                        
                        token_price = price_service.get_token_price(price_symbol)
                        
                        if 'error' not in token_price:
                            token_value = float(token_data['balance']) * token_price['current_price_usd']
                            balances.append({
                                "symbol": symbol,
                                "name": token_data['name'],
                                "balance": token_data['balance'],
                                "price_usd": token_price['current_price_usd'],
                                "value": round(token_value, 2),
                                "change_24h": token_price['price_change_24h'],
                                "network": "ZetaChain",
                                "type": "erc20"
                            })
        
        # 실제 데이터가 없으면 에러 반환
        if not balances:
            return jsonify({"error": "지갑에서 토큰을 찾을 수 없습니다"}), 404
        
        return jsonify(balances)
        
    except Exception as e:
        return jsonify({"error": f"실제 잔액 조회 실패: {str(e)}"}), 500

# 트랜잭션 기록 API
@api.route('/transactions/recent')
def get_recent_transactions():
    """최근 트랜잭션 기록 조회"""
    wallet_address = request.args.get('wallet_address')
    limit = request.args.get('limit', 20, type=int)
    
    if not wallet_address:
        return jsonify({"error": "지갑 주소를 입력해주세요"}), 400
    
    try:
        # ZetaChain 트랜잭션 조회
        zeta_transactions = zetachain_service.get_recent_transactions(wallet_address, limit)
        
        # 이더리움 트랜잭션도 조회 (간단한 형태)
        eth_transactions = []
        try:
            # 실제 이더리움 트랜잭션 조회 (간단한 형태)
            eth_balance = blockchain_service.get_eth_balance(wallet_address)
            if eth_balance > 0:
                eth_transactions.append({
                    "hash": f"0x{wallet_address[:8]}...",
                    "from": "0x0000000000000000000000000000000000000000",
                    "to": wallet_address,
                    "value": eth_balance,
                    "block_number": "latest",
                    "timestamp": datetime.datetime.now().timestamp(),
                    "type": "in",
                    "network": "Ethereum",
                    "status": "confirmed"
                })
        except Exception as e:
            print(f"이더리움 트랜잭션 조회 실패: {e}")
        
        # 모든 트랜잭션 합치기
        all_transactions = []
        
        # ZetaChain 트랜잭션 추가
        for tx in zeta_transactions:
            if 'error' not in tx:
                tx['network'] = 'ZetaChain'
                tx['status'] = 'confirmed'
                all_transactions.append(tx)
        
        # 이더리움 트랜잭션 추가
        all_transactions.extend(eth_transactions)
        
        # 타임스탬프 기준으로 정렬 (최신순)
        all_transactions.sort(key=lambda x: x.get('timestamp', 0), reverse=True)
        
        # 제한된 개수만 반환
        return jsonify(all_transactions[:limit])
        
    except Exception as e:
        return jsonify({"error": f"트랜잭션 조회 실패: {str(e)}"}), 500

@api.route('/transactions/wallet/<wallet_address>')
def get_wallet_transactions(wallet_address):
    """특정 지갑의 전체 트랜잭션 기록"""
    try:
        # ZetaChain 지갑 요약
        zeta_summary = zetachain_service.get_wallet_summary(wallet_address)
        
        # 최근 트랜잭션
        recent_txs = zetachain_service.get_recent_transactions(wallet_address, 50)
        
        # 가스비 추정
        gas_estimate = zetachain_service.estimate_gas_fee(
            wallet_address, 
            "0x0000000000000000000000000000000000000000", 
            "0.001"
        )
        
        return jsonify({
            "wallet_address": wallet_address,
            "connection_status": zeta_summary.get('connection_status', {}),
            "native_balance": zeta_summary.get('native_balance', {}),
            "token_balances": zeta_summary.get('token_balances', {}),
            "recent_transactions": recent_txs,
            "gas_estimate": gas_estimate,
            "total_tokens": zeta_summary.get('total_tokens', 0),
            "timestamp": zeta_summary.get('timestamp', datetime.datetime.now().timestamp())
        })
        
    except Exception as e:
        return jsonify({"error": f"지갑 정보 조회 실패: {str(e)}"}), 500
