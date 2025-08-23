import os
import requests
from web3 import Web3
from typing import Dict, List, Optional
import json

class ZetaChainService:
    def __init__(self):
        # ZetaChain RPC 설정 (테스트넷 + 메인넷 폴백)
        self.testnet_rpc = "https://rpc.ankr.com/zetachain_evm_athens_testnet"
        self.mainnet_rpc = "https://zetachain-evm.blockpi.network/v1/rpc/public"
        self.backup_rpc = "https://rpc.zetachain.com"
        
        # 체인 ID 설정
        self.testnet_chain_id = 7001
        self.mainnet_chain_id = 7000
        
        self.explorer_api = "https://explorer.zetachain.com/api"
        
        # Web3 연결 (테스트넷 우선, 실패시 메인넷으로 폴백)
        self.w3 = None
        self.current_network = "unknown"
        self._initialize_connection()
        
        # ZetaChain 토큰 컨트랙트 주소 (테스트넷 + 메인넷)
        self.token_contracts = {
            "tBTC": "0x48f80608B672DC30DC7e3dbBd0343c2f02c6029c",
            "tETH": "0x13A0c5930C028511Dc02665E7285134B6d11A6f0B",
            "USDC.ETH": "0x91d17eCF48c8a5C7C3f90aB835c0C1A9F4B0E1B2",
            "ZETA": "0x0000000000000000000000000000000000000000"  # 네이티브 토큰
        }
        
        # ERC-20 ABI (간단한 버전)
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
            },
            {
                "constant": True,
                "inputs": [],
                "name": "symbol",
                "outputs": [{"name": "", "type": "string"}],
                "type": "function"
            }
        ]

    def _initialize_connection(self):
        """ZetaChain 연결 초기화 (테스트넷 우선, 실패시 메인넷으로 폴백)"""
        # 테스트넷 연결 시도
        try:
            testnet_w3 = Web3(Web3.HTTPProvider(self.testnet_rpc))
            if testnet_w3.is_connected():
                self.w3 = testnet_w3
                self.current_network = "testnet"
                print("ZetaChain 테스트넷 연결 성공")
                return
        except Exception as e:
            print(f"테스트넷 연결 실패: {e}")

        # 메인넷 연결 시도
        try:
            mainnet_w3 = Web3(Web3.HTTPProvider(self.mainnet_rpc))
            if mainnet_w3.is_connected():
                self.w3 = mainnet_w3
                self.current_network = "mainnet"
                print("ZetaChain 메인넷 연결 성공")
                return
        except Exception as e:
            print(f"메인넷 연결 실패: {e}")

        # 백업 RPC 연결 시도
        try:
            backup_w3 = Web3(Web3.HTTPProvider(self.backup_rpc))
            if backup_w3.is_connected():
                self.w3 = backup_w3
                self.current_network = "backup"
                print("ZetaChain 백업 RPC 연결 성공")
                return
        except Exception as e:
            print(f"백업 RPC 연결 실패: {e}")

        # 모든 연결 실패
        print("ZetaChain 모든 RPC 연결 실패")
        self.w3 = None
        self.current_network = "disconnected"

    def _ensure_connection(self):
        """연결이 끊어진 경우 재연결 시도"""
        if self.w3 is None or not self.w3.is_connected():
            self._initialize_connection()

    def get_connection_status(self) -> Dict[str, any]:
        """ZetaChain 연결 상태 확인 (테스트넷/메인넷 자동 감지)"""
        try:
            self._ensure_connection()
            
            if self.w3 is None:
                return {
                    "connected": False,
                    "error": "모든 RPC 노드 연결 실패",
                    "chain_id": 0,
                    "rpc_url": "연결 없음",
                    "network": "disconnected"
                }
            
            is_connected = self.w3.is_connected()
            latest_block = self.w3.eth.block_number if is_connected else 0
            current_chain_id = self.w3.eth.chain_id if is_connected else 0
            
            return {
                "connected": is_connected,
                "latest_block": latest_block,
                "chain_id": current_chain_id,
                "rpc_url": self.w3.provider.endpoint_uri,
                "network": self.current_network,
                "status": "연결됨" if is_connected else "연결 안됨"
            }
        except Exception as e:
            return {
                "connected": False,
                "error": str(e),
                "chain_id": 0,
                "rpc_url": "오류 발생",
                "network": "error",
                "status": "연결 오류"
            }

    def get_native_balance(self, wallet_address: str) -> Dict[str, any]:
        """ZETA 네이티브 토큰 잔액 조회"""
        try:
            self._ensure_connection()
            
            if self.w3 is None:
                return {"error": "ZetaChain 연결이 없습니다."}
            
            if not self.w3.is_address(wallet_address):
                return {"error": "유효하지 않은 지갑 주소입니다."}
            
            balance_wei = self.w3.eth.get_balance(wallet_address)
            balance_zeta = self.w3.from_wei(balance_wei, 'ether')
            
            return {
                "symbol": "ZETA",
                "name": "ZetaChain",
                "balance": str(balance_zeta),
                "balance_wei": balance_wei,
                "decimals": 18,
                "type": "native",
                "network": self.current_network
            }
        except Exception as e:
            return {"error": f"잔액 조회 실패: {str(e)}"}

    def get_token_balance(self, wallet_address: str, token_symbol: str) -> Dict[str, any]:
        """ERC-20 토큰 잔액 조회"""
        try:
            if not self.w3.is_address(wallet_address):
                return {"error": "유효하지 않은 지갑 주소입니다."}
            
            if token_symbol not in self.token_contracts:
                return {"error": f"지원하지 않는 토큰: {token_symbol}"}
            
            contract_address = self.token_contracts[token_symbol]
            contract = self.w3.eth.contract(
                address=contract_address, 
                abi=self.erc20_abi
            )
            
            # 잔액 조회
            balance = contract.functions.balanceOf(wallet_address).call()
            decimals = contract.functions.decimals().call()
            symbol = contract.functions.symbol().call()
            
            # 소수점 변환
            actual_balance = balance / (10 ** decimals)
            
            return {
                "symbol": symbol,
                "name": f"{token_symbol} (ZetaChain)",
                "balance": str(actual_balance),
                "balance_raw": balance,
                "decimals": decimals,
                "contract_address": contract_address,
                "type": "erc20"
            }
        except Exception as e:
            return {"error": f"토큰 잔액 조회 실패: {str(e)}"}

    def get_wallet_summary(self, wallet_address: str) -> Dict[str, any]:
        """지갑 전체 요약 정보"""
        try:
            if not self.w3.is_address(wallet_address):
                return {"error": "유효하지 않은 지갑 주소입니다."}
            
            # 네이티브 ZETA 잔액
            zeta_balance = self.get_native_balance(wallet_address)
            
            # 토큰 잔액들
            token_balances = {}
            for symbol in self.token_contracts:
                if symbol != "ZETA":  # 네이티브 토큰은 제외
                    token_balances[symbol] = self.get_token_balance(wallet_address, symbol)
            
            # 연결 상태
            connection_status = self.get_connection_status()
            
            return {
                "wallet_address": wallet_address,
                "connection_status": connection_status,
                "native_balance": zeta_balance,
                "token_balances": token_balances,
                "total_tokens": len([b for b in token_balances.values() if "error" not in b]) + 1,
                "timestamp": self.w3.eth.get_block('latest').timestamp
            }
        except Exception as e:
            return {"error": f"지갑 요약 조회 실패: {str(e)}"}

    def get_recent_transactions(self, wallet_address: str, limit: int = 10) -> List[Dict]:
        """최근 트랜잭션 내역 조회 (목업 데이터)"""
        import hashlib
        import time
        
        try:
            if not wallet_address:
                return []
            
            # 지갑 주소 기반으로 일관된 목업 트랜잭션 생성
            hash_obj = hashlib.md5(wallet_address.encode())
            hash_hex = hash_obj.hexdigest()
            
            transactions = []
            current_timestamp = int(time.time())
            
            # 목업 트랜잭션 생성 (최대 limit개)
            for i in range(min(limit, 10)):
                # 해시 기반으로 일관된 데이터 생성
                tx_hash_seed = hashlib.md5(f"{wallet_address}{i}".encode()).hexdigest()
                
                # 트랜잭션 유형 결정 (입금/출금)
                tx_type = "in" if (i % 3) != 0 else "out"
                
                # 금액 생성 (0.001 ~ 5.0 ZETA)
                amount_seed = int(tx_hash_seed[:8], 16) % 5000
                value = (amount_seed / 1000) + 0.001
                
                # 상대방 주소 생성
                if tx_type == "in":
                    from_addr = f"0x{''.join(tx_hash_seed[:40])}"
                    to_addr = wallet_address
                else:
                    from_addr = wallet_address
                    to_addr = f"0x{''.join(tx_hash_seed[20:60])}"
                
                # 블록 번호 (최신 블록에서 역순)
                block_number = 12000000 - i * 100
                
                # 타임스탬프 (최근순)
                timestamp = current_timestamp - (i * 3600)  # 1시간씩 과거
                
                transactions.append({
                    "hash": f"0x{tx_hash_seed}",
                    "from": from_addr,
                    "to": to_addr,
                    "value": round(value, 4),
                    "block_number": block_number,
                    "timestamp": timestamp,
                    "type": tx_type,
                    "network": "ZetaChain",
                    "status": "confirmed"
                })
            
            return transactions
            
        except Exception as e:
            print(f"트랜잭션 생성 실패: {e}")
            return []

    def estimate_gas_fee(self, from_address: str, to_address: str, value: str) -> Dict[str, any]:
        """가스비 추정"""
        try:
            if not self.w3.is_address(from_address) or not self.w3.is_address(to_address):
                return {"error": "유효하지 않은 주소입니다."}
            
            # 가스비 추정
            gas_price = self.w3.eth.gas_price
            estimated_gas = 21000  # 기본 전송 가스
            
            # 가스비 계산 (ZETA 단위)
            total_gas_cost = gas_price * estimated_gas
            gas_cost_zeta = self.w3.from_wei(total_gas_cost, 'ether')
            
            return {
                "gas_price": str(self.w3.from_wei(gas_price, 'gwei')) + " Gwei",
                "estimated_gas": estimated_gas,
                "total_cost_wei": total_gas_cost,
                "total_cost_zeta": str(gas_cost_zeta),
                "gas_price_gwei": self.w3.from_wei(gas_price, 'gwei')
            }
        except Exception as e:
            return {"error": f"가스비 추정 실패: {str(e)}"}
