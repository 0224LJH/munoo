package io.ssafy.munoo.sync.service;

import io.ssafy.munoo.external.kopis.client.KopisApiClient;
import io.ssafy.munoo.external.kopis.dto.request.KopisHallRequestDto;
import io.ssafy.munoo.hall.converter.HallConverter;
import io.ssafy.munoo.hall.repository.HallRepository;
import io.ssafy.munoo.hall.repository.entity.Hall;
import java.util.HashSet;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;
import reactor.core.scheduler.Schedulers;

@Service
@Slf4j
@RequiredArgsConstructor
public class HallSyncService {

    private final KopisApiClient kopisApiClient;
    private final HallRepository hallRepository;
    private final KopisBatchSaveService batchSaveService;
    private final HallConverter hallConverter;

    public Mono<Void> syncHalls(List<String> hallIds) {
        log.debug("공연시설 정보 비동기 동기화 시작 - 대상: {}개", hallIds.size());

        return filterNewHallIds(hallIds)
                .flatMap(targets -> {
                    if (targets.isEmpty()) {
                        log.debug("동기화할 공연시설이 없습니다 (모두 이미 존재)");
                        return Mono.empty();
                    }

                    log.debug("실제 동기화 대상: {}개", targets.size());
                    return fetchAndSaveHallsBatch(targets);
                })
                .timeout(Duration.ofHours(2))
                .doOnSuccess(v -> log.debug("공연시설 정보 동기화 완료"))
                .onErrorResume(error -> {
                    log.error("공연시설 정보 동기화 중 전체 오류 발생", error);
                    return Mono.empty();
                });
    }

    private Mono<Void> fetchAndSaveHallsBatch(List<String> hallIds) {
        log.debug("공연시설 배치 저장 시작 - 대상: {}개", hallIds.size());

        return Flux.fromIterable(hallIds)
                .delayElements(Duration.ofSeconds(1))
                .flatMap(this::fetchAndConvertToEntity, 5) // API 호출 + 변환을 한번에
                .collectList()
                .flatMap(this::saveHallEntitiesBatch)
                .doOnSuccess(v -> log.debug("공연시설 배치 저장 완료"));
    }

    private Mono<Hall> fetchAndConvertToEntity(String hallId) {
        KopisHallRequestDto request = KopisHallRequestDto.builder()
                .hallId(hallId)
                .build();

        return kopisApiClient.fetchKopisHall(request)
                .map(hallConverter::convertToEntity)
                .onErrorResume(error -> {
                    log.warn("공연시설 정보 조회/변환 실패: hallId={}", hallId, error);
                    return Mono.empty();
                });
    }

    private Mono<Void> saveHallEntitiesBatch(List<Hall> halls) {
        if (halls.isEmpty()) {
            log.debug("저장할 공연시설이 없습니다");
            return Mono.empty();
        }

        return Mono.fromRunnable(() -> batchSaveService.saveHalls(halls))
                .subscribeOn(Schedulers.boundedElastic())
                .then();
    }

    private Mono<List<String>> filterNewHallIds(List<String> hallIds) {
        return Mono.fromCallable(() -> {
                    HashSet<String> hallIdSet = new HashSet<>(hallRepository.findExistHallIdsByKopisIds(hallIds));

                    return hallIds.stream()
                            .filter(hallId -> !hallIdSet.contains(hallId))
                            .toList();
                })
                .subscribeOn(Schedulers.boundedElastic());
    }

}