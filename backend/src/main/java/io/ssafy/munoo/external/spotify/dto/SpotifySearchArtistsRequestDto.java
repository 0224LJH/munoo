package io.ssafy.munoo.external.spotify.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpotifySearchArtistsRequestDto {

    private String artistName;
    @Builder.Default
    private final String type = "artist";
    @Builder.Default
    private final int limit = 1;
}
