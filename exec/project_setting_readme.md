# 1. 환경 변수(env, yml) 설정

## frontend

```sh
# (0) 프론트엔드는 2개의 env 파일을 생성해야 함 (내용은 같음)
- .env
- .env.production

# (1) API 서버 주소 + 포트번호
- 변수명 : NEXT_PUBLIC_API_BASE

# (2) 클라이언트 주소
- 변수명 : NEXT_PUBLIC_BASE_URL=http://localhost:3000

# (3) Environment
- 변수명 : NEXT_PUBLIC_ENVIRONMENT=development

# (4) Debug Mode
- 변수명 : NEXT_PUBLIC_DEBUG_MODE=true

# (5) 카카오 맵 API KEY
- 변수명 : NEXT_PUBLIC_KAKAO_MAP_KEY

# (6) OAuth
- 변수명 : NEXT_PUBLIC_GOOGLE_CLIENT_ID
- 변수명 : NEXT_PUBLIC_NAVER_CLIENT_ID
- 변수명 : NEXT_PUBLIC_KAKAO_CLIENT_ID
```

## backend

- application.yml : 전체 환경 변수 및 config

```sh
server:
  port: 8443 # http라면 8080
  ssl:
    enabled: true
    key-store: classpath:keystore.p12 # 키 생성하기
    key-store-password: munoos13p11a508
    key-store-type: PKCS12
    key-alias: munookey
  tomcat:
    remoteip:
      protocol-header: x-forwarded-proto
  servlet:
    session:
      cookie: # session 기반 로그인 방식이라서 JSESSIONID 쿠키에 same-site 설정이 필수
        name: JSESSIONID
        http-only: true
        secure: true
        same-site: none
        max-age: -1

spring:
  main:
    web-application-type: SERVLET
  profiles:
    active: dev
    group:
      dev: # dev 환경에서 아래 순서대로 yml 적용함
        - db
        - db-local
        - security
        - api
        - mail
      prod: # prod 환경에서 아래 순서대로 yml 적용함
        - db
        - security
        - api
        - mail
  autoconfigure:
    exclude:
      - org.springframework.boot.autoconfigure.data.elasticsearch.ReactiveElasticsearchRepositoriesAutoConfiguration
      - org.springframework.boot.autoconfigure.data.elasticsearch.ElasticsearchRepositoriesAutoConfiguration
      - org.springframework.boot.autoconfigure.data.elasticsearch.ElasticsearchAutoConfiguration

# Uploader - AI 이미지 업로드 유저 설정
uploader:
  user: admin
  password: admin123
```

- application-security.yml


```sh

# Oauth 설정은 사실 필요하지 않음; 왜냐하면 oauth2를 사용하지 않고 직접 요청하는 방식으로 구현했기 때문임!
spring:
  session:
    timeout: 1h
  security:
      oauth2:
        client:
          registration:
            google:
              client-id: # google cloud console - app 생성 후 복사해서 입력하기
              client-secret: # 마찬가지
              redirect-uri: 
              scope:
                - email
                - profile
            kakao:
              client-name: kakao
              authorization-grant-type: authorization_code
              redirect-uri: http://localhost:8080/login/oauth2/code/kakao
              client-id: # kakao developer에서 앱 생성하고 복사해서 입력하기
              client-secret: # kakao developer에서 앱 생성하고 복사해서 입력하기
              client-authentication-method: client_secret_post
              scope:
                - profile_nickname
                - account_email
                - profile_image
            naver:
              client-id: # naver developer에서 앱 생성하고 복사해서 입력하기
              client-secret: # naver developer에서 앱 생성하고 복사해서 입력하기
              scope:
                - name
                - profile_image
                - email
              client-name : Naver
              authorization-grant-type: authorization_code
              redirect-uri: http://localhost:8080/login/oauth2/code/naver
          provider:
            kakao:
                authorization-uri: https://kauth.kakao.com/oauth/authorize
                token-uri: https://kauth.kakao.com/oauth/token
                user-name-attribute: id
                user-info-uri: https://kapi.kakao.com/v2/user/me
            naver:
                authorization-uri: https://nid.naver.com/oauth2.0/authorize
                token-uri: https://nid.naver.com/oauth2.0/token
                user-info-uri: https://openapi.naver.com/v1/nid/me
                user-name-attribute: response
```

- application-mail.yml

```sh
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: # 구글 이메일 중 @gmail.com 앞의 텍스트
    password: # 구글 계정의 앱 비밀번호 발급받아 입력하기 (숨겨저 있음)
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
          ssl:
            enable: false
            trust: smtp.gmail.com
        transport:
          protocol: smtp
```

- application-db.yml

```sh
spring:
  datasource:
    # url: jdbc:mysql://mysql:3306/munoo?serverTimezone=Asia/Seoul&rewriteBatchedStatements=true
    url: jdbc:mysql://127.0.0.1:3306/munoo?serverTimezone=Asia/Seoul&rewriteBatchedStatements=true
    driver-class-name: com.mysql.cj.jdbc.Driver
    username: ssafy
    password: ssafy
    hikari:
      idle-timeout: 300000
      minimum-idle: 3
      maximum-pool-size: 5
      connection-timeout: 600000
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: update
    properties:
      hibernate:
        jdbc:
          batch_size: 50
        order_inserts: true
        order_updates: true
  elasticsearch:
    username: elastic
    password: munooElasticPass
    uris: # 엘라스틱 서치 주소

```

- application-db-local.yml

```sh
spring:
  datasource:
    # url: jdbc:mysql://i13a508.p.ssafy.io:3306/munoo?serverTimezone=Asia/Seoul&rewriteBatchedStatements=true
    url: jdbc:mysql://127.0.0.1:3306/munoo?serverTimezone=Asia/Seoul&rewriteBatchedStatements=true
  jpa:
    hibernate:
      ddl-auto: update
    properties:
      hibernate:
        jdbc:
          batch_size: 50
        order_inserts: true
        order_updates: true
        
  elasticsearch:
    uris: # 엘라스틱 서치 주소

  logging:
    level:
      org:
        hibernate: DEBUG
        springframework:
          orm:
            jpa: DEBUG
          transaction: DEBUG
```

- application-api.yml

```sh
kopis:
  api:
    api-key: # kopis에서 발급 신청

spotify:
  client-id: # spotify에서 발급 신청
  client-secret: # spotify에서 발급 신청
```