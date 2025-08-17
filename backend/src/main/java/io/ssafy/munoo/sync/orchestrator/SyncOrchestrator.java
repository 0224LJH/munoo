package io.ssafy.munoo.sync.orchestrator;

import io.ssafy.munoo.external.kopis.dto.KopisProgramDetailDto;
import io.ssafy.munoo.sync.service.HallSyncService;
import io.ssafy.munoo.sync.service.ProgramSyncService;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@Service
@Slf4j
@RequiredArgsConstructor
public class SyncOrchestrator {

    private final ProgramSyncService programSyncService;
    private final HallSyncService hallSyncService;

    @Scheduled(cron = "00 00 04 * * ?") // 매일 오전 4시에 데이터 받아옴
    @Async("syncTaskExecutor")  // 별도 스레드풀에서 실행
    public void orchestrateFullSync() {
        log.info("=== 전체 동기화 프로세스 시작 ===");

        executeFullSync()
                .subscribeOn(Schedulers.boundedElastic())
                .subscribe(
                        duration -> log.info("=== 전체 동기화 완료 ({} ms) ===", duration),
                        error -> log.error("전체 동기화 프로세스 실패", error)
                );
    }

    private Mono<Long> executeFullSync() {
        long startTime = System.currentTimeMillis();

        return programSyncService.getNewProgramIds()  // 이미 Mono<List<String>>
                .flatMap(newProgramIds -> {
                    if (newProgramIds.isEmpty()) {
                        log.debug("동기화할 신규 프로그램이 없습니다. 동기화 프로세스를 종료합니다");
                        return Mono.just(0L);
                    }
                    System.out.println(newProgramIds.size());

                    return processNewPrograms(newProgramIds)
                            .then(Mono.fromCallable(() -> System.currentTimeMillis() - startTime)); // 걸린 시간 리턴
                });
    }

    private Mono<Void> processNewPrograms(List<String> newProgramIds) {
        return programSyncService.getNewProgramDetails(newProgramIds)
                .flatMap(programDetailDtos -> {
                    Set<String> requiredHallIds = getRequiredHallIds(programDetailDtos);

                    // 1단계: Hall 동기화 먼저 (내부적으로 병렬 처리)
                    return hallSyncService.syncHalls(requiredHallIds.stream().toList())
                            // 2단계: Hall 완료 후 Program 저장 (내부적으로 병렬 처리)
                            .then(programSyncService.saveProgramsBatch(programDetailDtos));
                });
    }

    private Set<String> getRequiredHallIds(List<KopisProgramDetailDto> programDetailDtos) {
        return programDetailDtos.stream()
                .map(KopisProgramDetailDto::getHallId)
                .collect(java.util.stream.Collectors.toSet());
    }
}