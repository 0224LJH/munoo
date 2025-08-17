package io.ssafy.munoo.recommend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendProgramDto {
    private Long programId;
    private Integer programRank;
    private Integer seatScale;
    private Long programGroupId;
}