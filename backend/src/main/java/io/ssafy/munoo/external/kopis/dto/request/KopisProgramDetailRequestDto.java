package io.ssafy.munoo.external.kopis.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KopisProgramDetailRequestDto {
    private String programId;
}
