package io.ssafy.munoo.external.spotify.client;

import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsRequestDto;
import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsResponseDto;
import io.ssafy.munoo.external.spotify.dto.SpotifyTokenResponseDto;
import io.ssafy.munoo.external.spotify.handler.SpotifyTokenHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
@Slf4j
public class SpotifyClient {

    private final SpotifyTokenHandler spotifyTokenHandler;
    private final WebClient spotifyTokenClient;
    private final WebClient spotifyApiClient;


    public Mono<SpotifySearchArtistsResponseDto> searchArtistsByName(SpotifySearchArtistsRequestDto request) {
        return ensureValidToken()
                .then(Mono.defer(() -> createAuthorizedClient()
                        .get()
                        .uri(uriBuilder -> uriBuilder
                                .path("/search")
                                .queryParam("q", request.getArtistName())
                                .queryParam("type", request.getType())
                                .queryParam("limit", request.getLimit())
                                .build())
                        .retrieve()
                        .onStatus(HttpStatusCode::isError, response -> handleError(response, "API 호출"))
                        .bodyToMono(SpotifySearchArtistsResponseDto.class)
                        .doOnError(error ->
                                log.error("Spotify 가수 검색 중 예외 발생, artistName = {}",
                                        request.getArtistName(), error))));
    }

    /**
     * 토큰 유효성 보장 (필요시 갱신)
     */
    private Mono<Void> ensureValidToken() {
        if (spotifyTokenHandler.isTokenValid()) {
            return Mono.empty();
        }
        return refreshToken();
    }

    /**
     * 토큰 갱신 (외부 요청) Spotify는 Body에 credential 내용을 넣는것과, Authorization 헤더를 사용 하는 것. 이 둘을 모두 지원 둘 중 더 안전한 Authorization
     * 헤더방식 사용
     */
    private Mono<Void> refreshToken() {
        log.debug("Spotify Access token 갱신 중...");

        String credentials = spotifyTokenHandler.getCredentials();
        log.debug("Credentials 생성 성공");

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("grant_type", "client_credentials");

        return spotifyTokenClient.post()
                .uri("/api/token")
                .header("Authorization", "Basic " + credentials)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .bodyValue(body)
                .retrieve()
                .onStatus(HttpStatusCode::isError, response -> handleError(response, "토큰 갱신"))
                .bodyToMono(SpotifyTokenResponseDto.class)
                .doOnNext(response -> {
                    if (response != null) {
                        spotifyTokenHandler.updateToken(response.getAccessToken(), response.getTokenType(),
                                response.getExpiresIn());
                        log.debug("Spotify access token 갱신 성공. 만료예상 시간: {}",
                                spotifyTokenHandler.getTokenExpiryTime());
                    } else {
                        log.debug("Spotify 토큰 응답이 null입니다.");
                    }
                })
                .then()
                .doOnError(error -> {
                    // Handler에서 온 예외든, HTTP 에러든 모두 여기서 로깅
                    log.error("Spotify access token 갱신 실패", error);
                })
                .onErrorMap(error -> new RuntimeException("Spotify 인증 실패", error));
    }


    /**
     * 엑세스 토큰을 담은 webclient 생성
     */
    private WebClient createAuthorizedClient() {
        String authHeader = spotifyTokenHandler.getAccessInfo();
        log.debug("API 호출용 Authorization 헤더 생성 성공");

        return spotifyApiClient
                .mutate()
                .defaultHeader("Authorization", authHeader)
                .build();
    }


    /**
     * 공용 에러 핸들 메서드
     */
    private Mono<Throwable> handleError(ClientResponse response, String context) {
        return response.bodyToMono(String.class)
                .map(body -> {
                    log.error("Spotify {} 에러 - Status: {}, Body: {}", context, response.statusCode(), body);
                    return new RuntimeException("Spotify " + context + " 실패: " + response.statusCode());
                });
    }


}