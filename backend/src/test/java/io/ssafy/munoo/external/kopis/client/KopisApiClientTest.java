package io.ssafy.munoo.external.kopis.client;

import io.ssafy.munoo.external.kopis.config.KopisConfig;
import io.ssafy.munoo.external.kopis.config.XmlMapperConfig;
import io.ssafy.munoo.external.kopis.dto.KopisHallDto;
import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.external.kopis.dto.KopisProgramSummaryDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisHallRequestDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramDetailRequestDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramSummariesRequestDto;
import io.ssafy.munoo.external.kopis.service.XmlParsingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.test.StepVerifier;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

// 방법 1: 모든 의존성을 Mock으로 처리 (추천)
@ExtendWith(MockitoExtension.class)
class KopisApiClientTest {

    @Mock
    private KopisConfig kopisConfig;

    @Mock
    private WebClient webClient;

    @Mock
    private XmlMapperConfig xmlMapperConfig = new XmlMapperConfig();

    @Mock
    private XmlParsingService xmlParsingService = new XmlParsingService(xmlMapperConfig.xmlMapper()); // XmlParsingService를 Mock으로 처리

    @Mock
    @SuppressWarnings("rawtypes")
    private WebClient.RequestHeadersUriSpec requestHeadersUriSpec;

    @Mock
    @SuppressWarnings("rawtypes")
    private WebClient.RequestHeadersSpec requestHeadersSpec;

    @Mock
    private WebClient.ResponseSpec responseSpec;

    private KopisApiClient kopisApiClient;

    @BeforeEach
    void setUp() {
        kopisApiClient = new KopisApiClient(kopisConfig, webClient, xmlParsingService);
    }

