package io.ssafy.munoo.image.source;

import java.awt.image.BufferedImage;
import java.io.IOException;

public interface ImageSource {
    BufferedImage getImage() throws IOException;
    String getSourceInfo(); // 로깅용
}
