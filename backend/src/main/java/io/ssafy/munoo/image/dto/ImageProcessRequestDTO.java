package io.ssafy.munoo.image.dto;

import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.source.ImageSource;
import java.util.List;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class ImageProcessRequestDTO {
    private final List<ImageSource> imageSource;
    private final ImageCategory category;
}
