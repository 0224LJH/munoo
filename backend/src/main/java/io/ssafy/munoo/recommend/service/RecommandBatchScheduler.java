package io.ssafy.munoo.recommend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class RecommandBatchScheduler {

    private final RecommendService recommendService;

    // 기본값: 매일 오전 4시 (Asia/Seoul)
    // cron : 초 - 분 - 시 - 일 - 월 - 요일
    @Scheduled(cron = "${scheduler.recommend.cron: 0 0 5 * * ?}", zone = "Asia/Seoul")
    @Async("syncTaskExecutor")
    public void runRecommendBatch() {
        long startTime = System.currentTimeMillis();
        log.info("[RecommendBatch] 시작");
        recommendService.recommendBatch();
        log.info("[RecommendBatch] 소요 시간: {}ms", System.currentTimeMillis() - startTime);
    }
}