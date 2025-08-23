"""
블록체인 연결 및 실제 잔액 조회 유틸리티 (하이브리드 전략)
- ZetaChain: 목업 데이터 (안정성)
- 다른 체인들: 실제 데이터 (현실성)
"""
import requests
from web3 import Web3
from pycoingecko import CoinGeckoAPI
import os
from typing import Dict, List

class BlockchainService:
    def __init__(self):
        self.coingecko = CoinGeckoAPI()
        
        # ZetaChain 테스트넷 설정 (목업 데이터 사용)
        self.use_zetachain_mock = True  # ZetaChain 연결 끊김 방지
        self.zetachain_rpc = "https://zetachain-athens-evm.blockpi.network/v1/rpc/public"
        self.w3_zeta = Web3(Web3.HTTPProvider(self.zetachain_rpc))
        
        # 이더리움 네트워크 설정 (메인넷) - 무료 RPC 노드들
        self.ethereum_rpc = os.getenv('ETHEREUM_RPC_URL', 'https://rpc.ankr.com/eth')
        self.ethereum_rpc_backup = "https://cloudflare-eth.com"
        self.w3_eth = Web3(Web3.HTTPProvider(self.ethereum_rpc))
        
        # 토큰 계약 주소들 (올바른 EIP-55 체크섬)
        self.token_contracts = {
            # 이더리움 메인넷
            'USDC': '0xA0b86a33E6411b8d8d78f2b5B3d1dd12b5c4C375',
            'WBTC': '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
            'LINK': '0x514910771AF9Ca656af840dff83E8264EcF986CA',
        }
        
        # ZetaChain 테스트넷 토큰 주소들 (Athens-3) - 목업 데이터용
        self.zetachain_contracts = {
            'tBTC': '0x13A0c5930C028511Dc02665E7285134B6d11A5f4',  # tBTC on ZetaChain Athens-3
            'tETH': '0xd97B1de3619ed2c6BEb3860147E30cA8A7dC9891',  # tETH on ZetaChain Athens-3
            'USDC.ETH': '0x0cbe0dF132a6c6B4a2974Fa1b7Fb953CF0Cc798a',  # USDC from Ethereum
        }
        
        # ERC-20 ABI (간단한 잔액 조회용)
        self.erc20_abi = [
            {
                "constant": True,
                "inputs": [{"name": "_owner", "type": "address"}],
                "name": "balanceOf",
                "outputs": [{"name": "balance", "type": "uint256"}],
                "type": "function"
            },
            {
                "constant": True,
                "inputs": [],
                "name": "decimals",
                "outputs": [{"name": "", "type": "uint8"}],
                "type": "function"
            }
        ]

    def get_eth_balance(self, wallet_address: str) -> float:
        """이더리움 잔액 조회 (백업 RPC 노드 포함)"""
        try:
            if not self.w3_eth.is_connected():
                # 백업 RPC 노드 시도
                try:
                    backup_w3 = Web3(Web3.HTTPProvider(self.ethereum_rpc_backup))
                    if backup_w3.is_connected():
                        balance_wei = backup_w3.eth.get_balance(wallet_address)
                        balance_eth = backup_w3.from_wei(balance_wei, 'ether')
                        return float(balance_eth)
                except Exception as backup_e:
                    print(f"백업 RPC 노드 연결 실패: {backup_e}")
                return 0.0
            
            balance_wei = self.w3_eth.eth.get_balance(wallet_address)
            balance_eth = self.w3_eth.from_wei(balance_wei, 'ether')
            return float(balance_eth)
        except Exception as e:
            print(f"ETH 잔액 조회 실패: {e}")
            # 백업 RPC 노드 시도
            try:
                backup_w3 = Web3(Web3.HTTPProvider(self.ethereum_rpc_backup))
                if backup_w3.is_connected():
                    balance_wei = backup_w3.eth.get_balance(wallet_address)
                    balance_eth = backup_w3.from_wei(balance_wei, 'ether')
                    return float(balance_eth)
            except Exception as backup_e:
                print(f"백업 RPC 노드 연결 실패: {backup_e}")
            return 0.0

    def get_zeta_balance(self, wallet_address: str) -> float:
        """ZetaChain 네이티브 ZETA 토큰 잔액 조회 (목업 데이터)"""
        if self.use_zetachain_mock:
            # 목업 데이터: 실제 ZetaChain 연결 대신 안정적인 데이터 반환
            return self._get_mock_zeta_balance(wallet_address)
        
        try:
            if not self.w3_zeta.is_connected():
                return 0.0
            
            balance_wei = self.w3_zeta.eth.get_balance(wallet_address)
            balance_zeta = self.w3_zeta.from_wei(balance_wei, 'ether')
            return float(balance_zeta)
        except Exception as e:
            print(f"ZETA 잔액 조회 실패: {e}")
            return 0.0

    def get_zetachain_token_balance(self, wallet_address: str, token_symbol: str) -> float:
        """ZetaChain 테스트넷의 ERC-20 토큰 잔액 조회 (목업 데이터)"""
        if self.use_zetachain_mock:
            # 목업 데이터: 실제 ZetaChain 연결 대신 안정적인 데이터 반환
            return self._get_mock_zetachain_token_balance(wallet_address, token_symbol)
        
        try:
            if token_symbol not in self.zetachain_contracts:
                return 0.0
            
            contract_address = self.zetachain_contracts[token_symbol]
            contract = self.w3_zeta.eth.contract(
                address=contract_address, 
                abi=self.erc20_abi
            )
            
            balance = contract.functions.balanceOf(wallet_address).call()
            decimals = contract.functions.decimals().call()
            
            # 토큰 단위로 변환
            balance_tokens = balance / (10 ** decimals)
            return float(balance_tokens)
        except Exception as e:
            print(f"ZetaChain {token_symbol} 잔액 조회 실패: {e}")
            return 0.0

    def get_erc20_balance(self, wallet_address: str, token_symbol: str) -> float:
        """ERC-20 토큰 잔액 조회 (백업 RPC 노드 포함)"""
        try:
            if token_symbol not in self.token_contracts:
                return 0.0
            
            contract_address = self.token_contracts[token_symbol]
            contract = self.w3_eth.eth.contract(
                address=contract_address, 
                abi=self.erc20_abi
            )
            
            balance = contract.functions.balanceOf(wallet_address).call()
            decimals = contract.functions.decimals().call()
            
            # 토큰 단위로 변환
            balance_tokens = balance / (10 ** decimals)
            return float(balance_tokens)
        except Exception as e:
            print(f"{token_symbol} 잔액 조회 실패: {e}")
            # 백업 RPC 노드 시도
            try:
                backup_w3 = Web3(Web3.HTTPProvider(self.ethereum_rpc_backup))
                if backup_w3.is_connected():
                    contract = backup_w3.eth.contract(
                        address=contract_address, 
                        abi=self.erc20_abi
                    )
                    balance = contract.functions.balanceOf(wallet_address).call()
                    decimals = contract.functions.decimals().call()
                    balance_tokens = balance / (10 ** decimals)
                    return float(balance_tokens)
            except Exception as backup_e:
                print(f"백업 RPC 노드 {token_symbol} 잔액 조회 실패: {backup_e}")
            return 0.0

    def _get_mock_zeta_balance(self, wallet_address: str) -> float:
        """ZetaChain ZETA 목업 잔액 (안정적인 데이터)"""
        # 지갑 주소 기반으로 일관된 목업 데이터 생성
        import hashlib
        hash_obj = hashlib.md5(wallet_address.encode())
        hash_hex = hash_obj.hexdigest()
        
        # 해시값을 기반으로 일관된 목업 잔액 생성
        base_balance = int(hash_hex[:8], 16) % 10000 / 10000  # 0.0000 ~ 0.9999
        return round(base_balance + 0.5, 4)  # 0.5 ~ 1.4999

    def _get_mock_zetachain_token_balance(self, wallet_address: str, token_symbol: str) -> float:
        """ZetaChain ERC-20 토큰 목업 잔액 (안정적인 데이터)"""
        import hashlib
        hash_obj = hashlib.md5((wallet_address + token_symbol).encode())
        hash_hex = hash_obj.hexdigest()
        
        # 토큰별로 다른 범위의 목업 잔액
        if token_symbol == 'tBTC':
            base_balance = int(hash_hex[:8], 16) % 100 / 1000000  # 0.000000 ~ 0.000099
            return round(base_balance + 0.0001, 6)
        elif token_symbol == 'tETH':
            base_balance = int(hash_hex[:8], 16) % 1000 / 100000  # 0.00000 ~ 0.00999
            return round(base_balance + 0.01, 5)
        elif token_symbol == 'USDC.ETH':
            base_balance = int(hash_hex[:8], 16) % 1000 / 100  # 0.00 ~ 9.99
            return round(base_balance + 10, 2)
        else:
            return 0.0

    def get_token_prices(self) -> Dict[str, float]:
        """CoinGecko에서 실시간 토큰 가격 조회"""
        try:
            prices = self.coingecko.get_price(
                ids=['ethereum', 'usd-coin', 'wrapped-bitcoin', 'chainlink', 'zetachain'],
                vs_currencies='usd'
            )
            
            return {
                'ETH': prices['ethereum']['usd'],
                'USDC': prices['usd-coin']['usd'],
                'WBTC': prices['wrapped-bitcoin']['usd'],
                'LINK': prices['chainlink']['usd'],
                'ZETA': prices['zetachain']['usd'],
                # ZetaChain 테스트넷 토큰들은 메인넷 가격 사용
                'tBTC': prices['wrapped-bitcoin']['usd'],
                'tETH': prices['ethereum']['usd'],
                'USDC.ETH': prices['usd-coin']['usd']
            }
        except Exception as e:
            print(f"가격 조회 실패: {e}")
            # 기본값 반환
            return {
                'ETH': 2000.0,
                'USDC': 1.0,
                'WBTC': 30000.0,
                'LINK': 12.0,
                'ZETA': 0.5,
                'tBTC': 30000.0,
                'tETH': 2000.0,
                'USDC.ETH': 1.0
            }

    def get_portfolio_balances(self, wallet_address: str) -> List[Dict]:
        """실제 지갑 주소에서 포트폴리오 잔액 조회 (하이브리드 전략)"""
        if not wallet_address:
            # 지갑 주소가 없으면 시뮬레이션 데이터 반환
            return self._get_demo_balances()
        
        try:
            print(f"지갑 주소 {wallet_address}에 대한 하이브리드 잔액 조회 시작")
            balances = []
            
            # 1. ZetaChain 토큰들 (목업 데이터 - 안정적)
            try:
                zeta_balance = self.get_zeta_balance(wallet_address)
                if zeta_balance > 0:
                    balances.append({
                        "token": "ZETA",
                        "symbol": "ZETA",
                        "balance": f"{zeta_balance:.6f}",
                        "value": f"{zeta_balance * self._get_zeta_price():.2f}",
                        "change": "+0.0%",
                        "isPositive": True,
                        "source": "ZetaChain (Mock)"
                    })
                    print(f"ZETA 목업 잔액 조회 성공: {zeta_balance}")
            except Exception as e:
                print(f"ZETA 목업 잔액 조회 실패: {e}")
            
            # ZetaChain ERC-20 토큰들 (목업 데이터)
            for symbol in ['tBTC', 'tETH', 'USDC.ETH']:
                try:
                    balance = self.get_zetachain_token_balance(wallet_address, symbol)
                    if balance > 0:
                        balances.append({
                            "token": symbol,
                            "symbol": symbol,
                            "balance": f"{balance:.6f}",
                            "value": f"{balance * self._get_token_price(symbol):.2f}",
                            "change": "+0.0%",
                            "isPositive": True,
                            "source": "ZetaChain (Mock)"
                        })
                        print(f"{symbol} 목업 잔액 조회 성공: {balance}")
                except Exception as e:
                    print(f"{symbol} 목업 잔액 조회 실패: {e}")
            
            # 2. 이더리움 메인넷 토큰들 (실제 데이터)
            try:
                eth_balance = self.get_eth_balance(wallet_address)
                if eth_balance > 0:
                    balances.append({
                        "token": "ETH",
                        "symbol": "ETH",
                        "balance": f"{eth_balance:.6f}",
                        "value": f"{eth_balance * self._get_eth_price():.2f}",
                        "change": "+0.0%",
                        "isPositive": True,
                        "source": "Ethereum (Real)"
                    })
                    print(f"ETH 실제 잔액 조회 성공: {eth_balance}")
            except Exception as e:
                print(f"ETH 실제 잔액 조회 실패: {e}")
            
            # 이더리움 ERC-20 토큰들 (실제 데이터)
            for symbol in ['USDC', 'WBTC', 'LINK']:
                try:
                    balance = self.get_erc20_balance(wallet_address, symbol)
                    if balance > 0:
                        balances.append({
                            "token": symbol,
                            "symbol": symbol,
                            "balance": f"{balance:.6f}",
                            "value": f"{balance * self._get_token_price(symbol):.2f}",
                            "change": "+0.0%",
                            "isPositive": True,
                            "source": "Ethereum (Real)"
                        })
                        print(f"{symbol} 실제 잔액 조회 성공: {balance}")
                except Exception as e:
                    print(f"{symbol} 실제 잔액 조회 실패: {e}")
            
            print(f"하이브리드 잔액 조회 완료: ZetaChain(목업) + Ethereum(실제) = 총 {len(balances)}개 토큰")
            return balances if balances else self._get_demo_balances()
            
        except Exception as e:
            print(f"하이브리드 포트폴리오 조회 전체 실패: {e}")
            return self._get_demo_balances()

    def _get_zeta_price(self) -> float:
        """ZETA 토큰 가격 조회"""
        try:
            prices = self.coingecko.get_price(ids=['zetachain'], vs_currencies='usd')
            return prices['zetachain']['usd']
        except:
            return 0.5  # 기본값

    def _get_eth_price(self) -> float:
        """ETH 토큰 가격 조회"""
        try:
            prices = self.coingecko.get_price(ids=['ethereum'], vs_currencies='usd')
            return prices['ethereum']['usd']
        except:
            return 2000.0  # 기본값

    def _get_token_price(self, token_symbol: str) -> float:
        """특정 토큰 가격 조회"""
        try:
            prices = self.get_token_prices()
            return prices.get(token_symbol, 1.0)
        except:
            return 1.0  # 기본값

    def _get_price_changes(self) -> Dict:
        """24시간 가격 변화율 조회 (실제로는 API에서 가져와야 함)"""
        try:
            # CoinGecko에서 24시간 변화율 포함된 데이터 조회
            market_data = self.coingecko.get_price(
                ids=['ethereum', 'usd-coin', 'wrapped-bitcoin', 'chainlink', 'zetachain'],
                vs_currencies='usd',
                include_24hr_change=True
            )
            
            return {
                'ETH': {
                    'change': f"{market_data['ethereum'].get('usd_24h_change', 0):.1f}%",
                    'isPositive': market_data['ethereum'].get('usd_24h_change', 0) >= 0
                },
                'USDC': {
                    'change': f"{market_data['usd-coin'].get('usd_24h_change', 0):.1f}%",
                    'isPositive': market_data['usd-coin'].get('usd_24h_change', 0) >= 0
                },
                'WBTC': {
                    'change': f"{market_data['wrapped-bitcoin'].get('usd_24h_change', 0):.1f}%",
                    'isPositive': market_data['wrapped-bitcoin'].get('usd_24h_change', 0) >= 0
                },
                'LINK': {
                    'change': f"{market_data['chainlink'].get('usd_24h_change', 0):.1f}%",
                    'isPositive': market_data['chainlink'].get('usd_24h_change', 0) >= 0
                },
                'ZETA': {
                    'change': f"{market_data['zetachain'].get('usd_24h_change', 0):.1f}%",
                    'isPositive': market_data['zetachain'].get('usd_24h_change', 0) >= 0
                }
            }
        except:
            # 기본값 반환
            return {
                'ETH': {'change': '+2.5%', 'isPositive': True},
                'USDC': {'change': '0.0%', 'isPositive': True},
                'WBTC': {'change': '+1.8%', 'isPositive': True},
                'LINK': {'change': '+5.2%', 'isPositive': True}
            }

    def _get_demo_balances(self) -> List[Dict]:
        """데모 데이터 (지갑 연결이 안 된 경우)"""
        return [
            {
                "token": "ETH",
                "symbol": "ETH",
                "balance": "0.000",
                "value": "0.00",
                "change": "+0.0%",
                "isPositive": True,
                "source": "Demo"
            },
            {
                "token": "USDC",
                "symbol": "USDC",
                "balance": "0.00",
                "value": "0.00",
                "change": "0.0%",
                "isPositive": True,
                "source": "Demo"
            }
        ]

    def calculate_total_portfolio_value(self, wallet_address: str) -> Dict:
        """총 포트폴리오 가치 계산"""
        balances = self.get_portfolio_balances(wallet_address)
        
        # 정확한 총 자산 계산 (개별 토큰 가치 합계)
        total_value = 0.0
        total_weighted_change = 0.0
        
        for balance in balances:
            value = float(balance['value'])
            total_value += value
            
            # 가중 평균 변화율 계산
            change_str = balance['change'].replace('%', '').replace('+', '')
            change_value = float(change_str) if change_str else 0.0
            total_weighted_change += value * change_value
        
        # 가중 평균 변화율
        weighted_change = total_weighted_change / total_value if total_value > 0 else 0.0
        
        # 활성 주문 수 (실제 구현 시 주문 시스템과 연동)
        active_orders = len(balances) if balances else 0
        
        # 월간 수익 (간단한 예측 계산)
        monthly_profit = total_value * 0.05 if total_value > 0 else 0  # 5% 가정
        
        return {
            "totalValue": f"{total_value:.2f}",
            "totalChange": f"{'+' if weighted_change >= 0 else ''}{weighted_change:.1f}%",
            "isTotalPositive": weighted_change >= 0,
            "activeOrders": active_orders,
            "monthlyProfit": f"${'+' if monthly_profit >= 0 else ''}{monthly_profit:.0f}"
        }
