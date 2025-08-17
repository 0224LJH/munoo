package io.ssafy.munoo.program.dto;

import io.ssafy.munoo.program.repository.entity.Program;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramDto {

    public static ProgramDto of (Program program) {
        return ProgramDto.builder()
                .id(program.getId())
                .programGroupId(program.getProgramGroup().getId())
                .programGroupName(program.getProgramGroup().getType().name())
                .hallKopisId(program.getHall() != null ? program.getHall().getKopisId() : null)
                .hallName(program.getHall() != null ? program.getHall().getName() : null)
                .name(program.getName())
                .startDate(program.getStartDate())
                .endDate(program.getEndDate())
                .runtime(program.getRuntime())
                .ageLimit(program.getAgeLimit())
                .posterUrl(program.getPosterUrl())
                .thumbnailUrl(program.getThumbnailUrl())
                .animatedPosterUrl(program.getAnimatedPosterUrl())
                .build();
    }
    // 썸네일 제외 모두 포함
    private Long id;

    private Long programGroupId;

    private String programGroupName;

    private String hallKopisId;

    private String hallName;

    private String name;

    private LocalDate startDate;

    private LocalDate endDate;

    private Integer runtime;

    private String ageLimit;

    private String thumbnailUrl;

    private String posterUrl;

    private String animatedPosterUrl;
}
