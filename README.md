# ZeMoVaR (ZetaChain Multi-chain Risk Management System)

🌐 **멀티 체인 자산별 리스크 관리 시스템** - Monte Carlo + VaR 기반의 차세대 DeFi 리스크 관리 플랫폼

## 📋 프로젝트 개요

ZeMoVaR는 ZetaChain을 기반으로 한 혁신적인 멀티 체인 리스크 관리 시스템입니다. Monte Carlo 시뮬레이션과 Value at Risk (VaR) 분석을 통해 사용자의 디지털 자산을 최적화하고 리스크를 관리합니다.

### ✨ 주요 기능

- **🎯 자동 자산 배분**: Monte Carlo + VaR 기반 최적화 알고리즘
- **🌐 멀티체인 지원**: ZetaChain을 통한 크로스체인 자산 관리
- **📊 실시간 리스크 모니터링**: 실시간 포트폴리오 리스크 분석
- **⚡ 자동 헤징**: 시장 변동성에 따른 자동 리스크 조정
- **🔐 지갑 연동**: MetaMask 등 주요 지갑 지원

## 🏗️ 아키텍처

```
ZetaChain-Korea-Hackathon/
├── fe/                    # 프론트엔드 (Next.js + React)
│   ├── app/              # Next.js 14 App Router
│   ├── components/       # React 컴포넌트
│   └── utils/           # 유틸리티 함수
├── be/                   # 백엔드 (Flask + Python)
│   ├── routes/          # API 엔드포인트
│   ├── services/        # 비즈니스 로직
│   ├── models/          # 데이터 모델
│   └── utils/           # 유틸리티 함수
└── README.md
```

## 🚀 기술 스택

### Frontend
- **Next.js 14** - React 기반 풀스택 프레임워크
- **TypeScript** - 타입 안전성
- **Tailwind CSS** - 유틸리티 우선 CSS 프레임워크
- **Wagmi** - 지갑 연결
- **Recharts** - 데이터 시각화
- **Lucide React** - 아이콘 라이브러리

### Backend
- **Flask** - Python 웹 프레임워크
- **Web3.py** - 블록체인 상호작용
- **PyCoinGecko** - 암호화폐 가격 데이터
- **Gunicorn** - WSGI 서버

### Blockchain
- **ZetaChain** - 크로스체인 인프라
- **Ethereum** - 스마트 컨트랙트 플랫폼

## 📦 설치 및 실행

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- MetaMask 또는 기타 Web3 지갑

### Frontend 실행
```bash
cd fe
npm install
npm run dev
```

### Backend 실행
```bash
cd be
pip install -r requirements.txt
python app.py
```

## 🔧 환경 설정

### Frontend 환경변수
`.env.local` 파일을 생성하고 다음을 추가하세요:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_ZETACHAIN_RPC=https://zetachain-athens-evm.blockpi.network/v1/rpc/public
```

### Backend 환경변수
`.env` 파일을 생성하고 다음을 추가하세요:
```env
FLASK_ENV=development
PORT=5000
ZETACHAIN_RPC=https://zetachain-athens-evm.blockpi.network/v1/rpc/public
```

## 📱 사용법

1. **지갑 연결**: MetaMask 등 Web3 지갑을 연결합니다
2. **리스크 관리**: Monte Carlo + VaR 기반 자동 자산 배분을 설정합니다
3. **실시간 모니터링**: 포트폴리오 리스크를 실시간으로 추적합니다
4. **자동 조정**: 시장 변동성에 따른 자동 리스크 조정을 활성화합니다

## 🧮 리스크 관리 알고리즘

### Monte Carlo 시뮬레이션
- 다양한 시장 시나리오 시뮬레이션
- 포트폴리오 성과 예측
- 최적 자산 배분 계산

### Value at Risk (VaR)
- 95% 신뢰구간에서의 최대 손실 예측
- 포트폴리오 리스크 측정
- 동적 리스크 조정

## 🔒 보안

- **지갑 연결**: 클라이언트 사이드 지갑 연동
- **API 보안**: CORS 설정 및 입력 검증
- **블록체인 보안**: ZetaChain의 검증된 인프라 활용

## 🤝 기여하기

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 🙏 감사의 말

- **ZetaChain** - 크로스체인 인프라 제공
- **Korea Hackathon** - 개발 기회 제공
- **Open Source Community** - 다양한 라이브러리와 도구

## 📞 연락처

프로젝트에 대한 문의사항이나 제안사항이 있으시면 이슈를 생성해 주세요.

---

**ZeMoVaR** - 차세대 DeFi 리스크 관리의 새로운 기준 🚀