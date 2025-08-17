package io.ssafy.munoo.external.kopis.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import io.ssafy.munoo.external.kopis.dto.KopisApiResponseDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class XmlParsingService {

    private final XmlMapper xmlMapper;

    /**
     * XML을 리스트로 파싱
     */
    public <T> Mono<List<T>> parseToList(String xmlString, Class<T> clazz) {
        return Mono.fromCallable(() -> {
            try {
                return getDb(xmlString, clazz);
            } catch (Exception e) {
                log.error("XML 리스트 파싱 중 오류 발생: {}", getXmlPreview(xmlString), e);
                throw new RuntimeException("XML 데이터 파싱 실패", e);
            }
        });
    }

    /**
     * XML을 단일 객체로 파싱 (첫 번째 요소 반환)
     */
    public <T> Mono<T> parseToSingle(String xmlString, Class<T> clazz, String dataType, String identifier) {
        return Mono.fromCallable(() -> {
            try {
                List<T> db =  getDb(xmlString, clazz);
                if (!db.isEmpty()) {
                    return db.get(0);
                } else {
                    throw new RuntimeException(dataType + "를 찾을 수 없습니다: " + identifier);
                }
            } catch (Exception e) {
                log.error("XML 단일 객체 파싱 중 오류 발생: {}", getXmlPreview(xmlString), e);
                throw new RuntimeException(dataType + " 파싱 실패", e);
            }
        });
    }

    /**
     * XML 파싱 공통 로직
     */
    private <T>List<T> getDb(String xmlString,Class<T> clazz) throws JsonProcessingException {
        KopisApiResponseDto<T> response = xmlMapper.readValue(
                xmlString,
                xmlMapper.getTypeFactory().constructParametricType(KopisApiResponseDto.class, clazz)
        );

        if (response == null || response.getDb() == null) {
            return List.of();
        }
        return response.getDb();
    }

    /**
     * XML 미리보기 (로깅용)
     */
    private String getXmlPreview(String xmlString) {
        return xmlString != null ? xmlString.substring(0, Math.min(100, xmlString.length())) : "null";
    }



}
