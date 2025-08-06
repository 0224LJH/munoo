# Google OAuth 설정 가이드

## 1. Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. "API 및 서비스" > "사용자 인증 정보"로 이동
4. "사용자 인증 정보 만들기" > "OAuth 2.0 클라이언트 ID" 선택
5. 애플리케이션 유형을 "웹 애플리케이션"으로 설정
6. 승인된 리디렉션 URI에 다음을 추가:
   - `http://localhost:3000`
   - `http://localhost:3000/login`
   - `http://localhost:3000/signup`

## 2. 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가:

```env
# API Base URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080

# Google OAuth Client ID
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
```

`your_google_client_id_here` 부분을 Google Cloud Console에서 받은 클라이언트 ID로 교체하세요.

## 3. 백엔드 API 엔드포인트

백엔드에서 다음 엔드포인트를 구현해야 합니다:

```
POST /api/auth/oauth/google
Content-Type: application/json

{
  "accessToken": "google_access_token",
  "idToken": "google_id_token"
}
```

## 4. 구현된 기능

- Google OAuth 로그인 버튼
- 자동 로그인 처리
- 에러 처리
- 로그인 성공 시 홈페이지 리디렉션

## 5. 사용법

1. 환경변수 설정 완료
2. 개발 서버 실행: `npm run dev`
3. 로그인 페이지에서 Google 버튼 클릭
4. Google 계정으로 로그인
5. 성공 시 홈페이지로 자동 이동 