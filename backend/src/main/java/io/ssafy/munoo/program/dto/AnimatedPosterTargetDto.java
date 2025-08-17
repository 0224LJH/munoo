package io.ssafy.munoo.program.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnimatedPosterTargetDto {
    Long programId;
    String posterUrl;
}
