import requests
import time
from typing import Dict, List, Optional
from pycoingecko import CoinGeckoAPI

class PriceService:
    def __init__(self):
        self.coingecko = CoinGeckoAPI()
        self.cache = {}
        self.cache_duration = 60  # 60초 캐시
        
        # 지원하는 토큰들의 CoinGecko ID 매핑
        self.token_mapping = {
            # ZetaChain 토큰들
            "ZETA": "zetachain",
            "tBTC": "bitcoin",  # ZetaChain의 tBTC는 Bitcoin 가격 사용
            "tETH": "ethereum",  # ZetaChain의 tETH는 Ethereum 가격 사용
            "USDC.ETH": "usd-coin",  # ZetaChain의 USDC는 USDC 가격 사용
            
            # 메인넷 토큰들
            "ETH": "ethereum",
            "BTC": "bitcoin", 
            "USDC": "usd-coin",
            "WBTC": "wrapped-bitcoin",
            "LINK": "chainlink",
            
            # 기타 체인 토큰들
            "BNB": "binancecoin",
            "MATIC": "matic-network",
            "AVAX": "avalanche-2",
            "SOL": "solana",
            "ADA": "cardano"
        }

    def get_token_price(self, token_symbol: str) -> Dict[str, any]:
        """단일 토큰의 현재 가격 정보 조회"""
        try:
            # 캐시 확인
            cache_key = f"price_{token_symbol}"
            if cache_key in self.cache:
                cached_data = self.cache[cache_key]
                if time.time() - cached_data['timestamp'] < self.cache_duration:
                    return cached_data['data']
            
            # CoinGecko ID 확인
            if token_symbol not in self.token_mapping:
                return {"error": f"지원하지 않는 토큰: {token_symbol}"}
            
            coin_id = self.token_mapping[token_symbol]
            
            # 가격 정보 조회
            price_data = self.coingecko.get_coin_by_id(coin_id)
            
            if not price_data:
                return {"error": f"가격 정보를 찾을 수 없습니다: {token_symbol}"}
            
            # 필요한 데이터 추출
            result = {
                "symbol": token_symbol,
                "name": price_data.get('name', token_symbol),
                "current_price_usd": price_data.get('market_data', {}).get('current_price', {}).get('usd', 0),
                "current_price_btc": price_data.get('market_data', {}).get('current_price', {}).get('btc', 0),
                "current_price_eth": price_data.get('market_data', {}).get('current_price', {}).get('eth', 0),
                "market_cap": price_data.get('market_data', {}).get('market_cap', {}).get('usd', 0),
                "volume_24h": price_data.get('market_data', {}).get('total_volume', {}).get('usd', 0),
                "price_change_24h": price_data.get('market_data', {}).get('price_change_percentage_24h', 0),
                "price_change_7d": price_data.get('market_data', {}).get('price_change_percentage_7d', 0),
                "price_change_30d": price_data.get('market_data', {}).get('price_change_percentage_30d', 0),
                "ath": price_data.get('market_data', {}).get('ath', {}).get('usd', 0),
                "ath_date": price_data.get('market_data', {}).get('ath_date', {}).get('usd', ''),
                "atl": price_data.get('market_data', {}).get('atl', {}).get('usd', 0),
                "atl_date": price_data.get('market_data', {}).get('atl_date', {}).get('usd', ''),
                "last_updated": price_data.get('last_updated', ''),
                "image": price_data.get('image', {}).get('large', '')
            }
            
            # 캐시 저장
            self.cache[cache_key] = {
                'data': result,
                'timestamp': time.time()
            }
            
            return result
            
        except Exception as e:
            return {"error": f"가격 조회 실패: {str(e)}"}

    def get_multiple_token_prices(self, token_symbols: List[str]) -> Dict[str, any]:
        """여러 토큰의 가격 정보를 한 번에 조회"""
        try:
            # CoinGecko ID들 수집
            coin_ids = []
            symbol_to_id = {}
            
            for symbol in token_symbols:
                if symbol in self.token_mapping:
                    coin_id = self.token_mapping[symbol]
                    coin_ids.append(coin_id)
                    symbol_to_id[symbol] = coin_id
            
            if not coin_ids:
                return {"error": "지원하는 토큰이 없습니다."}
            
            # CoinGecko에서 일괄 조회
            prices_data = self.coingecko.get_coins_markets(
                vs_currency='usd',
                ids=','.join(coin_ids),
                order='market_cap_desc',
                per_page=len(coin_ids),
                page=1,
                sparkline=False
            )
            
            # 결과 정리
            result = {}
            for price_data in prices_data:
                symbol = None
                for sym, coin_id in symbol_to_id.items():
                    if coin_id == price_data['id']:
                        symbol = sym
                        break
                
                if symbol:
                    result[symbol] = {
                        "symbol": symbol,
                        "name": price_data.get('name', symbol),
                        "current_price_usd": price_data.get('current_price', 0),
                        "market_cap": price_data.get('market_cap', 0),
                        "volume_24h": price_data.get('total_volume', 0),
                        "price_change_24h": price_data.get('price_change_percentage_24h', 0),
                        "price_change_7d": price_data.get('price_change_percentage_7d', 0),
                        "last_updated": price_data.get('last_updated', ''),
                        "image": price_data.get('image', '')
                    }
            
            return result
            
        except Exception as e:
            return {"error": f"다중 가격 조회 실패: {str(e)}"}

    def get_market_overview(self) -> Dict[str, any]:
        """전체 시장 개요 정보"""
        try:
            # 글로벌 시장 데이터
            global_data = self.coingecko.get_global()
            
            # 상위 10개 코인
            top_coins = self.coingecko.get_coins_markets(
                vs_currency='usd',
                order='market_cap_desc',
                per_page=10,
                page=1,
                sparkline=False
            )
            
            # 시장 지표
            market_stats = {
                "total_market_cap_usd": global_data.get('data', {}).get('total_market_cap', {}).get('usd', 0),
                "total_volume_24h_usd": global_data.get('data', {}).get('total_volume', {}).get('usd', 0),
                "market_cap_percentage": global_data.get('data', {}).get('market_cap_percentage', {}),
                "market_cap_change_percentage_24h_usd": global_data.get('data', {}).get('market_cap_change_percentage_24h_usd', 0),
                "active_cryptocurrencies": global_data.get('data', {}).get('active_cryptocurrencies', 0),
                "total_cryptocurrencies": global_data.get('data', {}).get('total_cryptocurrencies', 0),
                "market_cap_rank": global_data.get('data', {}).get('market_cap_rank', {}),
                "last_updated": global_data.get('data', {}).get('last_updated', '')
            }
            
            # 상위 코인 정보
            top_coins_info = []
            for coin in top_coins:
                top_coins_info.append({
                    "rank": coin.get('market_cap_rank', 0),
                    "symbol": coin.get('symbol', '').upper(),
                    "name": coin.get('name', ''),
                    "current_price": coin.get('current_price', 0),
                    "market_cap": coin.get('market_cap', 0),
                    "price_change_24h": coin.get('price_change_percentage_24h', 0),
                    "image": coin.get('image', '')
                })
            
            return {
                "market_stats": market_stats,
                "top_coins": top_coins_info,
                "timestamp": time.time()
            }
            
        except Exception as e:
            return {"error": f"시장 개요 조회 실패: {str(e)}"}

    def get_historical_prices(self, token_symbol: str, days: int = 30) -> Dict[str, any]:
        """토큰의 과거 가격 데이터 (차트용)"""
        try:
            if token_symbol not in self.token_mapping:
                return {"error": f"지원하지 않는 토큰: {token_symbol}"}
            
            coin_id = self.token_mapping[token_symbol]
            
            # 과거 가격 데이터 조회
            historical_data = self.coingecko.get_coin_market_chart_by_id(
                id=coin_id,
                vs_currency='usd',
                days=days
            )
            
            # 데이터 정리
            prices = historical_data.get('prices', [])
            volumes = historical_data.get('total_volumes', [])
            market_caps = historical_data.get('market_caps', [])
            
            formatted_data = []
            for i, price_point in enumerate(prices):
                formatted_data.append({
                    "timestamp": price_point[0],
                    "date": time.strftime('%Y-%m-%d', time.localtime(price_point[0] / 1000)),
                    "price_usd": price_point[1],
                    "volume_usd": volumes[i][1] if i < len(volumes) else 0,
                    "market_cap_usd": market_caps[i][1] if i < len(market_caps) else 0
                })
            
            return {
                "symbol": token_symbol,
                "days": days,
                "data": formatted_data,
                "current_price": formatted_data[-1]['price_usd'] if formatted_data else 0,
                "price_change": formatted_data[-1]['price_usd'] - formatted_data[0]['price_usd'] if len(formatted_data) > 1 else 0,
                "price_change_percentage": ((formatted_data[-1]['price_usd'] - formatted_data[0]['price_usd']) / formatted_data[0]['price_usd'] * 100) if len(formatted_data) > 1 and formatted_data[0]['price_usd'] > 0 else 0
            }
            
        except Exception as e:
            return {"error": f"과거 가격 조회 실패: {str(e)}"}

    def get_exchange_rates(self, base_currency: str = 'usd') -> Dict[str, any]:
        """기준 통화 대비 환율 정보"""
        try:
            # CoinGecko에서 지원하는 통화들
            supported_vs = self.coingecko.get_supported_vs_currencies()
            
            # 주요 통화들
            major_currencies = ['usd', 'eur', 'gbp', 'jpy', 'krw', 'cny', 'btc', 'eth']
            
            rates = {}
            for currency in major_currencies:
                if currency in supported_vs:
                    try:
                        # BTC 기준 가격을 USD로 변환하여 환율 계산
                        btc_price = self.coingecko.get_price(ids='bitcoin', vs_currencies=currency)
                        if btc_price and 'bitcoin' in btc_price:
                            btc_in_currency = btc_price['bitcoin'].get(currency, 0)
                            if btc_in_currency > 0:
                                # USD 기준 BTC 가격
                                btc_usd = self.coingecko.get_price(ids='bitcoin', vs_currencies='usd')
                                if btc_usd and 'bitcoin' in btc_usd:
                                    btc_in_usd = btc_usd['bitcoin'].get('usd', 0)
                                    if btc_in_usd > 0:
                                        # 환율 계산 (1 USD = ? currency)
                                        rate = btc_in_currency / btc_in_usd
                                        rates[currency] = rate
                    except Exception:
                        continue
            
            return {
                "base_currency": base_currency,
                "rates": rates,
                "timestamp": time.time()
            }
            
        except Exception as e:
            return {"error": f"환율 조회 실패: {str(e)}"}
