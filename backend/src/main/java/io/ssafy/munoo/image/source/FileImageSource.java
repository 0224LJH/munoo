package io.ssafy.munoo.image.source;

import io.ssafy.munoo.global.exception.image.ImageException;
import java.awt.image.BufferedImage;
import java.io.IOException;
import javax.imageio.ImageIO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
public class FileImageSource implements ImageSource {
    private final BufferedImage image;
    private final String originalFileName;

    public FileImageSource(MultipartFile file) {
        if (file.isEmpty()) {
            log.error("Empty file: {}", file.getOriginalFilename());
            throw ImageException.emptyFile();
        }

        try {
            image = ImageIO.read(file.getInputStream());
        } catch (IOException e) {
            throw ImageException.invalidImageFile();
        }

        originalFileName = file.getOriginalFilename();

        if (image == null) {
            log.error("Invalid image file: {}", file.getOriginalFilename());
            throw ImageException.invalidImageFile();
        }
    }

    @Override
    public BufferedImage getImage() throws IOException {
        return image;
    }

    @Override
    public String getSourceInfo() {
        return "File: " + originalFileName;
    }
}
