package io.ssafy.munoo.external.spotify.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@ConfigurationProperties(prefix = "spotify")
@Data
public class SpotifyConfig {

    private String clientId;
    private String clientSecret;

    @Bean
    public WebClient spotifyTokenClient() {
        return WebClient.builder()
                .baseUrl("https://accounts.spotify.com")
                .defaultHeader("Content-Type", "application/x-www-form-urlencoded")
                .build();
    }

    @Bean
    public WebClient spotifyApiClient() {
        return WebClient.builder()
                .baseUrl("https://api.spotify.com/v1")
                .build();
    }
}
