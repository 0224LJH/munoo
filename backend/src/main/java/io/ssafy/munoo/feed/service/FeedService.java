package io.ssafy.munoo.feed.service;

import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.enums.MomentType;
import io.ssafy.munoo.moment.service.MomentService;
import io.ssafy.munoo.ranking.service.RankingService;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FeedService {
    private static final int MOMENT_PER_PAGE = 20;

    private final RankingService rankingService;
    private final MomentService momentService;

    public Page<BriefMomentInfoDto> getFeedOf(Long programId, Integer page, Long userId, Long currentUserId) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        List<BriefMomentInfoDto> result = new ArrayList<>();

        if (page.equals(0)) {
            List<BriefMomentInfoDto> topN = rankingService.getTopNOfProgram(5, programId);
            result.addAll(topN);

            int count = MOMENT_PER_PAGE - topN.size();
            List<BriefMomentInfoDto> followingNewMoments = momentService.getNewMomentOfFollowingAndProgram(programId,
                    userId, count);
            result.addAll(followingNewMoments);
        }

        --page;
        Pageable pageable = PageRequest.of(page, MOMENT_PER_PAGE);
        return momentService.getBriefInfoOfNewMoments(programId, pageable);
    }

    public Page<BriefMomentInfoDto> getFeedOfType(Long programId, Integer page, MomentType momentType) {
        Pageable pageable = PageRequest.of(page, MOMENT_PER_PAGE);
        return momentService.getBriefInfoOfNewMomentsOfType(programId, momentType, pageable);
    }
}
