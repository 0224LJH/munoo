package io.ssafy.munoo.program.dto;

import io.ssafy.munoo.program.repository.entity.InformationImage;
import java.util.Comparator;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InformationImagesDto {

    public static InformationImagesDto of(List<InformationImage> infoImages) {
        return InformationImagesDto.builder()
                .imageUrls(infoImages.stream()
                        .sorted(Comparator.comparing(InformationImage::getImageOrder))
                        .map(InformationImage::getImageUrl)
                        .toList())
                .build();
    }
    List<String> imageUrls;
}
