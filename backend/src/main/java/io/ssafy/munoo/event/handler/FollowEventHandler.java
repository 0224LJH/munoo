package io.ssafy.munoo.event.handler;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.follow.FollowEvent;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import io.ssafy.munoo.stamp.service.FollowStampService;
import io.ssafy.munoo.user.repository.FollowRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FollowEventHandler {

    private final FollowRepository followRepository;
    private final FollowStampService followStampService;

    @Transactional
    public void handleFollowEvent(FollowEvent event) {
        Long followerId = event.getFollowerId(); // 팔로우 한 사람
        Long followeeId = event.getFolloweeId(); // 팔로우 당한 사람

        // 팔로우 준 사람이 준 횟수
        Integer followerCount = followRepository.findByFollowerId(followerId).size();

        followStampService.checkAchievements(followerId, Stamp.findByActionType(ActionType.GIVE_FOLLOW), followerCount);

        // 팔로우 당한 사람의 팔로워 받기 업적 처리
        Integer followeeCount = followRepository.findByFolloweeId(followeeId).size();

        followStampService.checkAchievements(followeeId, Stamp.findByActionType(ActionType.GET_FOLLOW), followeeCount);
    }
}
