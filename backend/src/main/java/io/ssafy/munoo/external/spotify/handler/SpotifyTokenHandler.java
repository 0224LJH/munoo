package io.ssafy.munoo.external.spotify.handler;

import io.ssafy.munoo.external.spotify.config.SpotifyConfig;
import java.time.LocalDateTime;
import java.util.Base64;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
@RequiredArgsConstructor
public class SpotifyTokenHandler {

    private final SpotifyConfig spotifyConfig;
    private String accessToken;
    private String tokenType;
    private LocalDateTime tokenExpiryTime;

    public String getAccessInfo() {
        if (accessToken == null || accessToken.trim().isEmpty()) {
            log.error("Access token이 null이거나 비어있습니다.");
            throw new IllegalStateException("유효하지 않은 access token입니다. 토큰 갱신이 필요합니다.");
        }

        if (tokenType == null || tokenType.trim().isEmpty()) {
            log.error("Token type이 null이거나 비어있습니다.");
            throw new IllegalStateException("유효하지 않은 token type입니다. 토큰 갱신이 필요합니다.");
        }
        return tokenType + " " + accessToken;
    }

    public LocalDateTime getTokenExpiryTime() {
        if (tokenExpiryTime == null) {
            log.error("Token expiry time이 null입니다.");
            throw new IllegalStateException("토큰 만료 시간이 설정되지 않았습니다.");
        }
        return tokenExpiryTime;
    }

    public boolean isTokenValid() {
        return accessToken != null && tokenExpiryTime != null &&
                tokenExpiryTime.minusMinutes(5).isAfter(LocalDateTime.now());
    }

    public synchronized void updateToken(String token, String tokenType,int expiresIn) {
        this.accessToken = token;
        this.tokenType = tokenType;
        this.tokenExpiryTime = LocalDateTime.now().plusSeconds(expiresIn);
        log.debug("토큰 업데이트 완료. 만료 시간: {}", tokenExpiryTime);
    }

    public String getCredentials() {
        String clientId = spotifyConfig.getClientId();
        String clientSecret = spotifyConfig.getClientSecret();

        if (clientId == null || clientId.trim().isEmpty()) {
            log.error("Spotify Client ID가 null이거나 비어있습니다.");
            throw new IllegalStateException("Spotify Client ID가 설정되지 않았습니다. application.yml을 확인하세요.");
        }

        if (clientSecret == null || clientSecret.trim().isEmpty()) {
            log.error("Spotify Client Secret이 null이거나 비어있습니다.");
            throw new IllegalStateException("Spotify Client Secret이 설정되지 않았습니다. application.yml을 확인하세요.");
        }

        try {
            return Base64.getEncoder()
                    .encodeToString((clientId.trim() + ":" + clientSecret.trim()).getBytes());
        } catch (Exception e) {
            log.error("Credentials 생성 중 예외 발생", e);
            throw new RuntimeException("Spotify 인증 정보 생성에 실패했습니다.", e);
        }
    }
}
