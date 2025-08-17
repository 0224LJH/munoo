package io.ssafy.munoo.user.service;

import io.ssafy.munoo.event.publisher.MasterEventPublisher;
import io.ssafy.munoo.global.exception.FollowException;
import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.user.dto.StandardProfileInfoDto;
import io.ssafy.munoo.user.repository.FollowRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.Follow;
import io.ssafy.munoo.user.repository.entity.FollowId;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FollowService {
    private final FollowRepository followRepository;
    private final UserRepository userRepository;
    private final MasterEventPublisher masterEventPublisher;

    @Transactional
    public void follow(Long followerId, Long followeeId, Long userId) {

        if (!followerId.equals(userId)) {
            throw NoAuthorityException.forUser();
        }

        if (followRepository.existsByFollowerIdAndFolloweeId(followerId, followeeId)) {
            throw FollowException.alreadyFollowed();
        }

        User follower = userRepository.findById(followerId)
                .orElseThrow(() -> ResourceNotFoundException.ofUser("팔로워를 찾을 수 없습니다: " + followerId));

        User followee = userRepository.findById(followeeId)
                .orElseThrow(() -> ResourceNotFoundException.ofUser("팔로위를 찾을 수 없습니다: " + followeeId));

        FollowId followId = new FollowId(followerId, followeeId);

        Follow follow = Follow.builder()
                .followId(followId)
                .follower(follower)
                .followee(followee)
                .build();

        followRepository.save(follow);
        masterEventPublisher.publishFollowEvent(followerId, followeeId);
    }

    @Transactional
    public void unfollow(Long followerId, Long followeeId, Long userId) {
        if (!followerId.equals(userId)) {
            throw NoAuthorityException.forUser();
        }

        if (!followRepository.existsByFollowerIdAndFolloweeId(followerId, followeeId)) {
            throw FollowException.notFollowed();
        }

        FollowId followId = new FollowId(followerId, followeeId);
        followRepository.deleteById(followId);
    }

    @Transactional(readOnly = true)
    public List<User> getFollowersId(Long userId) {
        List<Follow> follows = followRepository.findByFolloweeId(userId);
        return follows.stream().map(Follow::getFollower).toList();
    }

    public List<StandardProfileInfoDto> getFollowersInfo(Long userId) {
        return followRepository.findInfoByFolloweeId(userId);
    }

    public List<StandardProfileInfoDto> getFolloweesInfo(Long userId) {
        return followRepository.findInfoByFollowerId(userId);
    }

    public boolean isFollowing(Long followerId, Long followeeId, Long userid) {
        if (!followerId.equals(userid) && !followeeId.equals(userid)) {
            throw NoAuthorityException.forUser();
        }
        
        return followRepository.existsByFollowerIdAndFolloweeId(followerId, followeeId);
    }
}
