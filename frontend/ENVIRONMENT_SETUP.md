# 환경 변수 설정 가이드

이 프로젝트는 개발 환경과 프로덕션 환경에서 다른 백엔드 URL을 사용할 수 있도록 환경 변수를 설정할 수 있습니다.

## 환경 변수 파일 생성

### 1. 로컬 개발 환경 (.env.local)

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080

# Environment
NEXT_PUBLIC_ENVIRONMENT=development

# Debug Mode
NEXT_PUBLIC_DEBUG_MODE=true

# Other Configuration
NEXT_PUBLIC_APP_NAME=Your App Name
NEXT_PUBLIC_VERSION=1.0.0
```

### 2. 프로덕션 환경 (.env.production)

프로덕션 배포 시 `.env.production` 파일을 생성하고 다음 내용을 추가하세요:

```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com

# Environment
NEXT_PUBLIC_ENVIRONMENT=production

# Debug Mode
NEXT_PUBLIC_DEBUG_MODE=false

# Other Configuration
NEXT_PUBLIC_APP_NAME=Your App Name
NEXT_PUBLIC_VERSION=1.0.0
```

## 환경 변수 사용법

### 1. 설정 파일 사용

```typescript
import { config, isDevelopment, isProduction, getApiUrl } from '@/utils/config';

// 환경 확인
console.log('Current environment:', config.environment);
console.log('Is development?', isDevelopment);
console.log('Is production?', isProduction);

// API URL 생성
const apiUrl = getApiUrl('/api/users');
console.log('API URL:', apiUrl);
```

### 2. API 클라이언트 사용

```typescript
import { api } from '@/utils/api';

// GET 요청
const response = await api.get('/api/users');

// POST 요청
const newUser = await api.post('/api/users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// PUT 요청
const updatedUser = await api.put('/api/users/1', {
  name: 'Jane Doe'
});

// DELETE 요청
await api.delete('/api/users/1');
```

## 환경별 실행 방법

### 개발 환경
```bash
npm run dev
# 또는
yarn dev
```

### 프로덕션 빌드
```bash
npm run build
npm start
# 또는
yarn build
yarn start
```

## 주의사항

1. **NEXT_PUBLIC_** 접두사**: Next.js에서 클라이언트 사이드에서 접근할 수 있는 환경 변수는 반드시 `NEXT_PUBLIC_` 접두사를 붙여야 합니다.

2. **보안**: 민감한 정보(API 키, 비밀번호 등)는 서버 사이드에서만 사용하고, 클라이언트에 노출되지 않도록 주의하세요.

3. **Git**: `.env.local`과 `.env.production` 파일은 `.gitignore`에 포함되어 있으므로 Git에 커밋되지 않습니다. 팀원들과 공유할 때는 `env.example` 파일을 참고하세요.

## 환경 변수 목록

| 변수명 | 설명 | 기본값 | 예시 |
|--------|------|--------|------|
| `NEXT_PUBLIC_API_BASE_URL` | 백엔드 API 기본 URL | `http://localhost:8080` | `https://api.yourdomain.com` |
| `NEXT_PUBLIC_ENVIRONMENT` | 현재 환경 | `development` | `production` |
| `NEXT_PUBLIC_DEBUG_MODE` | 디버그 모드 활성화 | `true` | `false` |
| `NEXT_PUBLIC_APP_NAME` | 애플리케이션 이름 | `Your App` | `My Awesome App` |
| `NEXT_PUBLIC_VERSION` | 애플리케이션 버전 | `1.0.0` | `2.1.0` | 