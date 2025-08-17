package io.ssafy.munoo.program.dto;

import io.ssafy.munoo.program.repository.entity.Artist;
import io.ssafy.munoo.program.repository.entity.ProgramArtist;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramArtistDto {

    public static ProgramArtistDto of (ProgramArtist programArtist) {
        Artist artist = programArtist.getArtist();
        return ProgramArtistDto.builder()
                .id(artist.getId())
                .name(artist.getName())
                .profileImg(artist.getProfileImg())
                .spotifyId(artist.getSpotifyId())
                .build();
    }


    private Long id;

    private String name;

    private String profileImg;

    private String spotifyId;
}
