package io.ssafy.munoo.image.source;

import lombok.RequiredArgsConstructor;

import javax.imageio.ImageIO;

import io.ssafy.munoo.global.exception.image.ImageException;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@RequiredArgsConstructor
public class UrlImageSource implements ImageSource {
    private final String imageUrl;

    @Override
    public BufferedImage getImage() throws IOException {
        return downloadImageFromUrl(imageUrl);
    }

    @Override
    public String getSourceInfo() {
        return "URL: " + imageUrl;
    }

    private BufferedImage downloadImageFromUrl(String imageUrl) throws IOException {
        try {
            URL url = new URL(imageUrl);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestProperty("User-Agent", "Mozilla/5.0"); //봇 차단 로직 회피용
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(20000);

            int responseCode = connection.getResponseCode();
            if (responseCode != HttpURLConnection.HTTP_OK) {
                throw ImageException.failToDownloadImage(imageUrl, "statusCode : " + responseCode);
            }

            try (InputStream inputStream = connection.getInputStream()) {
                BufferedImage image = ImageIO.read(inputStream);
                if (image == null) {
                    throw ImageException.failToReadImage(imageUrl);
                }
                return image;
            }
        } catch (IOException e) {
            throw ImageException.failToDownloadImage(imageUrl, e.getMessage());
        }
    }
}
