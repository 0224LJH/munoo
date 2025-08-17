package io.ssafy.munoo.external.spotify.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SpotifySearchArtistsResponseDto {

    private ArtistsWrapper artists;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ArtistsWrapper{
        List<SpotifyArtist> items;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class SpotifyArtist{
        String[] genres;
        String id;
        String name;
        String uri;
        List<SpotifyImage> images;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class SpotifyImage{
        String url;
        int width;
        int height;
    }
}
