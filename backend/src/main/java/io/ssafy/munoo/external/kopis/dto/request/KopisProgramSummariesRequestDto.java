package io.ssafy.munoo.external.kopis.dto.request;

import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KopisProgramSummariesRequestDto {
    private LocalDate startDate;
    private int page;

    // 현재 날짜 하루전부터 지금 사이에 업데이트 된 것이 타겟.
    @Builder.Default
    private LocalDate afterDate = LocalDate.now().minusDays(1);
}