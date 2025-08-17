package io.ssafy.munoo.image.controller;

import io.ssafy.munoo.global.exception.image.ImageException;
import io.ssafy.munoo.image.dto.ImageResponseDTO;
import io.ssafy.munoo.image.service.ImageService;
import java.io.IOException;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
@RequestMapping("/api/file")
@RequiredArgsConstructor
public class ImageController {

    private final ImageService imageService;

    @GetMapping("/image/{imageName}")
    public ResponseEntity<byte[]> getImage(@PathVariable String imageName) {
        try {
            log.debug("이미지 호출: {}", imageName);
            ImageResponseDTO imageResponse = imageService.getImage(imageName);
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePrivate())
                    .contentType(MediaType.parseMediaType(imageResponse.getContentType()))
                    .body(imageResponse.getImageData());
        } catch (ImageException e) {
            return ResponseEntity.notFound().build();
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
