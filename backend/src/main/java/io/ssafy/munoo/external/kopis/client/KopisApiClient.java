package io.ssafy.munoo.external.kopis.client;

import io.ssafy.munoo.external.kopis.config.KopisConfig;
import io.ssafy.munoo.external.kopis.dto.KopisHallDto;
import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.external.kopis.dto.KopisProgramSummaryDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisHallRequestDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramDetailRequestDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramSummariesRequestDto;
import io.ssafy.munoo.external.kopis.service.XmlParsingService;
import io.ssafy.munoo.global.exception.ArgumentException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.ClientResponse;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Component
@Slf4j
@RequiredArgsConstructor
public class KopisApiClient {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");
    private final KopisConfig kopisConfig;
    private final WebClient kopisWebClient;
    private final XmlParsingService xmlParsingService; // 추가

    public Mono<List<KopisProgramSummaryDto>> fetchKopisProgramSummaries(KopisProgramSummariesRequestDto request) {
        validateRequiredFields(request.getStartDate(), "startDate");
        validateRequiredFields(request.getAfterDate(), "afterDate");

        LocalDate endDate = request.getStartDate().plusMonths(1);
        log.debug("공연 리스트 조회 API 호출: startDate={}, afterDate={}", request.getStartDate(), request.getAfterDate());

        return kopisWebClient
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("/pblprfr")
                        .queryParam("service", kopisConfig.getApiKey())
                        .queryParam("stdate", request.getStartDate().format(DATE_FORMATTER))
                        .queryParam("eddate", endDate.format(DATE_FORMATTER))
                        .queryParam("rows", "100")
                        .queryParam("cpage", "1")
                        .queryParam("afterdate", request.getAfterDate().format(DATE_FORMATTER))
                        .queryParam("kidstate", "N")
                        .queryParam("prfstate", "01")
                        .build())
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::handleErrorResponse)
                .bodyToMono(String.class)
                .flatMap(xmlString -> xmlParsingService.parseToList(xmlString, KopisProgramSummaryDto.class))
                .doOnError(error -> log.error("공연 리스트 조회 중 오류 발생", error));
    }

    public Mono<KopisProgramDetailDto> fetchKopisProgramDetail(KopisProgramDetailRequestDto request) {
        validateRequiredFields(request.getProgramId(), "programId");

        log.debug("공연 상세 조회 API 호출: programId={}", request.getProgramId());

        return kopisWebClient
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("/pblprfr/{programId}")
                        .queryParam("service", kopisConfig.getApiKey())
                        .build(request.getProgramId()))
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::handleErrorResponse)
                .bodyToMono(String.class)
                .flatMap(
                        xmlString -> xmlParsingService.parseToSingle(xmlString, KopisProgramDetailDto.class, "공연 상세 정보",
                                request.getProgramId()))
                .doOnError(error -> log.error("공연 상세 조회 중 오류 발생: programId={}", request.getProgramId(), error));
    }

    public Mono<KopisHallDto> fetchKopisHall(KopisHallRequestDto request) {
        validateRequiredFields(request.getHallId(), "hallId");

        log.debug("공연시설 상세 조회 API 호출: hallId={}", request.getHallId());

        return kopisWebClient
                .get()
                .uri(uriBuilder -> uriBuilder
                        .path("/prfplc/{hallId}")
                        .queryParam("service", kopisConfig.getApiKey())
                        .build(request.getHallId()))
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::handleErrorResponse)
                .bodyToMono(String.class)
                .flatMap(xmlString -> xmlParsingService.parseToSingle(xmlString, KopisHallDto.class, "공연시설 정보",
                        request.getHallId()))
                .doOnError(error -> log.error("공연시설 조회 중 오류 발생: hallId={}", request.getHallId(), error));
    }

    // === 유틸리티 메서드들 ===

    private void validateRequiredFields(Object value, String fieldName) {
        if (value == null || (value instanceof String && !StringUtils.hasText((String) value))) {
            throw ArgumentException.ofField(fieldName);
        }
    }

    private Mono<? extends Throwable> handleErrorResponse(ClientResponse response) {
        return response.bodyToMono(String.class)
                .defaultIfEmpty("Empty response body")
                .map(body -> {
                    String errorMessage = String.format("KOPIS API 호출 실패: status=%s, body=%s",
                            response.statusCode(), body);
                    log.error(errorMessage);
                    return new RuntimeException(errorMessage);
                });
    }
}