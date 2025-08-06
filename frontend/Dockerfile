# Stage 1: Next.js 빌드 단계 (Node.js 기반)
FROM node:20-alpine AS builder

WORKDIR /app

# 의존성 설치 (캐싱 최적화)
COPY package.json package-lock.json ./
RUN npm install

# 소스 코드 복사 및 빌드
COPY . .
RUN npm run build

# Stage 2: NGINX 프로덕션 이미지
FROM nginx:alpine

# Next.js 빌드 결과 복사
COPY --from=builder /app/.next /usr/share/nginx/html/.next
# COPY --from=builder /app/public /usr/share/nginx/html/public

# NGINX 설정 파일 복사 (기본 또는 커스텀)
COPY nginx/nginx.conf /etc/nginx/nginx.conf

# KEY 복사
COPY ssl/fullchain.pem /etc/nginx/ssl/fullchain.pem
COPY ssl/privkey.pem /etc/nginx/ssl/privkey.pem

# 포트 노출
EXPOSE 80 443

# NGINX 실행
CMD ["nginx", "-g", "daemon off;"]
