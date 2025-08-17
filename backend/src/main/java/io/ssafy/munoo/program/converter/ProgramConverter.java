package io.ssafy.munoo.program.converter;

import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.hall.repository.entity.Hall;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.dto.ImageProcessRequestDTO;
import io.ssafy.munoo.image.dto.ImageProcessResponseDTO;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.image.source.UrlImageSource;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.repository.entity.ProgramGroup;
import io.ssafy.munoo.program.util.TimeUtils;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;

@Component
@Slf4j
@RequiredArgsConstructor
public class ProgramConverter {

    private final ImageService imageService;

    public Program convertToEntity(KopisProgramDetailDto dto,
                                   ProgramGroup programGroup,
                                   Hall hall) {
        try {
            LocalDate startDate = parseDate(dto.getStartDate(), "시작일");
            LocalDate endDate = parseDate(dto.getEndDate(), "종료일");
            Integer runtime = TimeUtils.convertToMinutes(dto.getRuntime());
            String thumbnailUrl = processImage(dto.getPosterUrl());

            return Program.builder()
                    .programGroup(programGroup)
                    .hall(hall)
                    .name(dto.getTitle())
                    .kopisId(dto.getProgramId())
                    .startDate(startDate)
                    .endDate(endDate)
                    .runtime(runtime)
                    .ageLimit(dto.getAgeLimit())
                    .posterUrl(dto.getPosterUrl())
                    .thumbnailUrl(thumbnailUrl)
                    .build();

        } catch (Exception e) {
            log.error("프로그램 엔티티 변환 실패: {} - {}", dto.getProgramId(), dto.getTitle(), e);
            throw new RuntimeException("프로그램 엔티티 변환 실패", e);
        }
    }

    private String processImage(String posterUrl) throws ExecutionException, InterruptedException {
        UrlImageSource urlImageSource = new UrlImageSource(posterUrl);
        ImageProcessRequestDTO requestDto = new ImageProcessRequestDTO(List.of(urlImageSource), ImageCategory.PROGRAM_THUMBNAIL);
        CompletableFuture<ImageProcessResponseDTO> responseDTO = imageService.processImage(requestDto);
        return responseDTO.get().getProcessedImageNames().get(0);
    }

    private LocalDate parseDate(String dateString, String fieldName) {
        try {
            return LocalDate.parse(dateString, DateTimeFormatter.ofPattern("yyyy.MM.dd"));
        } catch (DateTimeParseException e) {
            log.error("{} 파싱 실패: {}", fieldName, dateString, e);
            throw new IllegalArgumentException(fieldName + " 파싱 실패: " + dateString, e);
        }
    }
}