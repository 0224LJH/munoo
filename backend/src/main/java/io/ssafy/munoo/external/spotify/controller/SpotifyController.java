package io.ssafy.munoo.external.spotify.controller;

import io.ssafy.munoo.external.spotify.client.SpotifyClient;
import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsRequestDto;
import io.ssafy.munoo.external.spotify.dto.SpotifySearchArtistsResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/artist")
public class SpotifyController {

    private final SpotifyClient spotifyClient;

    @GetMapping
    public ResponseEntity<?> searchArtist(@RequestParam String keyword) {
        SpotifySearchArtistsRequestDto dto = SpotifySearchArtistsRequestDto.builder().artistName(keyword).build();
        SpotifySearchArtistsResponseDto response = spotifyClient.searchArtistsByName(dto).block();

        return ResponseEntity.ok(response);
    }
}
