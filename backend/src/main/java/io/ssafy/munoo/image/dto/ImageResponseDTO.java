package io.ssafy.munoo.image.dto;

import io.ssafy.munoo.global.exception.image.ImageException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImageResponseDTO {
    private byte[] imageData;
    private String contentType;

    public static ImageResponseDTO of(Path filePath) throws IOException {
        if (!Files.exists(filePath)) {
            throw new ImageException("파일을 찾을 수 없습니다: " + filePath);
        }

        byte[] imageBytes = Files.readAllBytes(filePath);
        String contentType = getImageContentType(filePath);

        return ImageResponseDTO.builder()
                .imageData(imageBytes)
                .contentType(contentType)
                .build();
    }

    private static String getImageContentType(Path filePath) {
        String fileName = filePath.getFileName().toString().toLowerCase();

        if (fileName.endsWith(".jpg")) return "image/jpeg";
        if (fileName.endsWith(".png")) return "image/png";
        if (fileName.endsWith(".gif")) return "image/gif";
        if (fileName.endsWith(".mp4")) return "video/mp4";
        return "text/plain";
    }
}