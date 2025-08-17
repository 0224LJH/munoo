package io.ssafy.munoo.program.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@Embeddable
@NoArgsConstructor
@AllArgsConstructor
public class ProgramArtistId {

    @Column(name = "program_id")
    private Long programId;

    @Column(name = "artist_id")
    private Long artistId;
}
