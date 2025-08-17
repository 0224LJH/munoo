package io.ssafy.munoo.external.kopis.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@ConfigurationProperties(prefix = "kopis.api")
@Data
public class KopisConfig {
    private final String baseUrl = "http://www.kopis.or.kr/openApi/restful";
    private String base = "C:/test";
    private String apiKey;

    @Bean
    public WebClient kopisWebClient() {
        return WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("Accept", "application/xml")  // XML
                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(5 * 1024 * 1024)) //제한 설정 (더 크게, 기존 256kb)
                .build();
    }
}
