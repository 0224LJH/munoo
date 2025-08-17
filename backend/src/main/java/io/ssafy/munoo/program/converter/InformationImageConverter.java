package io.ssafy.munoo.program.converter;

import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import java.util.ArrayList;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Slf4j
@Component
public class InformationImageConverter {

    public List<InformationImage> convertToEntities(KopisProgramDetailDto dto, Program program) {
        List<InformationImage> informationImages = new ArrayList<>();

        if (dto.getStyleUrls() == null || dto.getStyleUrls().isEmpty()) {
            log.debug("스타일 이미지 URL이 없습니다. programId: {}", dto.getProgramId());
            return informationImages;
        }

        for (int i = 0; i < dto.getStyleUrls().size(); i++) {
            String imageUrl = dto.getStyleUrls().get(i);

            if (StringUtils.hasText(imageUrl)) {
                InformationImage informationImage = InformationImage.builder()
                        .program(program)
                        .imageUrl(imageUrl.trim())
                        .imageOrder(i + 1) // 1부터 시작하는 순서
                        .build();

                informationImages.add(informationImage);
                log.debug("InformationImage 생성: programId={}, imageUrl={}, order={}",
                        dto.getProgramId(), imageUrl, i + 1);
            } else {
                log.debug("빈 이미지 URL 건너뜀: programId={}, index={}", dto.getProgramId(), i);
            }
        }

        log.debug("총 {}개의 InformationImage 변환 완료: programId={}",
                informationImages.size(), dto.getProgramId());

        return informationImages;
    }
}
