package io.ssafy.munoo.ranking.service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.repository.MomentRepository;
import io.ssafy.munoo.moment.repository.entity.Moment;
import io.ssafy.munoo.ranking.enums.ScoreAction;
import io.ssafy.munoo.ranking.repository.RankScoreRepository;
import io.ssafy.munoo.ranking.repository.entity.RankingScore;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RankingService {

    private final RankScoreRepository scoreRepository;
    private final MomentRepository momentRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = false)
    public void addScore(Long momentId, ScoreAction action) {
        Moment moment = momentRepository.findById(momentId)
                .orElseThrow(ResourceNotFoundException::ofMoment);

        RankingScore score = scoreRepository.findByMomentId(momentId)
                .orElse(RankingScore.builder()
                        .moment(moment)
                        .programId(moment.getProgram().getId())
                        .build());

        log.debug("랭킹 점수 변동; momentId: {} , 액션: {} , 변동값: {}", momentId, action.name(), action.getPoint());

        score.addPoint(action.getPoint());

        scoreRepository.save(score);
    }


    @Transactional
    public void deleteByMomentId(Long momentId) {
        scoreRepository.deleteByMomentId(momentId);
    }

    public List<BriefMomentInfoDto> getTopNOfProgram(int count, long programId) {
        return scoreRepository.findTopIdsByProgramId(programId, PageRequest.of(0, count));
    }
}
