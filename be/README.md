# Backend API

Flask 기반 백엔드 서버

## 실행 방법

```bash
cd be
pip install -r requirements.txt
python app.py
```

서버: `http://localhost:5000`

## API

- `GET /` - 서버 정보
- `GET /health` - 헬스체크  
- `GET /api/test` - API 테스트
- `POST /api/data` - 데이터 전송

## 프론트엔드 연결

CORS 설정 완료 → `http://localhost:5173`에서 바로 호출 가능
