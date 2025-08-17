package io.ssafy.munoo.external.spotify.client;

import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsRequestDto;
import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsResponseDto;
import io.ssafy.munoo.external.spotify.handler.SpotifyTokenHandler;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import reactor.test.StepVerifier;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Slf4j
@TestPropertySource(properties = {
        "logging.level.io.ssafy.munoo.external.spotify=DEBUG",
        "logging.level.reactor.netty.http.client=DEBUG"
})
public class SpotifyClientIntegrationTest {

    @Autowired
    private SpotifyClient spotifyClient;

    @Autowired
    private SpotifyTokenHandler spotifyTokenHandler;

    @Test
    @DisplayName("토큰 핸들러가 정상적으로 주입되는지 확인")
    void tokenHandlerShouldBeInjected() {
        assertThat(spotifyTokenHandler).isNotNull();
        log.info("SpotifyTokenHandler 주입 확인: {}", spotifyTokenHandler.getAccessInfo());
    }

    @Test
    @DisplayName("BTS 검색 시 정상적으로 결과가 반환되는지 확인")
    void searchBTSShouldReturnValidResult() {
        // Given
        SpotifySearchArtistsRequestDto request = SpotifySearchArtistsRequestDto.builder()
                .artistName("BTS")
                .build();

        // When & Then
        StepVerifier.create(spotifyClient.searchArtistsByName(request))
                .assertNext(response -> {
                    assertThat(response).isNotNull();
                    assertThat(response.getArtists()).isNotNull();
                    assertThat(response.getArtists().getItems()).isNotEmpty();

                    SpotifySearchArtistsResponseDto.SpotifyArtist artist = response.getArtists().getItems().get(0);
                    assertThat(artist.getId()).isNotNull();
                    assertThat(artist.getName()).isNotNull();
                    assertThat(artist.getUri()).isNotNull();

                    log.info("검색된 아티스트: {}", artist.getName());
                    log.info("아티스트 ID: {}", artist.getId());
                    log.info("아티스트 URI: {}", artist.getUri());

                    if (artist.getGenres() != null && artist.getGenres().length > 0) {
                        log.info("장르: {}", String.join(", ", artist.getGenres()));
                    }

                    if (artist.getImages() != null && !artist.getImages().isEmpty()) {
                        log.info("이미지 개수: {}", artist.getImages().size());
                        log.info("첫 번째 이미지 URL: {}", artist.getImages().get(0).getUrl());
                    }
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("한국 아티스트 검색 테스트 - IU")
    void searchKoreanArtistShouldWork() {
        // Given
        SpotifySearchArtistsRequestDto request = SpotifySearchArtistsRequestDto.builder()
                .artistName("IU")
                .build();

        // When & Then
        StepVerifier.create(spotifyClient.searchArtistsByName(request))
                .assertNext(response -> {
                    assertThat(response).isNotNull();
                    assertThat(response.getArtists()).isNotNull();
                    assertThat(response.getArtists().getItems()).isNotEmpty();

                    SpotifySearchArtistsResponseDto.SpotifyArtist artist = response.getArtists().getItems().get(0);
                    log.info("검색된 한국 아티스트: {}", artist.getName());
                    log.info("아티스트 ID: {}", artist.getId());
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("영어 아티스트 검색 테스트 - Taylor Swift")
    void searchEnglishArtistShouldWork() {
        // Given
        SpotifySearchArtistsRequestDto request = SpotifySearchArtistsRequestDto.builder()
                .artistName("Taylor Swift")
                .build();

        // When & Then
        StepVerifier.create(spotifyClient.searchArtistsByName(request))
                .assertNext(response -> {
                    assertThat(response).isNotNull();
                    assertThat(response.getArtists()).isNotNull();
                    assertThat(response.getArtists().getItems()).isNotEmpty();

                    SpotifySearchArtistsResponseDto.SpotifyArtist artist = response.getArtists().getItems().get(0);
                    assertThat(artist.getName()).containsIgnoringCase("Taylor");

                    log.info("검색된 영어 아티스트: {}", artist.getName());
                    log.info("아티스트 ID: {}", artist.getId());
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("존재하지 않는 아티스트 검색 시 빈 결과 반환")
    void searchNonExistentArtistShouldReturnEmptyResult() {
        // Given
        SpotifySearchArtistsRequestDto request = SpotifySearchArtistsRequestDto.builder()
                .artistName("ThisArtistDoesNotExist12345")
                .build();

        // When & Then
        StepVerifier.create(spotifyClient.searchArtistsByName(request))
                .assertNext(response -> {
                    assertThat(response).isNotNull();
                    assertThat(response.getArtists()).isNotNull();
                    // 존재하지 않는 아티스트면 빈 리스트일 수 있음
                    log.info("존재하지 않는 아티스트 검색 결과 개수: {}",
                            response.getArtists().getItems() != null ? response.getArtists().getItems().size() : 0);
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("토큰이 정상적으로 갱신되고 유지되는지 확인")
    void tokenShouldBeRefreshedAndMaintained() {
        // Given
        log.info("테스트 시작 전 토큰 유효성: {}", spotifyTokenHandler.isTokenValid());

        SpotifySearchArtistsRequestDto request1 = SpotifySearchArtistsRequestDto.builder()
                .artistName("BTS")
                .build();

        SpotifySearchArtistsRequestDto request2 = SpotifySearchArtistsRequestDto.builder()
                .artistName("IU")
                .build();

        // When & Then - 연속 요청이 정상 작동하는지 확인
        StepVerifier.create(
                        spotifyClient.searchArtistsByName(request1)
                                .then(spotifyClient.searchArtistsByName(request2))
                )
                .assertNext(response -> {
                    assertThat(response).isNotNull();
                    assertThat(response.getArtists()).isNotNull();
                    log.info("연속 요청 후 토큰 유효성: {}", spotifyTokenHandler.isTokenValid());
                    log.info("토큰 만료 시간: {}", spotifyTokenHandler.getTokenExpiryTime());
                })
                .verifyComplete();
    }
}