    @Test
    @DisplayName("공연 목록 조회 - XML 파싱 서비스 연동 테스트")
    void fetchKopisProgramSummaries_WithMockedParsingService() {
        // Given
        String realXmlResponse = """
                <?xml version="1.0" encoding="UTF-8"?>
                <dbs>
                    <db>
                        <mt20id>PF178134</mt20id>
                        <prfnm>반짝반짝 인어공주</prfnm>
                        <prfpdfrom>2021.08.21</prfpdfrom>
                        <prfpdto>2024.09.29</prfpdto>
                        <fcltynm>달밤엔씨어터</fcltynm>
                        <poster>http://www.kopis.or.kr/upload/pfmPoster/PF_PF178134_210809_125033.PNG</poster>
                        <area>서울특별시</area>
                        <genrenm>뮤지컬</genrenm>
                        <openrun>Y</openrun>
                        <prfstate>공연중</prfstate>
                    </db>
                    <db>
                        <mt20id>PF152141</mt20id>
                        <prfnm>북극곰 예술여행</prfnm>
                        <prfpdfrom>2019.07.20</prfpdfrom>
                        <prfpdto>2024.09.29</prfpdto>
                        <fcltynm>북극곰소극장(구.아뮤스소극장)</fcltynm>
                        <poster>http://www.kopis.or.kr/upload/pfmPoster/PF_PF152141_190724_140737.jpg</poster>
                        <area>서울특별시</area>
                        <genrenm>연극</genrenm>
                        <openrun>Y</openrun>
                        <prfstate>공연중</prfstate>
                    </db>
                </dbs>
                """;

        KopisProgramSummariesRequestDto requestDto = KopisProgramSummariesRequestDto.builder()
                .startDate(LocalDate.of(2024, 3, 1))
                .afterDate(LocalDate.of(2024, 2, 15))
                .build();

        // Mock 설정
        setupWebClientMocks(realXmlResponse);

        // XmlParsingService Mock 결과 생성
        List<KopisProgramSummaryDto> mockPrograms = createMockProgramSummaries();
        when(xmlParsingService.parseToList(eq(realXmlResponse), eq(KopisProgramSummaryDto.class)))
                .thenReturn(Mono.just(mockPrograms));

        // When & Then
        StepVerifier.create(kopisApiClient.fetchKopisProgramSummaries(requestDto))
                .assertNext(programs -> {
                    assertThat(programs).hasSize(2);
                    assertThat(programs.get(0).getProgramId()).isEqualTo("PF178134");
                    assertThat(programs.get(0).getTitle()).isEqualTo("반짝반짝 인어공주");
                    assertThat(programs.get(1).getProgramId()).isEqualTo("PF152141");
                    assertThat(programs.get(1).getTitle()).isEqualTo("북극곰 예술여행");
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("공연 상세 조회 - XML 파싱 서비스 연동 테스트")
    void fetchKopisProgramDetail_WithMockedParsingService() {
        // Given
        String xmlResponse = """
                <?xml version="1.0" encoding="UTF-8"?>
                <dbs>
                    <db>
                        <mt20id>PF132236</mt20id>
                        <prfnm>우리 연애할까?</prfnm>
                        <prfpdfrom>2016.05.12</prfpdfrom>
                        <prfpdto>2016.12.31</prfpdto>
                        <fcltynm>해바라기소극장</fcltynm>
                        <prfcast>김세연, 신성진</prfcast>
                        <prfcrew>천정민</prfcrew>
                        <prfruntime>1시간 30분</prfruntime>
                        <prfage>만 12세 이상</prfage>
                        <area>서울특별시</area>
                        <genrenm>연극</genrenm>
                        <prfstate>공연완료</prfstate>
                    </db>
                </dbs>
                """;

        KopisProgramDetailRequestDto requestDto = KopisProgramDetailRequestDto.builder()
                .programId("PF132236")
                .build();

        // Mock 설정
        setupWebClientMocks(xmlResponse);

        KopisProgramDetailDto mockDetail = createMockProgramDetail();
        when(xmlParsingService.parseToSingle(eq(xmlResponse), eq(KopisProgramDetailDto.class),
                eq("공연 상세 정보"), eq("PF132236")))
                .thenReturn(Mono.just(mockDetail));

        // When & Then
        StepVerifier.create(kopisApiClient.fetchKopisProgramDetail(requestDto))
                .assertNext(detail -> {
                    assertThat(detail.getProgramId()).isEqualTo("PF132236");
                    assertThat(detail.getTitle()).isEqualTo("우리 연애할까?");
                    assertThat(detail.getGenre()).isEqualTo("연극");
                })
                .verifyComplete();
    }

    @Test
    @DisplayName("공연시설 조회 - XML 파싱 서비스 연동 테스트")
    void fetchKopisHall_WithMockedParsingService() {
        // Given
        String xmlResponse = """
                <?xml version="1.0" encoding="UTF-8"?>
                <dbs>
                    <db>
                        <fcltynm>올림픽공원</fcltynm>
                        <mt10id>FC001247</mt10id>
                        <mt13cnt>11</mt13cnt>
                        <fcltychartr>공공(기타)</fcltychartr>
                        <opende>1986</opende>
                        <seatscale>41356</seatscale>
                        <telno>02-410-1114</telno>
                        <relateurl>http://www.olympicpark.co.kr/</relateurl>
                        <adres>서울특별시 송파구 올림픽로 424 올림픽공원</adres>
                        <area>서울특별시</area>
                    </db>
                </dbs>
                """;

        KopisHallRequestDto requestDto = KopisHallRequestDto.builder()
                .hallId("FC001247")
                .build();

        // Mock 설정
        setupWebClientMocks(xmlResponse);

        KopisHallDto mockHall = createMockHall();
        when(xmlParsingService.parseToSingle(eq(xmlResponse), eq(KopisHallDto.class),
                eq("공연시설 정보"), eq("FC001247")))
                .thenReturn(Mono.just(mockHall));

        // When & Then
        StepVerifier.create(kopisApiClient.fetchKopisHall(requestDto))
                .assertNext(hall -> {
                    assertThat(hall.getName()).isEqualTo("올림픽공원");
                    assertThat(hall.getHallId()).isEqualTo("FC001247");
                    assertThat(hall.getFacilityType()).isEqualTo("공공(기타)");
                })
                .verifyComplete();
    }

    // === Helper Methods ===

    @SuppressWarnings("unchecked")
    private void setupWebClientMocks(String xmlResponse) {
        when(webClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri(any(java.util.function.Function.class)))
                .thenReturn(requestHeadersSpec);
        when(requestHeadersSpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.onStatus(any(), any()))
                .thenReturn(responseSpec);
        when(responseSpec.bodyToMono(String.class)).thenReturn(Mono.just(xmlResponse));
    }

    // Mock 데이터 생성 메서드들
    private List<KopisProgramSummaryDto> createMockProgramSummaries() {
        KopisProgramSummaryDto program1 = new KopisProgramSummaryDto();
        program1.setProgramId("PF178134");
        program1.setTitle("반짝반짝 인어공주");
        program1.setStartDate("2021.08.21");
        program1.setEndDate("2024.09.29");
        program1.setHallName("달밤엔씨어터");
        program1.setArea("서울특별시");
        program1.setGenre("뮤지컬");
        program1.setOpenRun("Y");
        program1.setPerformanceState("공연중");

        KopisProgramSummaryDto program2 = new KopisProgramSummaryDto();
        program2.setProgramId("PF152141");
        program2.setTitle("북극곰 예술여행");
        program2.setStartDate("2019.07.20");
        program2.setEndDate("2024.09.29");
        program2.setHallName("북극곰소극장");
        program2.setArea("서울특별시");
        program2.setGenre("연극");
        program2.setOpenRun("Y");
        program2.setPerformanceState("공연중");

        return Arrays.asList(program1, program2);
    }

    private KopisProgramDetailDto createMockProgramDetail() {
        KopisProgramDetailDto detail = new KopisProgramDetailDto();
        detail.setProgramId("PF132236");
        detail.setTitle("우리 연애할까?");
        detail.setStartDate("2016.05.12");
        detail.setEndDate("2016.12.31");
        detail.setHallName("해바라기소극장");
        detail.setCast("김세연, 신성진");
        detail.setCrew("천정민");
        detail.setRuntime("1시간 30분");
        detail.setAgeLimit("만 12세 이상");
        detail.setArea("서울특별시");
        detail.setGenre("연극");
        detail.setPerformanceState("공연완료");
        return detail;
    }

    private KopisHallDto createMockHall() {
        KopisHallDto hall = new KopisHallDto();
        hall.setName("올림픽공원");
        hall.setHallId("FC001247");
        hall.setHallCount("11");
        hall.setFacilityType("공공(기타)");
        hall.setOpenYear("1986");
        hall.setSeatScale("41356");
        hall.setPhoneNumber("02-410-1114");
        hall.setWebsite("http://www.olympicpark.co.kr/");
        hall.setAddress("서울특별시 송파구 올림픽로 424 올림픽공원");
        return hall;
    }
}
