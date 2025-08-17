package io.ssafy.munoo.recommend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendPointDto {
    private Integer programRankPoint;
    private Float seatScalePoint;
    private Integer followeePoint;
    private Integer followerPoint;
    private Integer programGroupPoint;

    public static RecommendPointDto of(RecommendProgramDto program) {
        return RecommendPointDto.builder()
                .programRankPoint(program.getProgramRank())
                .seatScalePoint(1.0f)
                .followeePoint(0)
                .followerPoint(0)
                .programGroupPoint(0)
                .build();
    }
}
