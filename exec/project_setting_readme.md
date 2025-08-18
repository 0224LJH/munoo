# 1. 환경 변수(env, yml) 설정

## frontend

### (0) 프론트엔드는 2개의 env 파일을 생성해야 함 (내용은 같음)
- .env
- .env.production

### (1) API 서버 주소 + 포트번호
- 변수명 : NEXT_PUBLIC_API_BASE

### (2) 클라이언트 주소
- 변수명 : NEXT_PUBLIC_BASE_URL=http://localhost:3000

### (3) Environment
- 변수명 : NEXT_PUBLIC_ENVIRONMENT=development

### (4) Debug Mode
- 변수명 : NEXT_PUBLIC_DEBUG_MODE=true

### (5) 카카오 맵 API KEY
- 변수명 : NEXT_PUBLIC_KAKAO_MAP_KEY

### (6) OAuth
- 변수명 : NEXT_PUBLIC_GOOGLE_CLIENT_ID
- 변수명 : NEXT_PUBLIC_NAVER_CLIENT_ID
- 변수명 : NEXT_PUBLIC_KAKAO_CLIENT_ID


## backend