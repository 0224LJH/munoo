package io.ssafy.munoo.recommend.service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.SubscribeRepository;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.recommend.dto.RecommendPointDto;
import io.ssafy.munoo.recommend.dto.RecommendProgramDto;
import io.ssafy.munoo.recommend.repository.JdbcTemplateRepository;
import io.ssafy.munoo.recommend.repository.entity.ProgramRecommend;
import io.ssafy.munoo.user.repository.FollowRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.User;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecommendService {

    private final UserRepository userRepository;
    private final FollowRepository followRepository;
    private final SubscribeRepository subscribeRepository;
    private final ProgramRepository programRepository;
    private final JdbcTemplateRepository jdbcTemplateRepository;

    @Transactional
    public void recommend(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(ResourceNotFoundException::ofUser);

        Map<Long, RecommendPointDto> pointMap = new HashMap<>();

        // 내가 구독한 프로그램 id를 가져옴
        List<Long> subscribedProgramIdList = subscribeRepository.findProgramIdListByUserId(userId);
        LocalDate now = LocalDate.now();
        LocalDate beforeTwoWeeks = now.plusWeeks(2);

        // 추천 프로그램 조회
        List<RecommendProgramDto> programList
                = programRepository.findActivatedRecommendedProgramsByNotInSubscribedProgramIdList(
                subscribedProgramIdList, now, beforeTwoWeeks);

        // 좌석 규모 점수 계산
        for (RecommendProgramDto program : programList) {
            RecommendPointDto point = pointMap.computeIfAbsent(
                    program.getProgramId(), id -> RecommendPointDto.of(program)
            );

            // log 10 처리 -> 좌석 규모 차이에 대한 점수 차이 영향 최소화
            float seatScalePoint = (float) Math.log10(Math.max(1, program.getSeatScale()));

            point.setSeatScalePoint(seatScalePoint);
        }

        // 나를 팔로우한 사람들의 id 리스트
        List<Long> followerIdList = followRepository.findFollowerIdListByFolloweeId(userId);

        List<Long> followerSubscribedProgramIdList = subscribeRepository.findActivatedProgramIdListInUserIdListNotInMySubscribedProgramIdList(
                followerIdList, subscribedProgramIdList, now, beforeTwoWeeks);

        // 내가 본적 없고, 내 팔로워가 구독한 프로그램 아이디가 쫙 깔림
        for (Long followerSubscribedProgramId : followerSubscribedProgramIdList) {
            // 프로그램 아이디로 가져오는 것 -> 초반에 다 가져와서 null일 수 없음
            RecommendPointDto point = pointMap.get(followerSubscribedProgramId);

            Integer followerPoint = point.getFollowerPoint();

            point.setFollowerPoint(followerPoint + 1);
        }

        //내가 팔로우한 사람들의 id 리스트
        List<Long> followeeIdList = followRepository.findFolloweeIdListByFollowerId(userId);

        List<Long> followeeSubscribedProgramIdList = subscribeRepository.findActivatedProgramIdListInUserIdListNotInMySubscribedProgramIdList(
                followeeIdList, subscribedProgramIdList, now, beforeTwoWeeks);

        for (Long followeeSubscribedProgramId : followeeSubscribedProgramIdList) {
            RecommendPointDto point = pointMap.get(followeeSubscribedProgramId);

            Integer followeePoint = point.getFolloweePoint();

            point.setFolloweePoint(followeePoint + 1);
        }

        // 프로그램 그룹 일치 체크 (키스페이스 교정: 프로그램 ID 기준으로 가산)
        Set<Long> mySubscribedGroupIdSet = programRepository.findProgramGroupListByProgramIdList(
                subscribedProgramIdList);

        for (RecommendProgramDto program : programList) {
            if (mySubscribedGroupIdSet.contains(program.getProgramGroupId())) {
                RecommendPointDto point = pointMap.computeIfAbsent(program.getProgramId(),
                        id -> RecommendPointDto.of(program));
                point.setProgramGroupPoint(point.getProgramGroupPoint() + 1);
            }
        }

        // Program 엔티티들을 한 번에 조회
        List<Long> programIds = new ArrayList<>(pointMap.keySet());
        List<Program> programs = programRepository.findAllById(programIds);
        Map<Long, Program> programMap = new HashMap<>();

        for (Program p : programs) {
            programMap.put(p.getId(), p);
        }

        List<ProgramRecommend> recommendations = new ArrayList<>(pointMap.size());

        for (Entry<Long, RecommendPointDto> entry : pointMap.entrySet()) {
            Program program = programMap.get(entry.getKey());
            recommendations.add(ProgramRecommend.of(user, program, entry.getValue()));
        }

        jdbcTemplateRepository.saveProgramRecommends(recommendations);
    }

    @Transactional
    public void recommendBatch() {
        List<Long> allUserIdList = userRepository.findAllUserId();

        int threadCount = Runtime.getRuntime().availableProcessors() * 2;
        int batchSize = (allUserIdList.size() + threadCount - 1) / threadCount;

        ExecutorService executorService = Executors.newFixedThreadPool(threadCount);
        List<Future<?>> futures = new ArrayList<>();

        for (int i = 0; i < threadCount; i++) {
            int start = i * batchSize;
            int end = Math.min(start + batchSize, allUserIdList.size());

            if (start >= end) {
                break;
            }

            List<Long> subList = allUserIdList.subList(start, end);

            futures.add(executorService.submit(() -> {
                for (Long userId : subList) {
                    try {
                        recommend(userId);
                    } catch (Exception e) {
                        log.error("recommend 실패 userId={} error={}", userId, e, e);
                    }
                }
            }));
        }

        // 모든 스레드가 완료될 때까지 대기
        for (Future<?> future : futures) {
            try {
                future.get();
            } catch (Exception e) {
                log.error("스레드 실행 중 예외 발생", e);
            }
        }

        executorService.shutdown();
    }
}
