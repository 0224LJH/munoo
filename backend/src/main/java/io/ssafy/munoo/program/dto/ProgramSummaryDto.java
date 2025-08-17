package io.ssafy.munoo.program.dto;

import io.ssafy.munoo.program.repository.entity.Program;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramSummaryDto {

    public static ProgramSummaryDto of(Program program) {
        return ProgramSummaryDto.builder()
                .id(program.getId())
                .programGroupId(program.getProgramGroup().getId())
                .programGroupName(program.getProgramGroup().getType().name())
                .hallName(program.getHall().getName())
                .startDate(program.getStartDate())
                .endDate(program.getEndDate())
                .name(program.getName())
                .ageLimit(program.getAgeLimit())
                .thumbnailUrl(program.getThumbnailUrl())
                .posterUrl(program.getPosterUrl())
                .animatedPosterUrl(program.getAnimatedPosterUrl())
                .build();
    }

    private Long id;

    private Long programGroupId;

    private String programGroupName;

    private String hallName;

    private LocalDate startDate;

    private LocalDate endDate;

    private String name;

    private String ageLimit;

    private String thumbnailUrl;

    private String posterUrl;

    private String animatedPosterUrl;
}
