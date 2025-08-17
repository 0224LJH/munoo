package io.ssafy.munoo.sync.service;

import io.ssafy.munoo.external.kopis.client.KopisApiClient;
import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.external.kopis.dto.KopisProgramSummaryDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramDetailRequestDto;
import io.ssafy.munoo.external.kopis.dto.request.KopisProgramSummariesRequestDto;
import io.ssafy.munoo.hall.repository.HallRepository;
import io.ssafy.munoo.hall.repository.entity.Hall;
import io.ssafy.munoo.program.converter.InformationImageConverter;
import io.ssafy.munoo.program.converter.ProgramConverter;
import io.ssafy.munoo.program.repository.ProgramGroupRepository;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.repository.entity.ProgramGroup;
import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProgramSyncService {

    private final KopisApiClient kopisApiClient;
    private final ProgramRepository programRepository;
    private final HallRepository hallRepository;
    private final ProgramGroupRepository programGroupRepository;

    private final ProgramConverter programConverter;
    private final InformationImageConverter informationImageConverter;
    private final KopisBatchSaveService batchSaveService;

    public Mono<List<String>> getNewProgramIds() {
        log.debug("신규 공연 정보 불러오기 시작");

        LocalDate startDate = LocalDate.now();
        LocalDate lastMonth = startDate.plusMonths(12);

        List<String> allProgramIds = new ArrayList<>();

        // 월별로 반복 (현재부터 12개월 후까지)
        for (LocalDate currentMonth = startDate.withDayOfMonth(1); !currentMonth.isAfter(lastMonth); currentMonth = currentMonth.plusMonths(1)) {

            log.debug("=== {}년 {}월 데이터 수집 시작 ===", currentMonth.getYear(), currentMonth.getMonthValue());

            // 해당 월의 모든 페이지 데이터 수집
            List<String> monthlyProgramIds = collectMonthlyData(currentMonth);
            allProgramIds.addAll(monthlyProgramIds);

            log.debug("{}년 {}월 완료, 수집된 프로그램 수: {}",
                    currentMonth.getYear(), currentMonth.getMonthValue(), monthlyProgramIds.size());
        }

        log.debug("동기화 대상 후보 총 갯수 = {} ({}부터 {}까지)", allProgramIds.size(), startDate, lastMonth);

        return filterNewProgramIds(allProgramIds)
                .doOnSuccess(targetIds -> log.debug("실제 동기화 대상 갯수 = {}", targetIds.size()));
    }

    private List<String> collectMonthlyData(LocalDate targetMonth) {
        List<String> monthlyProgramIds = new ArrayList<>();
        int currentPage = 0;
        int maxPages = 10; // 최대 페이징 제한으로 무한루프 방지

        while (currentPage <= maxPages) {
            try {
                KopisProgramSummariesRequestDto requestDto = KopisProgramSummariesRequestDto.builder()
                        .startDate(targetMonth)
                        .page(currentPage)
                        .build();

                List<KopisProgramSummaryDto> programSummaries = kopisApiClient
                        .fetchKopisProgramSummaries(requestDto)
                        .block();

                // 데이터가 없으면 해당 월의 페이징 종료
                if (programSummaries == null || programSummaries.isEmpty()) {
                    log.debug("{}년 {}월 페이지 {}에서 데이터가 없으므로 페이징 종료",
                            targetMonth.getYear(), targetMonth.getMonthValue(), currentPage);
                    break;
                }

                List<String> pageIds = programSummaries.stream()
                        .map(KopisProgramSummaryDto::getProgramId)
                        .toList();

                monthlyProgramIds.addAll(pageIds);

                log.debug("{}년 {}월 페이지 {} 완료, 조회된 프로그램 수: {}",
                        targetMonth.getYear(), targetMonth.getMonthValue(), currentPage, pageIds.size());

                if (programSummaries.size() < 100) {
                    log.debug("{}년 {}월 페이지 {}에서 데이터가 100개 미만이기에 마지막 페이지. 따라서 페이징 종료",
                            targetMonth.getYear(), targetMonth.getMonthValue(), currentPage);
                    break;
                }
                currentPage++;

            } catch (Exception e) {
                log.error("{}년 {}월 페이지 {} 조회 실패",
                        targetMonth.getYear(), targetMonth.getMonthValue(), currentPage, e);
                break; // 에러 발생 시 해당 월 페이징 중단
            }
        }

        return monthlyProgramIds;
    }

    private Mono<List<String>> filterNewProgramIds(List<String> kopisIds) {
        return Mono.fromCallable(() -> {
                    HashSet<String> existingIds = new HashSet<>(
                            programRepository.findExistProgramKopisIdsByKopisId(kopisIds));

                    return kopisIds.stream()
                            .filter(id -> !existingIds.contains(id))
                            .toList();
                })
                .subscribeOn(Schedulers.boundedElastic());
    }

    public Mono<List<KopisProgramDetailDto>> getNewProgramDetails(List<String> targetIds) {
        log.debug("신규 공연 정보 조회 시작 - 총 갯수: {}", targetIds.size());

        if (targetIds.isEmpty()) {
            log.debug("조회할 프로그램이 없습니다.");
            return Mono.just(new ArrayList<>());
        }

        return Flux.fromIterable(targetIds)
                .delayElements(Duration.ofSeconds(1))
                .flatMap(this::fetchProgramDetail, 5) // 동시 요청 수를 5개로 증가
                .collectList()
                .timeout(Duration.ofHours(2))
                .doOnSuccess(programDetails ->
                        log.debug("신규 공연 정보 조회 완료 - 성공: {}개", programDetails.size()))
                .doOnError(e ->
                        log.error("신규 공연 정보 조회 중 전체 오류 발생", e));
    }

    public Mono<Void> saveProgramsBatch(List<KopisProgramDetailDto> programDetailDtos) {
        log.debug("프로그램 배치 저장 시작 - 대상: {}개", programDetailDtos.size());

        return Flux.fromIterable(programDetailDtos)
                .flatMap(this::convertToProgramAndImages, 10) // 프로그램과 이미지를 함께 변환
                .collectList()
                .flatMap(this::saveEntitiesBatch)
                .doOnSuccess(v -> log.debug("프로그램 배치 저장 완료"))
                .onErrorResume(error -> {
                    log.error("공연 배치 저장 실패", error);
                    return Mono.empty();
                });
    }

    // 프로그램과 이미지를 함께 저장하기 위한 데이터 클래스
    public static class ProgramWithImages {
        public final Program program;
        public final List<InformationImage> images;

        public ProgramWithImages(Program program, List<InformationImage> images) {
            this.program = program;
            this.images = images;
        }
    }

    private Mono<Void> saveEntitiesBatch(List<ProgramWithImages> programsWithImages) {
        if (programsWithImages.isEmpty()) {
            log.debug("저장할 프로그램이 없습니다");
            return Mono.empty();
        }

        return Mono.fromRunnable(() -> {
                    // 1. 프로그램들만 먼저 저장 (ID 생성을 위해)
                    List<Program> programs = programsWithImages.stream()
                            .map(pwi -> pwi.program)
                            .toList();

                    batchSaveService.savePrograms(programs);

                    // 2. 저장된 프로그램 ID로 이미지들 업데이트 후 저장
                    List<InformationImage> allImages = programsWithImages.stream()
                            .flatMap(pwi -> pwi.images.stream())
                            .toList();

                    if (!allImages.isEmpty()) {
                        batchSaveService.saveInformationImages(allImages);
                    }
                })
                .subscribeOn(Schedulers.boundedElastic())
                .then();
    }

    // 프로그램과 이미지를 함께 변환하는 메서드
    private Mono<ProgramWithImages> convertToProgramAndImages(KopisProgramDetailDto dto) {
        return Mono.fromCallable(() -> {
                    ProgramGroupType programGroupType = convertGenreToProgramGroupType(dto.getGenre());
                    ProgramGroup programGroup = programGroupRepository.getReferenceByType(programGroupType);
                    Hall hall = hallRepository.getReferenceByKopisId(dto.getHallId());

                    // 프로그램 엔티티 생성
                    Program program = programConverter.convertToEntity(dto, programGroup, hall);

                    // 이미지 엔티티들 생성
                    List<InformationImage> images = informationImageConverter.convertToEntities(dto, program);

                    return new ProgramWithImages(program, images);
                })
                .subscribeOn(Schedulers.boundedElastic())
                .onErrorResume(error -> {
                    log.error("프로그램/이미지 엔티티 변환 실패: {} - {}", dto.getProgramId(), dto.getTitle(), error);
                    return Mono.empty(); // 실패한 것은 건너뛰기
                });
    }

    private ProgramGroupType convertGenreToProgramGroupType(String genre) {
        return switch (genre) {
            case "연극" -> ProgramGroupType.DRAMA;
            case "뮤지컬" -> ProgramGroupType.MUSICAL;
            case "서양음악(클래식)" -> ProgramGroupType.MUSIC_CLASSICAL;
            case "한국음악(국악)" -> ProgramGroupType.MUSIC_KOREAN;
            case "무용(서양/한국무용)" -> ProgramGroupType.DANCE_WESTERN;
            case "서커스/마술" -> ProgramGroupType.CIRCUS_MAGIC;
            case "대중음악" -> ProgramGroupType.MUSIC_POPULAR;
            case "대중무용" -> ProgramGroupType.DANCE_POPULAR;
            default -> ProgramGroupType.NONE;
        };
    }

    private Mono<KopisProgramDetailDto> fetchProgramDetail(String programId) {
        KopisProgramDetailRequestDto requestDto = KopisProgramDetailRequestDto.builder()
                .programId(programId)
                .build();

        return kopisApiClient.fetchKopisProgramDetail(requestDto)
                .doOnNext(detail -> log.debug("프로그램 상세 정보 조회 성공: {} - {}",
                        programId, detail.getTitle()))
                .onErrorResume(error -> {
                    log.warn("프로그램 상세 정보 조회 실패: {}", programId, error);
                    return Mono.empty();
                });
    }
}