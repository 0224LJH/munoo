package io.ssafy.munoo.image.service;


import io.ssafy.munoo.external.kopis.config.KopisConfig;
import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.global.exception.image.ImageException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.dto.ImageProcessRequestDTO;
import io.ssafy.munoo.image.dto.ImageProcessResponseDTO;
import io.ssafy.munoo.image.dto.ImageResponseDTO;
import io.ssafy.munoo.image.source.FileImageSource;
import io.ssafy.munoo.image.source.ImageSource;
import jakarta.annotation.PostConstruct;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@Slf4j
@RequiredArgsConstructor
public class ImageService {

    private final KopisConfig kopisConfig;

    private final Set<String> allowed = Set.of(MediaType.IMAGE_JPEG_VALUE, MediaType.IMAGE_PNG_VALUE,
            MediaType.IMAGE_GIF_VALUE, "image/webp");

    @PostConstruct
    public void init() {
        for (ImageCategory category : ImageCategory.values()) {
            String directoryPath = Paths.get(kopisConfig.getBase(), category.getImagePath()).toString();
            File directory = new File(directoryPath);

            if (!directory.exists()) {
                directory.mkdirs();
            }
        }
    }


    @Async
    public CompletableFuture<ImageProcessResponseDTO> processImage(ImageProcessRequestDTO imageProcessRequestDTO) {
        List<ImageSource> imageSources = imageProcessRequestDTO.getImageSource();
        ImageCategory imageCategory = imageProcessRequestDTO.getCategory();
        List<String> processedImageNames = new ArrayList<>();

        try {
            for (ImageSource imageSource : imageSources) {
                log.info("이미지 처리 시작: {}, 카테고리={}, 크기={}px",
                        imageSource.getSourceInfo(), imageCategory.name(), imageCategory.getWidth());

                BufferedImage originalImage = imageSource.getImage();
                BufferedImage processedImage = createProcessedImage(originalImage, imageCategory.getWidth());
                String fileName = generateFileName(imageCategory);

                String processedImageName = saveImage(processedImage, fileName, imageCategory);
                processedImageNames.add(processedImageName);
            }

            ImageProcessResponseDTO result = ImageProcessResponseDTO.builder()
                    .processedImageNames(processedImageNames)
                    .build();
            return CompletableFuture.completedFuture(result);

        } catch (Exception e) {
            log.error("이미지 처리 실패 {}", e.toString());
            return CompletableFuture.failedFuture(ImageException.failToProcessImage());
        }
    }


    private String generateFileName(ImageCategory imageCategory) {
        String uuid = UUID.randomUUID().toString().replace("-", "");
        String prefix = imageCategory.getPrefix();
        String extension = imageCategory.isHasTransparency() ? "png" : "jpg";
        if (imageCategory == ImageCategory.PROGRAM_ANIMATED) {
            extension = "mp4";
        }

        return String.format("%s_%s.%s", prefix, uuid, extension);
    }

    private BufferedImage createProcessedImage(BufferedImage originalImage, int maxWidth) throws IOException {
        int originalWidth = originalImage.getWidth();

        // maxWidth보다 작으면 원본 리턴
        if (originalWidth <= maxWidth) {
            return originalImage;
        }

        // 큰 경우만 리사이징
        return Thumbnails.of(originalImage)
                .width(maxWidth)
                .keepAspectRatio(true)
                .asBufferedImage();
    }

    private String saveImage(BufferedImage image, String fileName, ImageCategory imageCategory) {
        try {
            String fullPath = Paths.get(kopisConfig.getBase(), ImageCategory.getImagePath(fileName), fileName)
                    .toString(); // baseUrl이 추가된 실제로 저장되는 주소

            String format = imageCategory.isHasTransparency() ? "png" : "jpg";

            Thumbnails.of(image)
                    .scale(1.0)
                    .outputFormat(format)
                    .toFile(fullPath);

            log.debug("이미지 저장 완료: {} ({})", fullPath, format.toUpperCase());
            return fileName; // 이미지 패스가 아닌. 파일명만
        } catch (Exception e) {
            throw ImageException.failToSaveImage();
        }

    }

    public String saveAnimatedImage(String base64Data, ImageCategory imageCategory) {
        try {
            if (base64Data.startsWith("data:video/mp4;base64,")) {
                base64Data = base64Data.substring("data:video/mp4;base64,".length());
            }

            byte[] videoBytes = Base64.getDecoder().decode(base64Data);
            String fileName = generateFileName(imageCategory);

            String fullPath = Paths.get(kopisConfig.getBase(), ImageCategory.getImagePath(fileName), fileName)
                    .toString();
            String format = "mp4";

            Files.write(Paths.get(fullPath), videoBytes);

            log.debug(" Animated 이미지 저장 완료: {} ({})", fullPath, format.toUpperCase());

            return fileName;
        } catch (Exception e) {
            throw ImageException.failToSaveImage();
        }
    }

    public ImageResponseDTO getImage(String fileName) throws IOException {
        if (fileName == null) {
            throw ArgumentException.ofField("파일명");
        }
        Path fullPath = Paths.get(kopisConfig.getBase(), ImageCategory.getImagePath(fileName), fileName);
        return ImageResponseDTO.of(fullPath);
    }

    public String saveMultipartFile(MultipartFile image, ImageCategory imageCategory) {
        checkImage(image);

        String imageUrl;

        ImageProcessRequestDTO imageProcessRequestDTO = new ImageProcessRequestDTO(
                List.of(new FileImageSource(image)),
                imageCategory);

        try {
            imageUrl = processImage(imageProcessRequestDTO).get().getProcessedImageNames().get(0);
        } catch (Exception e) {
            throw ImageException.failToProcessImage();
        }

        return imageUrl;
    }

    public void checkImage(MultipartFile givenImage) {

        if (givenImage == null || givenImage.isEmpty() || givenImage.getSize() == 0) {
            throw ImageException.emptyFile();
        }

        String givenType = givenImage.getContentType();

        if (!allowed.contains(givenType)) {
            throw ImageException.notAllowedType();
        }
    }
}
